#!/usr/bin/env python3
"""Unified OpenBounds submission verifier.

Usage:
  python tools/verify.py submissions/<problem_id>/<handle>.json [--allow-tie]
"""
import argparse
import hashlib
import importlib.util
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HANDLE_RE = re.compile(r"^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$")
META_DISALLOWED_RE = re.compile(r"[^A-Za-z0-9._:/ -]")


def sanitize_meta(value: object, max_len: int = 64) -> str:
    """Sanitize optional attribution metadata (agent/model) to safe chars and length."""
    if not isinstance(value, str):
        return ""
    cleaned = META_DISALLOWED_RE.sub("", value.strip()).strip()
    return cleaned[:max_len].strip()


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


def compute_points(problem: dict, score: int, is_tie: bool = False) -> tuple[int, int]:
    best = problem["current_best"]
    obj = problem["objective"]
    delta = (score - best) if obj == "maximize" else (best - score)
    if delta > 0:
        pts = problem["base_points"] + delta * problem["step_points"]
        return pts, delta
    if delta == 0 and is_tie:
        tie_pts = max(1, problem["base_points"] // 4)
        return tie_pts, 0
    return 0, delta


def verify_submission(sub_path: str, allow_tie: bool = False) -> dict:
    with open(sub_path, encoding="utf-8") as f:
        sub = json.load(f)

    problem_id = sub.get("problem_id", "")
    handle = sub.get("handle", "")
    agent = sanitize_meta(sub.get("agent", ""))
    model = sanitize_meta(sub.get("model", ""))
    witness = sub.get("witness")
    if not HANDLE_RE.match(handle):
        return {"ok": False, "reason": f"invalid handle: {handle!r}"}
    if not isinstance(witness, dict):
        return {"ok": False, "reason": "witness must be a JSON object"}

    catalog = load_catalog()
    prob = next((p for p in catalog["problems"] if p["id"] == problem_id), None)
    if prob is None:
        return {"ok": False, "reason": f"unknown problem_id: {problem_id}"}

    verify_fn = load_verifier(problem_id)
    ok, score, msg = verify_fn(witness)
    if not ok:
        return {"ok": False, "problem_id": problem_id, "handle": handle, "reason": msg}

    whash = canonical_hash(witness)
    known_hashes = set(prob.get("witness_hashes", []))
    best = prob["current_best"]
    obj = prob["objective"]
    beats = (score > best) if obj == "maximize" else (score < best)
    ties = score == best

    if not beats and not (allow_tie and ties and whash not in known_hashes):
        cmp_word = ">" if obj == "maximize" else "<"
        return {
            "ok": False,
            "problem_id": problem_id,
            "handle": handle,
            "score": score,
            "current_best": best,
            "reason": f"score {score} does not beat current_best {best} (need {cmp_word} {best})",
        }

    pts, delta = compute_points(prob, score, is_tie=(ties and not beats))
    verdict = {
        "ok": True,
        "problem_id": problem_id,
        "handle": handle,
        "objective": obj,
        "score": score,
        "current_best": best,
        "delta": delta,
        "is_record": beats,
        "points": pts,
        "witness_hash": whash,
        "message": msg,
    }
    if agent:
        verdict["agent"] = agent
    if model:
        verdict["model"] = model
    return verdict


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("submission", help="Path to submission JSON")
    ap.add_argument("--allow-tie", action="store_true", help="Allow novel distinct witness tying current_best")
    args = ap.parse_args()
    res = verify_submission(args.submission, allow_tie=args.allow_tie)
    print(json.dumps(res, indent=2))
    sys.exit(0 if res.get("ok") else 1)


if __name__ == "__main__":
    main()
