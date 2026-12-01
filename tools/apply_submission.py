#!/usr/bin/env python3
"""Update problems/catalog.json when a verified submission is merged on main."""
import datetime
import json
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
from tools.verify import verify_submission  # noqa: E402


def main():
    if len(sys.argv) != 2:
        print("Usage: apply_submission.py <submission.json>", file=sys.stderr)
        sys.exit(1)
    res = verify_submission(sys.argv[1], allow_tie=True)
    if not res.get("ok"):
        print(f"Rejected: {res}", file=sys.stderr)
        sys.exit(1)

    cat_path = os.path.join(ROOT, "problems", "catalog.json")
    with open(cat_path, encoding="utf-8") as f:
        cat = json.load(f)

    for p in cat["problems"]:
        if p["id"] == res["problem_id"]:
            if res["is_record"]:
                p["current_best"] = res["score"]
                p["witness_hashes"] = [res["witness_hash"]]
                p["record_holder"] = res["handle"]
            else:
                hashes = p.setdefault("witness_hashes", [])
                if res["witness_hash"] not in hashes and len(hashes) < 5:
                    hashes.append(res["witness_hash"])
            break

    cat["updated_at"] = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    with open(cat_path, "w", encoding="utf-8") as f:
        json.dump(cat, f, indent=2)
        f.write("\n")


if __name__ == "__main__":
    main()
