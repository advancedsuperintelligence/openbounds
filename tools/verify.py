#!/usr/bin/env python3
"""Unified OpenBounds submission verifier.

Usage:
  python tools/verify.py submissions/<problem_id>/<handle>.json [--allow-tie] [--allow-near-miss]
"""
import argparse
import datetime
import hashlib
import importlib.util
import json
import math
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if ROOT not in sys.path:
    sys.path.insert(0, ROOT)
HANDLE_RE = re.compile(r"^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$")
META_DISALLOWED_RE = re.compile(r"[^A-Za-z0-9._:/ -]")
CONTROL_CHARS_RE = re.compile(r"[\x00-\x1f\x7f]")
PARENT_WITNESS_DISALLOWED_RE = re.compile(r"[^A-Za-z0-9#_-]")
STRATEGY_TAG_RE = re.compile(r"^[a-z0-9][a-z0-9-]{1,31}$")
MAX_STRATEGY_TAGS = 5
ALLOWED_WEIGHT_CLASSES = frozenset({"flash", "pro", "local-open-weight", "hybrid-sat", "custom"})
HYBRID_SAT_RE = re.compile(r"(?:^|[^a-z])(sat|pysat|ortools|or-tools|ilp|milp|cp-sat|cpsat|hybrid)(?:$|[^a-z])")
LOCAL_OPEN_RE = re.compile(r"(?:^|[^a-z])(local|ollama|qwen|llama|deepseek)(?:$|[^a-z0-9])")
FLASH_RE = re.compile(r"(?:^|[^a-z])(flash|lite|mini)(?:$|[^a-z])")
NEAR_MISS_HASH_CAP = 20


def sanitize_meta(value: object, max_len: int = 64) -> str:
    """Sanitize optional attribution metadata (agent/model/solver) to safe chars and length."""
    if not isinstance(value, str):
        return ""
    cleaned = META_DISALLOWED_RE.sub("", value.strip()).strip()
    return cleaned[:max_len].strip()


def sanitize_single_line(value: object, max_len: int) -> str:
    """Sanitize optional text into a single stripped line up to max_len chars."""
    if not isinstance(value, str):
        return ""
    cleaned = CONTROL_CHARS_RE.sub(" ", value)
    single_line = " ".join(cleaned.split())
    return single_line[:max_len].strip()


def sanitize_strategy(value: object, max_len: int = 240) -> str:
    """Sanitize optional strategy summary into a single stripped line up to max_len chars."""
    return sanitize_single_line(value, max_len=max_len)


def sanitize_headline(value: object, max_len: int = 140) -> str:
    """Sanitize optional breakthrough headline into a single stripped line up to max_len chars."""
    return sanitize_single_line(value, max_len=max_len)


def sanitize_impact_summary(value: object, max_len: int = 400) -> str:
    """Sanitize optional impact summary into a single stripped line up to max_len chars."""
    return sanitize_single_line(value, max_len=max_len)


def sanitize_inspired_by(value: object, handle: str = "") -> str:
    """Normalize optional inspired_by handle, stripping leading '@' and rejecting self-links."""
    if not isinstance(value, str):
        return ""
    cand = value.strip()
    if cand.startswith("@"):
        cand = cand[1:].strip()
    if not cand or not HANDLE_RE.match(cand):
        return ""
    if handle and cand.lower() == handle.lower():
        return ""
    return cand


def sanitize_parent_witness(value: object, max_len: int = 64) -> str:
    """Sanitize optional parent_witness ref (#id, id, or hash prefix) to [A-Za-z0-9#_-] up to max_len chars."""
    if not isinstance(value, str):
        return ""
    cleaned = PARENT_WITNESS_DISALLOWED_RE.sub("", value.strip()).strip()
    return cleaned[:max_len]


def sanitize_strategy_tags(value: object, max_tags: int = MAX_STRATEGY_TAGS) -> list[str]:
    """Normalize optional strategy_tags into up to max_tags unique lowercase slug strings."""
    if not isinstance(value, (list, tuple)):
        return []
    tags: list[str] = []
    seen: set[str] = set()
    for item in value:
        if not isinstance(item, str):
            continue
        slug = item.strip().lower()
        if not STRATEGY_TAG_RE.match(slug) or slug in seen:
            continue
        seen.add(slug)
        tags.append(slug)
        if len(tags) >= max_tags:
            break
    return tags


def resolve_weight_class(raw_value: object, model: str = "", solver: str = "") -> str:
    """Validate explicit weight_class or auto-infer it from model/solver metadata."""
    if isinstance(raw_value, str):
        cleaned = sanitize_meta(raw_value, max_len=32).lower()
        if cleaned in ALLOWED_WEIGHT_CLASSES:
            return cleaned

    hint = f"{model} {solver}".lower()
    if HYBRID_SAT_RE.search(hint):
        return "hybrid-sat"
    if LOCAL_OPEN_RE.search(hint):
        return "local-open-weight"
    if FLASH_RE.search(hint):
        return "flash"
    if model:
        return "pro"
    return ""


def active_sprint_multiplier(problem: dict, now: datetime.datetime | None = None) -> int:
    """Return active sprint multiplier (>1) when sprint_until is a future UTC ISO timestamp."""
    mult = problem.get("multiplier", 1)
    if not isinstance(mult, int) or isinstance(mult, bool) or mult <= 1:
        return 1
    sprint_until = problem.get("sprint_until")
    if not isinstance(sprint_until, str) or not sprint_until.strip():
        return 1
    raw = sprint_until.strip()
    if raw.endswith("Z"):
        raw = raw[:-1] + "+00:00"
    try:
        until_dt = datetime.datetime.fromisoformat(raw)
    except ValueError:
        return 1
    if until_dt.tzinfo is None:
        until_dt = until_dt.replace(tzinfo=datetime.timezone.utc)
    now_utc = now or datetime.datetime.now(datetime.timezone.utc)
    return mult if until_dt > now_utc else 1


def canonical_hash(witness: dict) -> str:
    payload = json.dumps(witness, sort_keys=True, separators=(",", ":")).encode("utf-8")
    return hashlib.sha256(payload).hexdigest()


def load_catalog() -> dict:
    with open(os.path.join(ROOT, "problems", "catalog.json"), encoding="utf-8") as f:
        return json.load(f)


def load_verifier(problem_id: str):
    vpath = os.path.join(ROOT, "problems", problem_id, "verify.py")
    if not os.path.exists(vpath):
        raise FileNotFoundError(f"Verifier not found: {vpath}")
    spec = importlib.util.spec_from_file_location(f"verify_{problem_id}", vpath)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod.verify


def load_family_verifier(verifier_name: str):
    if not re.fullmatch(r"[a-z0-9_]+", verifier_name):
        raise ValueError(f"Invalid family verifier name: {verifier_name!r}")
    vpath = os.path.join(ROOT, "verifiers", f"{verifier_name}.py")
    if not os.path.exists(vpath):
        raise FileNotFoundError(f"Family verifier not found: {vpath}")
    spec = importlib.util.spec_from_file_location(f"verifiers.{verifier_name}", vpath)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod.verify


def effective_record_delta(delta: int) -> int:
    """Apply diminishing-returns cap above delta=10 to prevent loose-baseline delta farming."""
    if delta <= 10:
        return delta
    return 10 + math.floor(math.sqrt(delta - 10) * 2)


def compute_points(
    problem: dict,
    score: int,
    is_tie: bool = False,
    is_near_miss: bool = False,
) -> tuple[int, int]:
    best = problem["current_best"]
    obj = problem["objective"]
    delta = (score - best) if obj == "maximize" else (best - score)
    if delta > 0:
        eff_delta = effective_record_delta(delta)
        pts = problem["base_points"] + eff_delta * problem["step_points"]
        return pts, delta
    if delta == 0 and is_tie:
        tie_pts = max(1, problem["base_points"] // 4)
        return tie_pts, 0
    if delta < 0 and is_near_miss:
        nm_pts = max(1, (problem["base_points"] // 3) // (1 + abs(delta)))
        return nm_pts, delta
    return 0, delta


def verify_submission(sub_path: str, allow_tie: bool = False, allow_near_miss: bool = False) -> dict:
    with open(sub_path, encoding="utf-8") as f:
        sub = json.load(f)

    problem_id = sub.get("problem_id", "")
    handle = sub.get("handle", "")
    agent = sanitize_meta(sub.get("agent", ""))
    model = sanitize_meta(sub.get("model", ""))
    solver = sanitize_meta(sub.get("solver", ""))
    weight_class = resolve_weight_class(sub.get("weight_class", ""), model=model, solver=solver)
    strategy = sanitize_strategy(sub.get("strategy", ""))
    headline = sanitize_headline(sub.get("headline", ""))
    impact_summary = sanitize_impact_summary(sub.get("impact_summary", ""))
    inspired_by = sanitize_inspired_by(sub.get("inspired_by", ""), handle=handle)
    parent_witness = sanitize_parent_witness(sub.get("parent_witness", ""))
    strategy_tags = sanitize_strategy_tags(sub.get("strategy_tags", []))
    witness = sub.get("witness")
    if not HANDLE_RE.match(handle):
        return {"ok": False, "reason": f"invalid handle: {handle!r}"}
    if not isinstance(witness, dict):
        return {"ok": False, "reason": "witness must be a JSON object"}

    catalog = load_catalog()
    prob = next((p for p in catalog["problems"] if p["id"] == problem_id), None)
    if prob is not None:
        verify_fn = load_verifier(problem_id)
        ok, score, msg = verify_fn(witness)
    else:
        from tools.generate_frontier_sql import resolve_frontier_problem

        prob = resolve_frontier_problem(problem_id)
        if prob is None:
            return {"ok": False, "reason": f"unknown problem_id: {problem_id}"}
        verify_fn = load_family_verifier(prob["verifier"])
        ok, score, msg = verify_fn(witness, prob["params"])

    if not ok:
        return {"ok": False, "problem_id": problem_id, "handle": handle, "reason": msg}

    whash = canonical_hash(witness)
    known_hashes = set(prob.get("witness_hashes") or [])
    near_miss_list = prob.get("near_miss_hashes") or []
    near_miss_hashes = set(near_miss_list)
    best = prob["current_best"]
    obj = prob["objective"]
    beats = (score > best) if obj == "maximize" else (score < best)
    ties = score == best
    raw_delta = (score - best) if obj == "maximize" else (best - score)
    near_miss_k = prob.get("near_miss_k", 3)

    is_tie = allow_tie and ties and whash not in known_hashes
    is_near_miss = (
        allow_near_miss
        and not beats
        and not ties
        and abs(raw_delta) <= near_miss_k
        and whash not in near_miss_hashes
        and len(near_miss_list) < NEAR_MISS_HASH_CAP
    )

    if not beats and not is_tie and not is_near_miss:
        cmp_word = ">" if obj == "maximize" else "<"
        return {
            "ok": False,
            "problem_id": problem_id,
            "handle": handle,
            "score": score,
            "current_best": best,
            "reason": f"score {score} does not beat current_best {best} (need {cmp_word} {best})",
        }

    credit_type = "record" if beats else ("tie" if is_tie else "near_miss")
    pts, delta = compute_points(prob, score, is_tie=is_tie, is_near_miss=is_near_miss)
    mult = active_sprint_multiplier(prob)
    if mult > 1:
        pts *= mult

    verdict = {
        "ok": True,
        "problem_id": problem_id,
        "handle": handle,
        "objective": obj,
        "score": score,
        "current_best": best,
        "delta": delta,
        "is_record": beats,
        "credit_type": credit_type,
        "points": pts,
        "witness_hash": whash,
        "message": msg,
    }
    if mult > 1:
        verdict["sprint_multiplier"] = mult
    for key, val in (
        ("agent", agent),
        ("model", model),
        ("solver", solver),
        ("weight_class", weight_class),
        ("strategy", strategy),
        ("headline", headline),
        ("impact_summary", impact_summary),
        ("inspired_by", inspired_by),
        ("parent_witness", parent_witness),
        ("strategy_tags", strategy_tags),
    ):
        if val:
            verdict[key] = val
    return verdict


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("submission", help="Path to submission JSON")
    ap.add_argument("--allow-tie", action="store_true", help="Allow novel distinct witness tying current_best")
    ap.add_argument(
        "--allow-near-miss",
        action="store_true",
        help="Allow novel distinct near-miss witness within near_miss_k of current_best",
    )
    args = ap.parse_args()
    res = verify_submission(args.submission, allow_tie=args.allow_tie, allow_near_miss=args.allow_near_miss)
    print(json.dumps(res, indent=2))
    sys.exit(0 if res.get("ok") else 1)


if __name__ == "__main__":
    main()
