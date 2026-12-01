#!/usr/bin/env python3
"""Validate OpenBounds catalog entries and problem verifiers.

Usage:
  python tools/validate_problem.py
  python tools/validate_problem.py --problem <id>
"""
import argparse
import ast
import importlib.util
import inspect
import json
import os
import re
import sys
import time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CATALOG_PATH = os.path.join(ROOT, "problems", "catalog.json")
ID_RE = re.compile(r"^[a-z0-9][a-z0-9-]{2,63}$")
REQUIRED_KEYS = (
    "id",
    "title",
    "family",
    "field",
    "objective",
    "unit",
    "current_best",
    "theoretical_limit",
    "base_points",
    "step_points",
    "description",
)
ALLOWED_STDLIB = getattr(sys, "stdlib_module_names", frozenset()) | frozenset({"__future__"})


def _is_int(x: object) -> bool:
    return isinstance(x, int) and not isinstance(x, bool)


def validate_catalog(catalog: object) -> tuple[list[str], dict[str, dict]]:
    errors: list[str] = []
    by_id: dict[str, dict] = {}

    if not isinstance(catalog, dict):
        return ["catalog.json must be a JSON object"], by_id
    if not _is_int(catalog.get("version")):
        errors.append("catalog.json 'version' must be an integer")
    if not isinstance(catalog.get("updated_at"), str) or not catalog["updated_at"].strip():
        errors.append("catalog.json 'updated_at' must be a non-empty string")

    problems = catalog.get("problems")
    if not isinstance(problems, list) or len(problems) == 0:
        errors.append("catalog.json 'problems' must be a non-empty list")
        return errors, by_id

    for idx, prob in enumerate(problems):
        if not isinstance(prob, dict):
            errors.append(f"problems[{idx}] must be a JSON object")
            continue

        pid = prob.get("id")
        label = pid if isinstance(pid, str) and pid else f"problems[{idx}]"

        for key in REQUIRED_KEYS:
            if key not in prob:
                errors.append(f"{label}: missing required key '{key}'")

        if not isinstance(pid, str) or not ID_RE.match(pid):
            errors.append(f"{label}: 'id' must match {ID_RE.pattern}")
        elif pid in by_id:
            errors.append(f"{label}: duplicate problem id '{pid}'")
        else:
            by_id[pid] = prob

        for skey in ("title", "family", "field", "unit", "description"):
            val = prob.get(skey)
            if not isinstance(val, str) or not val.strip():
                errors.append(f"{label}: '{skey}' must be a non-empty string")

        obj = prob.get("objective")
        if obj not in ("maximize", "minimize"):
            errors.append(f"{label}: 'objective' must be 'maximize' or 'minimize', got {obj!r}")

        for nkey in ("current_best", "theoretical_limit", "base_points", "step_points"):
            if not _is_int(prob.get(nkey)):
                errors.append(f"{label}: '{nkey}' must be an integer (not bool)")

        if _is_int(prob.get("base_points")) and prob["base_points"] <= 0:
            errors.append(f"{label}: 'base_points' must be > 0")
        if _is_int(prob.get("step_points")) and prob["step_points"] <= 0:
            errors.append(f"{label}: 'step_points' must be > 0")

        if _is_int(prob.get("current_best")) and _is_int(prob.get("theoretical_limit")):
            if obj == "maximize" and prob["theoretical_limit"] < prob["current_best"]:
                errors.append(f"{label}: maximize theoretical_limit < current_best")
            if obj == "minimize" and prob["theoretical_limit"] > prob["current_best"]:
                errors.append(f"{label}: minimize theoretical_limit > current_best")

    problems_dir = os.path.join(ROOT, "problems")
    if os.path.isdir(problems_dir):
        for entry in sorted(os.listdir(problems_dir)):
            full = os.path.join(problems_dir, entry)
            if os.path.isdir(full) and entry != "__pycache__" and entry not in by_id:
                errors.append(f"orphan problem directory without catalog entry: problems/{entry}")

    return errors, by_id


def check_stdlib_only(vpath: str) -> list[str]:
    errors: list[str] = []
    with open(vpath, encoding="utf-8") as f:
        src = f.read()
    try:
        tree = ast.parse(src, filename=vpath)
    except SyntaxError as exc:
        return [f"syntax error in {vpath}: {exc}"]

    for node in ast.walk(tree):
        if isinstance(node, ast.Import):
            for alias in node.names:
                top = alias.name.split(".")[0]
                if ALLOWED_STDLIB and top not in ALLOWED_STDLIB:
                    errors.append(f"non-stdlib import '{alias.name}' in {vpath}")
        elif isinstance(node, ast.ImportFrom):
            if node.level and node.level > 0:
                errors.append(f"relative import not allowed in {vpath}")
            elif node.module:
                top = node.module.split(".")[0]
                if ALLOWED_STDLIB and top not in ALLOWED_STDLIB:
                    errors.append(f"non-stdlib import '{node.module}' in {vpath}")
    return errors


def validate_verifier(pid: str) -> tuple[list[str], float]:
    errors: list[str] = []
    vpath = os.path.join(ROOT, "problems", pid, "verify.py")
    if not os.path.isfile(vpath):
        return [f"{pid}: missing verifier {vpath}"], 0.0

    errors.extend(check_stdlib_only(vpath))
    if errors:
        return errors, 0.0

    spec = importlib.util.spec_from_file_location(f"validate_verify_{pid}", vpath)
    if spec is None or spec.loader is None:
        return [f"{pid}: unable to load module spec from {vpath}"], 0.0

    mod = importlib.util.module_from_spec(spec)
    t0 = time.perf_counter()
    try:
        spec.loader.exec_module(mod)
    except Exception as exc:
        return [f"{pid}: import raised {type(exc).__name__}: {exc}"], time.perf_counter() - t0

    verify_fn = getattr(mod, "verify", None)
    if not callable(verify_fn):
        return [f"{pid}: verify.py must define callable verify(witness)"], time.perf_counter() - t0

    try:
        sig = inspect.signature(verify_fn)
        sig.bind({})
    except (ValueError, TypeError) as exc:
        return [f"{pid}: verify signature incompatible with verify(witness): {exc}"], time.perf_counter() - t0

    t_call = time.perf_counter()
    try:
        res = verify_fn({})
    except Exception as exc:
        return [f"{pid}: verify({{}}) raised uncaught {type(exc).__name__}: {exc}"], time.perf_counter() - t_call
    elapsed = time.perf_counter() - t_call

    if not isinstance(res, tuple) or len(res) != 3:
        errors.append(f"{pid}: verify({{}}) must return a 3-tuple (ok, score, reason), got {res!r}")
    else:
        ok, score, msg = res
        if ok is not False:
            errors.append(f"{pid}: verify({{}}) must return ok=False, got {ok!r}")
        if not _is_int(score) or score != 0:
            errors.append(f"{pid}: verify({{}}) must return score=0 (int), got {score!r}")
        if not isinstance(msg, str) or not msg.strip():
            errors.append(f"{pid}: verify({{}}) must return non-empty str reason, got {msg!r}")

    if elapsed >= 1.0:
        errors.append(f"{pid}: verify({{}}) took {elapsed:.3f}s (>= 1.0s limit)")

    return errors, elapsed


def main() -> int:
    ap = argparse.ArgumentParser(description="Validate OpenBounds catalog and problem verifiers.")
    ap.add_argument("--problem", help="Validate a specific problem id in problems/catalog.json")
    args = ap.parse_args()

    try:
        with open(CATALOG_PATH, encoding="utf-8") as f:
            catalog = json.load(f)
    except Exception as exc:
        print(f"ERROR: failed to read {CATALOG_PATH}: {exc}", file=sys.stderr)
        return 1

    errors, by_id = validate_catalog(catalog)

    if args.problem:
        if args.problem not in by_id:
            errors.append(f"problem '{args.problem}' not found in problems/catalog.json")
            target_ids = []
        else:
            target_ids = [args.problem]
    else:
        target_ids = list(by_id.keys())

    timings: list[tuple[str, float]] = []
    for pid in target_ids:
        verrs, elapsed = validate_verifier(pid)
        errors.extend(verrs)
        timings.append((pid, elapsed))

    for pid, elapsed in timings:
        print(f"OK  {pid:24s} ({elapsed * 1000:.2f} ms)")

    if errors:
        print("\nValidation FAILED:", file=sys.stderr)
        for err in errors:
            print(f"  - {err}", file=sys.stderr)
        return 1

    print(f"\nValidated {len(target_ids)} problem(s) and catalog schema successfully.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
