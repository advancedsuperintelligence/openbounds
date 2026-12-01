#!/usr/bin/env python3
"""Update problems/catalog.json when a verified submission is merged on main."""
import datetime
import json
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
from tools.verify import NEAR_MISS_HASH_CAP, verify_submission  # noqa: E402

WITNESS_HASH_CAP = 5


def apply_verdict_to_catalog(cat: dict, res: dict) -> dict:
    """Apply a verified verdict dict to an in-memory catalog dict and return the updated catalog."""
    credit_type = res.get("credit_type") or ("record" if res.get("is_record") else "tie")
    whash = res["witness_hash"]
    for p in cat["problems"]:
        if p["id"] == res["problem_id"]:
            if credit_type == "record":
                p["current_best"] = res["score"]
                p["record_holder"] = res["handle"]
                p["witness_hashes"] = [whash]
                p["near_miss_hashes"] = []
            elif credit_type == "tie":
                hashes = p.setdefault("witness_hashes", [])
                if whash not in hashes and len(hashes) < WITNESS_HASH_CAP:
                    hashes.append(whash)
            elif credit_type == "near_miss":
                nm_hashes = p.setdefault("near_miss_hashes", [])
                if whash not in nm_hashes and len(nm_hashes) < NEAR_MISS_HASH_CAP:
                    nm_hashes.append(whash)
            break

    cat["updated_at"] = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    return cat


def apply_submission(sub_path: str, cat_path: str | None = None) -> dict:
    """Verify submission with tie + near-miss support and update catalog.json on disk."""
    res = verify_submission(sub_path, allow_tie=True, allow_near_miss=True)
    if not res.get("ok"):
        raise ValueError(f"Rejected: {res}")

    target_cat = cat_path or os.path.join(ROOT, "problems", "catalog.json")
    with open(target_cat, encoding="utf-8") as f:
        cat = json.load(f)

    apply_verdict_to_catalog(cat, res)

    with open(target_cat, "w", encoding="utf-8") as f:
        json.dump(cat, f, indent=2)
        f.write("\n")
    return res


def main():
    if len(sys.argv) != 2:
        print("Usage: apply_submission.py <submission.json>", file=sys.stderr)
        sys.exit(1)
    try:
        apply_submission(sys.argv[1])
    except ValueError as exc:
        print(str(exc), file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()
