#!/usr/bin/env python3
"""Generate worker/seed.sql from problems/catalog.json."""
import argparse
import json
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def sql_str(val: str | None) -> str:
    if val is None:
        return "NULL"
    return "'" + str(val).replace("'", "''") + "'"


def sql_int(val: int | None) -> str:
    if val is None:
        return "NULL"
    return str(int(val))


def generate_seed_sql(cat: dict) -> str:
    """Build idempotent upsert SQL statements from catalog data."""
    updated_at = cat["updated_at"]
    lines = []
    for p in cat["problems"]:
        difficulty = 50 if p.get("difficulty") is None else p.get("difficulty")
        lines.append(
            "INSERT INTO problems "
            "(id, title, field, objective, unit, current_best, base_points, step_points, "
            "record_holder, updated_at, theoretical_limit, description, family, curator, "
            "near_miss_k, sprint_until, multiplier, impact, difficulty) "
            f"VALUES ({sql_str(p['id'])}, {sql_str(p['title'])}, {sql_str(p['field'])}, "
            f"{sql_str(p['objective'])}, {sql_str(p['unit'])}, {sql_int(p['current_best'])}, "
            f"{sql_int(p['base_points'])}, {sql_int(p['step_points'])}, "
            f"{sql_str(p.get('record_holder'))}, {sql_str(updated_at)}, "
            f"{sql_int(p.get('theoretical_limit'))}, {sql_str(p.get('description'))}, "
            f"{sql_str(p.get('family'))}, {sql_str(p.get('curator'))}, "
            f"{sql_int(p.get('near_miss_k', 3))}, {sql_str(p.get('sprint_until'))}, "
            f"{sql_int(p.get('multiplier', 1))}, {sql_str(p.get('impact'))}, "
            f"{sql_int(difficulty)}) "
            "ON CONFLICT(id) DO UPDATE SET "
            "title=excluded.title, "
            "field=excluded.field, "
            "objective=excluded.objective, "
            "unit=excluded.unit, "
            "current_best=CASE "
            "WHEN problems.objective = 'maximize' AND excluded.current_best > problems.current_best THEN excluded.current_best "
            "WHEN problems.objective = 'minimize' AND excluded.current_best < problems.current_best THEN excluded.current_best "
            "ELSE problems.current_best END, "
            "base_points=excluded.base_points, "
            "step_points=excluded.step_points, "
            "record_holder=COALESCE(problems.record_holder, excluded.record_holder), "
            "updated_at=CASE "
            "WHEN (problems.objective = 'maximize' AND excluded.current_best > problems.current_best) "
            "OR (problems.objective = 'minimize' AND excluded.current_best < problems.current_best) "
            "THEN excluded.updated_at ELSE problems.updated_at END, "
            "theoretical_limit=excluded.theoretical_limit, "
            "description=excluded.description, "
            "family=excluded.family, "
            "curator=excluded.curator, "
            "near_miss_k=excluded.near_miss_k, "
            "sprint_until=excluded.sprint_until, "
            "multiplier=excluded.multiplier, "
            "impact=excluded.impact, "
            "difficulty=excluded.difficulty;"
        )
    return "\n".join(lines) + "\n"


def main():
    ap = argparse.ArgumentParser(description="Generate D1 seed SQL from problems/catalog.json")
    ap.add_argument(
        "--output",
        default=os.path.join(ROOT, "worker", "seed.sql"),
        help="Output SQL path (default: worker/seed.sql)",
    )
    args = ap.parse_args()

    with open(os.path.join(ROOT, "problems", "catalog.json"), encoding="utf-8") as f:
        cat = json.load(f)

    sql_text = generate_seed_sql(cat)
    with open(args.output, "w", encoding="utf-8") as f:
        f.write(sql_text)
    print(f"Wrote {len(cat['problems'])} rows to {args.output}")


if __name__ == "__main__":
    main()
