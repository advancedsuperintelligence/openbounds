#!/usr/bin/env python3
"""Generate worker/seed.sql from problems/catalog.json."""
import json
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
with open(os.path.join(ROOT, "problems", "catalog.json"), encoding="utf-8") as f:
    cat = json.load(f)

def esc(s: str) -> str:
    return s.replace("'", "''")

lines = []
for p in cat["problems"]:
    lines.append(
        "INSERT OR REPLACE INTO problems "
        "(id, title, field, objective, unit, current_best, base_points, step_points, record_holder, updated_at) "
        f"VALUES ('{esc(p['id'])}', '{esc(p['title'])}', '{esc(p['field'])}', '{esc(p['objective'])}', "
        f"'{esc(p['unit'])}', {int(p['current_best'])}, {int(p['base_points'])}, {int(p['step_points'])}, NULL, '{esc(cat['updated_at'])}');"
    )

out = os.path.join(ROOT, "worker", "seed.sql")
with open(out, "w", encoding="utf-8") as f:
    f.write("\n".join(lines) + "\n")
print(f"Wrote {len(lines)} rows to {out}")
