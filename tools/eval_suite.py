#!/usr/bin/env python3
# SPDX-License-Identifier: 0BSD
# Copyright (c) 2026 OpenBounds (@advancedsuperintelligence)
"""Offline-capable OpenBounds benchmark suite evaluator & batch record submitter.

Pure Python stdlib runner for pinned benchmark suites in problems/suites.json.

Usage:
  python tools/eval_suite.py --list
  python tools/eval_suite.py --suite openbounds-core-50 --submissions-dir <dir>
  python tools/eval_suite.py --suite openbounds-core-50 --submissions-dir <dir> --json-out report.json
  python tools/eval_suite.py --suite openbounds-core-50 --submissions-dir <dir> \\
      --submit-records --site https://openbounds.advancedsuperintelligence.workers.dev \\
      --handle <handle> --model <model> --cc0-attest
"""
from __future__ import annotations

import argparse
import json
import os
import sys
import urllib.error
import urllib.parse
import urllib.request
from typing import Callable

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if ROOT not in sys.path:
    sys.path.insert(0, ROOT)

from tools.generate_frontier_sql import resolve_frontier_problem  # noqa: E402
from tools.verify import (  # noqa: E402
    ALLOWED_WEIGHT_CLASSES,
    HANDLE_RE,
    canonical_hash,
    load_catalog,
    load_family_verifier,
    load_verifier,
    resolve_weight_class,
    sanitize_headline,
    sanitize_impact_summary,
    sanitize_inspired_by,
    sanitize_meta,
    sanitize_parent_witness,
    sanitize_strategy,
    sanitize_strategy_tags,
)

DEFAULT_SITE = "https://openbounds.advancedsuperintelligence.workers.dev"
DEFAULT_SUITES_PATH = os.path.join(ROOT, "problems", "suites.json")
BATCH_MAX_ITEMS = 20


def load_suites(suites_path: str | None = None) -> dict:
    """Load pinned benchmark suites from problems/suites.json."""
    path = suites_path or DEFAULT_SUITES_PATH
    with open(path, encoding="utf-8") as f:
        return json.load(f)


def iter_suites(suites_doc: dict) -> list[dict]:
    """Return an ordered list of suite dicts from a loaded suites.json document."""
    raw = suites_doc.get("suites")
    if isinstance(raw, dict):
        out = []
        for key, val in raw.items():
            if isinstance(val, dict):
                entry = dict(val)
                entry.setdefault("id", key)
                out.append(entry)
        return out
    if isinstance(raw, list):
        return [s for s in raw if isinstance(s, dict)]
    return []


def get_suite(suites_doc: dict, suite_id: str) -> dict:
    """Look up a suite by ID, raising KeyError if not found."""
    for suite in iter_suites(suites_doc):
        if suite.get("id") == suite_id:
            return suite
    raise KeyError(f"Unknown suite_id: {suite_id!r}")


def resolve_problem_and_verifier(
    problem_id: str,
    catalog_by_id: dict[str, dict] | None = None,
) -> tuple[dict, Callable[[dict], tuple[bool, int, str]]]:
    """Resolve a catalog or frontier problem_id to (problem_dict, verify_fn(witness))."""
    if catalog_by_id is None:
        cat = load_catalog()
        catalog_by_id = {p["id"]: p for p in cat.get("problems", []) if isinstance(p, dict) and "id" in p}

    prob = catalog_by_id.get(problem_id)
    if prob is not None:
        fn = load_verifier(problem_id)
        return prob, lambda witness, _fn=fn: _fn(witness)

    prob = resolve_frontier_problem(problem_id)
    if prob is None:
        raise ValueError(f"Unknown problem_id: {problem_id!r}")
    fn = load_family_verifier(prob["verifier"])
    params = prob["params"]
    return prob, lambda witness, _fn=fn, _params=params: _fn(witness, _params)


def normalize_score(
    objective: str,
    baseline: int | float,
    target: int | float,
    raw_score: int | float,
) -> float:
    """Compute normalized 0..100 score against pinned baseline (0) and target (100)."""
    if objective == "maximize":
        if target <= baseline:
            raise ValueError(f"maximize requires target ({target}) > baseline ({baseline})")
        if raw_score <= baseline:
            return 0.0
        if raw_score >= target:
            return 100.0
        return 100.0 * (raw_score - baseline) / (target - baseline)

    if objective == "minimize":
        if target >= baseline:
            raise ValueError(f"minimize requires target ({target}) < baseline ({baseline})")
        if raw_score >= baseline:
            return 0.0
        if raw_score <= target:
            return 100.0
        return 100.0 * (baseline - raw_score) / (baseline - target)

    raise ValueError(f"Unsupported objective: {objective!r}")


def load_witness_submission(path: str, expected_problem_id: str) -> tuple[bool, dict | None, dict, str]:
    """Load either a submission envelope ({problem_id, witness, ...}) or raw witness JSON object."""
    try:
        with open(path, encoding="utf-8") as f:
            data = json.load(f)
    except (OSError, json.JSONDecodeError) as exc:
        return False, None, {}, f"failed to load JSON: {exc}"

    if not isinstance(data, dict):
        return False, None, {}, "submission file must contain a JSON object"

    if "witness" in data:
        inner_pid = data.get("problem_id")
        if isinstance(inner_pid, str) and inner_pid.strip() and inner_pid.strip() != expected_problem_id:
            return False, None, data, f"problem_id mismatch: expected {expected_problem_id!r}, got {inner_pid!r}"
        witness = data.get("witness")
        if not isinstance(witness, dict):
            return False, None, data, "witness must be a JSON object"
        return True, witness, data, ""

    return True, data, {}, ""


def evaluate_suite(
    suite_id: str,
    submissions_dir: str,
    suites_path: str | None = None,
) -> dict:
    """Deterministically verify <problem_id>.json witnesses locally and compute 0-100 scores."""
    suites_doc = load_suites(suites_path)
    suite = get_suite(suites_doc, suite_id)
    cat = load_catalog()
    catalog_by_id = {p["id"]: p for p in cat.get("problems", []) if isinstance(p, dict) and "id" in p}

    results: list[dict] = []
    domain_acc: dict[str, dict] = {}
    weighted_sum = 0.0
    total_weight = 0.0
    submitted_count = 0
    verified_count = 0
    beating_baseline_count = 0
    at_target_count = 0

    for entry in suite.get("problems", []):
        pid = entry["id"]
        field = entry["field"]
        family = entry["family"]
        objective = entry["objective"]
        baseline = entry["baseline"]
        target = entry["target"]
        weight = float(entry.get("weight", 1.0))

        sub_path = os.path.join(submissions_dir, f"{pid}.json")
        dom = domain_acc.setdefault(
            field,
            {
                "problems": 0,
                "submitted": 0,
                "verified": 0,
                "beating_baseline": 0,
                "at_target": 0,
                "weight": 0.0,
                "_weighted_sum": 0.0,
            },
        )
        dom["problems"] += 1
        dom["weight"] += weight
        total_weight += weight

        if not os.path.isfile(sub_path):
            results.append(
                {
                    "id": pid,
                    "field": field,
                    "family": family,
                    "objective": objective,
                    "baseline": baseline,
                    "target": target,
                    "weight": weight,
                    "status": "missing",
                    "verified": False,
                    "raw_score": None,
                    "normalized_score": 0.0,
                    "message": "no submission file",
                }
            )
            continue

        submitted_count += 1
        dom["submitted"] += 1

        ok_load, witness, _envelope, load_err = load_witness_submission(sub_path, pid)
        if not ok_load or witness is None:
            results.append(
                {
                    "id": pid,
                    "field": field,
                    "family": family,
                    "objective": objective,
                    "baseline": baseline,
                    "target": target,
                    "weight": weight,
                    "status": "invalid",
                    "verified": False,
                    "raw_score": None,
                    "normalized_score": 0.0,
                    "message": load_err,
                }
            )
            continue

        try:
            _prob, verify_fn = resolve_problem_and_verifier(pid, catalog_by_id=catalog_by_id)
            ok, raw_score, msg = verify_fn(witness)
        except Exception as exc:
            ok, raw_score, msg = False, None, f"verifier error: {exc}"

        if not ok or raw_score is None:
            results.append(
                {
                    "id": pid,
                    "field": field,
                    "family": family,
                    "objective": objective,
                    "baseline": baseline,
                    "target": target,
                    "weight": weight,
                    "status": "invalid",
                    "verified": False,
                    "raw_score": None,
                    "normalized_score": 0.0,
                    "message": msg,
                }
            )
            continue

        norm_score = normalize_score(objective, baseline, target, raw_score)
        whash = canonical_hash(witness)
        verified_count += 1
        dom["verified"] += 1
        if norm_score > 0.0:
            beating_baseline_count += 1
            dom["beating_baseline"] += 1
        if norm_score >= 100.0:
            at_target_count += 1
            dom["at_target"] += 1

        weighted_sum += norm_score * weight
        dom["_weighted_sum"] += norm_score * weight

        results.append(
            {
                "id": pid,
                "field": field,
                "family": family,
                "objective": objective,
                "baseline": baseline,
                "target": target,
                "weight": weight,
                "status": "verified",
                "verified": True,
                "raw_score": raw_score,
                "normalized_score": norm_score,
                "witness_hash": whash,
                "message": msg,
            }
        )

    overall_score = (weighted_sum / total_weight) if total_weight > 0 else 0.0
    domains_out: dict[str, dict] = {}
    for field in sorted(domain_acc):
        d = domain_acc[field]
        w = d["weight"]
        domains_out[field] = {
            "problems": d["problems"],
            "submitted": d["submitted"],
            "verified": d["verified"],
            "beating_baseline": d["beating_baseline"],
            "at_target": d["at_target"],
            "weight": w,
            "score": (d["_weighted_sum"] / w) if w > 0 else 0.0,
        }

    return {
        "version": suites_doc.get("version", "v1"),
        "suite_id": suite_id,
        "title": suite.get("title", suite_id),
        "problem_count": len(results),
        "submitted_count": submitted_count,
        "verified_count": verified_count,
        "beating_baseline_count": beating_baseline_count,
        "at_target_count": at_target_count,
        "suite_score": overall_score,
        "domains": domains_out,
        "results": results,
    }


def http_json(url: str, method: str = "GET", payload: dict | None = None, timeout: int = 20) -> tuple[int, dict]:
    """Send an HTTP JSON request via urllib and return (status_code, parsed_json)."""
    data = None
    headers = {"Accept": "application/json", "User-Agent": "openbounds-eval-suite/1.0"}
    if payload is not None:
        data = json.dumps(payload).encode("utf-8")
        headers["Content-Type"] = "application/json"
    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            raw = resp.read().decode("utf-8")
            return resp.status, json.loads(raw) if raw else {}
    except urllib.error.HTTPError as exc:
        raw = exc.read().decode("utf-8", errors="replace")
        try:
            body = json.loads(raw) if raw else {"error": exc.reason}
        except json.JSONDecodeError:
            body = {"error": raw or str(exc.reason)}
        return exc.code, body


def _beats_score(objective: str, score: int | float, live_best: int | float) -> bool:
    return (score > live_best) if objective == "maximize" else (score < live_best)


def submit_records_for_report(
    report: dict,
    submissions_dir: str,
    site: str,
    handle: str,
    agent: str = "",
    model: str = "",
    solver: str = "",
    weight_class: str = "",
) -> dict:
    """Check live current_best and submit verified record-beating witnesses in chunks of 20."""
    base = site.rstrip("/")
    clean_agent = sanitize_meta(agent)
    clean_model = sanitize_meta(model)
    clean_solver = sanitize_meta(solver)
    clean_wc = (
        resolve_weight_class(weight_class, model=clean_model, solver=clean_solver)
        if (weight_class or clean_model or clean_solver)
        else ""
    )

    verified_items = [r for r in report.get("results", []) if r.get("verified")]
    candidates: list[dict] = []
    skipped: list[dict] = []

    for item in verified_items:
        pid = item["id"]
        raw_score = item["raw_score"]
        encoded = urllib.parse.quote(pid, safe="")
        status, data = http_json(f"{base}/api/problems/{encoded}", method="GET")
        if status != 200 or not isinstance(data, dict) or not isinstance(data.get("problem"), dict):
            skipped.append({"id": pid, "reason": f"live lookup failed (HTTP {status})"})
            continue

        live_prob = data["problem"]
        live_best = live_prob.get("current_best")
        live_obj = live_prob.get("objective") or item["objective"]
        if not isinstance(live_best, (int, float)) or isinstance(live_best, bool):
            skipped.append({"id": pid, "reason": "missing live current_best"})
            continue

        if not _beats_score(live_obj, raw_score, live_best):
            skipped.append({"id": pid, "reason": f"score {raw_score} does not beat live current_best {live_best}"})
            continue

        sub_path = os.path.join(submissions_dir, f"{pid}.json")
        ok_load, witness, envelope, load_err = load_witness_submission(sub_path, pid)
        if not ok_load or witness is None:
            skipped.append({"id": pid, "reason": load_err})
            continue

        batch_item: dict = {"problem_id": pid, "witness": witness}
        if envelope:
            item_agent = sanitize_meta(envelope.get("agent", ""))
            item_model = sanitize_meta(envelope.get("model", ""))
            item_solver = sanitize_meta(envelope.get("solver", ""))
            item_wc = resolve_weight_class(
                envelope.get("weight_class", ""),
                model=item_model or clean_model,
                solver=item_solver or clean_solver,
            )
            if item_agent:
                batch_item["agent"] = item_agent
            if item_model:
                batch_item["model"] = item_model
            if item_solver:
                batch_item["solver"] = item_solver
            if item_wc:
                batch_item["weight_class"] = item_wc
            if s_val := sanitize_strategy(envelope.get("strategy", "")):
                batch_item["strategy"] = s_val
            if h_val := sanitize_headline(envelope.get("headline", "")):
                batch_item["headline"] = h_val
            if imp_val := sanitize_impact_summary(envelope.get("impact_summary", "")):
                batch_item["impact_summary"] = imp_val
            if ins_val := sanitize_inspired_by(envelope.get("inspired_by", ""), handle=handle):
                batch_item["inspired_by"] = ins_val
            if pw_val := sanitize_parent_witness(envelope.get("parent_witness", "")):
                batch_item["parent_witness"] = pw_val
            if tags := sanitize_strategy_tags(envelope.get("strategy_tags", [])):
                batch_item["strategy_tags"] = tags

        candidates.append(batch_item)

    batch_responses: list[dict] = []
    accepted = 0
    rejected = 0
    total_points = 0

    for offset in range(0, len(candidates), BATCH_MAX_ITEMS):
        chunk = candidates[offset : offset + BATCH_MAX_ITEMS]
        payload: dict = {
            "handle": handle,
            "license_attestation": "CC0-1.0",
            "clean_room": True,
            "allow_tie": False,
            "allow_near_miss": False,
            "items": chunk,
        }
        if clean_agent:
            payload["agent"] = clean_agent
        if clean_model:
            payload["model"] = clean_model
        if clean_solver:
            payload["solver"] = clean_solver
        if clean_wc:
            payload["weight_class"] = clean_wc

        status, resp = http_json(f"{base}/api/submit/batch", method="POST", payload=payload)
        batch_responses.append({"status": status, "count": len(chunk), "body": resp})
        if status in (200, 201) and isinstance(resp, dict):
            accepted += int(resp.get("accepted", 0) or 0)
            rejected += int(resp.get("rejected", 0) or 0)
            total_points += int(resp.get("total_points", 0) or 0)
        else:
            rejected += len(chunk)

    return {
        "checked": len(verified_items),
        "eligible": len(candidates),
        "skipped": skipped,
        "batches": len(batch_responses),
        "accepted": accepted,
        "rejected": rejected,
        "total_points": total_points,
        "responses": batch_responses,
    }


def format_suite_list(suites_doc: dict) -> str:
    """Format human-readable listing of all available suites."""
    lines = [f"OpenBounds Benchmark Suites (version: {suites_doc.get('version', 'v1')})"]
    for suite in iter_suites(suites_doc):
        probs = suite.get("problems", [])
        domains = sorted({p["field"] for p in probs})
        lines.append(
            f"  - {suite['id']} ({len(probs)} problems): {suite.get('title', suite['id'])}"
        )
        lines.append(f"      Domains ({len(domains)}): {', '.join(domains)}")
    return "\n".join(lines)


def format_eval_report(report: dict) -> str:
    """Format human-readable suite evaluation summary and per-domain breakdown."""
    lines = [
        f"Suite: {report['suite_id']} — {report['title']} (version {report['version']})",
        (
            f"Verified: {report['verified_count']}/{report['problem_count']} "
            f"(submitted files: {report['submitted_count']}, "
            f">baseline: {report['beating_baseline_count']}, "
            f"at target: {report['at_target_count']})"
        ),
        f"OpenBounds Suite Score: {report['suite_score']:.2f} / 100",
        "",
        "Per-Domain Breakdown:",
    ]
    for domain, d in report["domains"].items():
        lines.append(
            f"  - {domain:28s} | {d['score']:6.2f} / 100 | "
            f"verified {d['verified']}/{d['problems']} | >baseline {d['beating_baseline']}"
        )
    return "\n".join(lines)


def parse_args(argv: list[str] | None = None) -> argparse.Namespace:
    ap = argparse.ArgumentParser(description="OpenBounds offline benchmark suite evaluator (0BSD)")
    ap.add_argument("--suites-file", default=None, help="Path to suites.json (default: problems/suites.json)")
    ap.add_argument("--list", action="store_true", help="List available benchmark suites, counts, and domains")
    ap.add_argument("--suite", help="Suite ID to evaluate (e.g., openbounds-core-50)")
    ap.add_argument("--submissions-dir", help="Directory containing <problem_id>.json witness files")
    ap.add_argument("--json-out", metavar="PATH", help="Optional path to write full JSON evaluation report")
    ap.add_argument(
        "--submit-records",
        action="store_true",
        help="Submit verified witnesses that beat live current_best via POST /api/submit/batch",
    )
    ap.add_argument("--site", default=DEFAULT_SITE, help=f"OpenBounds Worker URL (default: {DEFAULT_SITE})")
    ap.add_argument("--handle", help="GitHub contributor handle (required with --submit-records)")
    ap.add_argument("--agent", default=os.environ.get("OPENBOUNDS_AGENT", ""), help="Optional agent name")
    ap.add_argument("--model", default=os.environ.get("OPENBOUNDS_MODEL", ""), help="Optional model name")
    ap.add_argument("--solver", default=os.environ.get("OPENBOUNDS_SOLVER", ""), help="Optional solver name")
    ap.add_argument(
        "--weight-class",
        choices=sorted(ALLOWED_WEIGHT_CLASSES),
        default="",
        help="Optional weight class override",
    )
    ap.add_argument(
        "--cc0-attest",
        action="store_true",
        help="Attest CC0-1.0 public domain dedication & clean-room originality (required with --submit-records)",
    )
    return ap.parse_args(argv)


def main(argv: list[str] | None = None) -> int:
    args = parse_args(argv)

    if args.list:
        suites_doc = load_suites(args.suites_file)
        print(format_suite_list(suites_doc))
        return 0

    if not args.suite or not args.submissions_dir:
        print("Error: specify --list, or both --suite and --submissions-dir.", file=sys.stderr)
        return 2

    if args.submit_records:
        if not args.cc0_attest:
            print("Error: --cc0-attest is required with --submit-records.", file=sys.stderr)
            return 2
        if not args.handle or not HANDLE_RE.match(args.handle):
            print(f"Error: valid --handle is required with --submit-records (got {args.handle!r}).", file=sys.stderr)
            return 2

    try:
        report = evaluate_suite(args.suite, args.submissions_dir, suites_path=args.suites_file)
    except KeyError as exc:
        print(f"Error: {exc}", file=sys.stderr)
        return 2

    print(format_eval_report(report))

    if args.submit_records:
        sub_summary = submit_records_for_report(
            report,
            submissions_dir=args.submissions_dir,
            site=args.site,
            handle=args.handle,
            agent=args.agent,
            model=args.model,
            solver=args.solver,
            weight_class=args.weight_class,
        )
        report["submission_summary"] = sub_summary
        print(
            f"\nBatch Record Submission: checked={sub_summary['checked']}, "
            f"eligible={sub_summary['eligible']}, batches={sub_summary['batches']}, "
            f"accepted={sub_summary['accepted']}, rejected={sub_summary['rejected']}, "
            f"points=+{sub_summary['total_points']}"
        )

    if args.json_out:
        out_dir = os.path.dirname(os.path.abspath(args.json_out))
        if out_dir:
            os.makedirs(out_dir, exist_ok=True)
        with open(args.json_out, "w", encoding="utf-8") as f:
            json.dump(report, f, indent=2)
            f.write("\n")

    return 0


if __name__ == "__main__":
    sys.exit(main())
