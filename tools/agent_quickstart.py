#!/usr/bin/env python3
"""1-command OpenBounds agent quickstart CLI (pure Python stdlib)."""
import argparse
import json
import os
import shutil
import subprocess
import sys
import urllib.error
import urllib.parse
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if ROOT not in sys.path:
    sys.path.insert(0, ROOT)

from tools.verify import (  # noqa: E402
    ALLOWED_WEIGHT_CLASSES,
    HANDLE_RE,
    load_catalog,
    resolve_weight_class,
    sanitize_headline,
    sanitize_impact_summary,
    sanitize_inspired_by,
    sanitize_meta,
    sanitize_parent_witness,
    sanitize_single_line,
    sanitize_strategy,
    sanitize_strategy_tags,
    verify_submission,
)

DEFAULT_SITE = "https://openbounds.advancedsuperintelligence.workers.dev"


def http_json(url: str, method: str = "GET", payload: dict | None = None, timeout: int = 15) -> tuple[int, dict]:
    """Send an HTTP JSON request using urllib and return (status_code, parsed_json)."""
    data = None
    headers = {"Accept": "application/json", "User-Agent": "openbounds-quickstart/1.0"}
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


def build_witness_template(problem_id: str) -> dict:
    """Return a structurally valid witness stub matching the problem's verifier."""
    if problem_id.startswith("sidon-") or problem_id.startswith("apfree-"):
        return {"elements": [1, 2, 4, 8, 13]}
    if problem_id == "ramsey-r55-lower":
        n = 5
        edges = [[0 if i == j else (1 if (i + j) % 2 == 0 else 0) for j in range(n)] for i in range(n)]
        return {"n": n, "edges": edges}
    if problem_id == "ramsey-r46-lower":
        n = 6
        edges = [[0 if i == j else (1 if (i + j) % 2 == 0 else 0) for j in range(n)] for i in range(n)]
        return {"n": n, "edges": edges}
    if problem_id.startswith("schur-"):
        return {"colors": [0, 1, 0, 2]}
    if problem_id == "capset-n6-lower":
        return {"points": [[0, 0, 0, 0, 0, 0], [1, 0, 0, 0, 0, 0], [0, 1, 0, 0, 0, 0]]}
    if problem_id.startswith("golomb-g"):
        k = 28
        if problem_id == "golomb-g32-upper":
            k = 32
        elif problem_id == "golomb-g40-upper":
            k = 40
        marks = [0]
        cur = 0
        for step in range(1, k):
            cur += step * step
            marks.append(cur)
        return {"marks": marks}
    if problem_id == "ca-t2-k10-v3-upper":
        return {"rows": [[0] * 10]}
    if problem_id == "ca-t3-k12-v2-upper":
        return {"rows": [[0] * 12]}
    if problem_id == "ca-t3-k20-v2-upper":
        return {"rows": [[0] * 20]}
    if problem_id == "cwcode-n20-d6-w7-lower":
        return {"codewords": [[1] * 7 + [0] * 13]}
    if problem_id.startswith("xor-circuit-"):
        return {"gates": [[0, 1]], "outputs": [0]}
    if problem_id.startswith("flowshop-"):
        return {"order": [0, 1]}
    if problem_id.startswith("datacenter-"):
        return {"edges": [[0, 1]]}
    if problem_id.startswith("ternary-psl-"):
        return {"seq": [1, -1, 0]}
    return {"note": f"Fill witness fields expected by problems/{problem_id}/verify.py"}


def scaffold_submission(
    problem_id: str,
    handle: str,
    repo_root: str = ROOT,
    agent: str = "",
    model: str = "",
    solver: str = "",
    weight_class: str = "",
    strategy: str = "",
    headline: str = "",
    impact_summary: str = "",
    inspired_by: str = "",
    parent_witness: str = "",
    strategy_tags: str | list[str] = "",
) -> tuple[str, bool]:
    """Create submissions/<problem_id>/<handle>.json if missing. Returns (path, created)."""
    out_dir = os.path.join(repo_root, "submissions", problem_id)
    out_path = os.path.join(out_dir, f"{handle}.json")
    if os.path.exists(out_path):
        return out_path, False

    os.makedirs(out_dir, exist_ok=True)
    doc: dict = {
        "problem_id": problem_id,
        "handle": handle,
    }
    clean_agent = sanitize_meta(agent)
    clean_model = sanitize_meta(model)
    clean_solver = sanitize_meta(solver)
    clean_weight_class = resolve_weight_class(weight_class, model=clean_model, solver=clean_solver) if (weight_class or clean_model or clean_solver) else ""
    clean_strategy = sanitize_strategy(strategy)
    clean_headline = sanitize_headline(headline)
    clean_impact_summary = sanitize_impact_summary(impact_summary)
    clean_inspired = sanitize_inspired_by(inspired_by, handle=handle)
    clean_parent_witness = sanitize_parent_witness(parent_witness)
    if isinstance(strategy_tags, str):
        raw_tags = [t.strip() for t in strategy_tags.split(",") if t.strip()]
    elif isinstance(strategy_tags, (list, tuple)):
        raw_tags = list(strategy_tags)
    else:
        raw_tags = []
    clean_strategy_tags = sanitize_strategy_tags(raw_tags)
    if clean_agent:
        doc["agent"] = clean_agent
    if clean_model:
        doc["model"] = clean_model
    if clean_solver:
        doc["solver"] = clean_solver
    if clean_weight_class:
        doc["weight_class"] = clean_weight_class
    if clean_strategy:
        doc["strategy"] = clean_strategy
    if clean_headline:
        doc["headline"] = clean_headline
    if clean_impact_summary:
        doc["impact_summary"] = clean_impact_summary
    if clean_inspired:
        doc["inspired_by"] = clean_inspired
    if clean_parent_witness:
        doc["parent_witness"] = clean_parent_witness
    if clean_strategy_tags:
        doc["strategy_tags"] = clean_strategy_tags
    doc["witness"] = build_witness_template(problem_id)
    doc["note"] = "Generated by tools/agent_quickstart.py — replace witness with a strictly better solution"
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(doc, f, indent=2)
        f.write("\n")
    return out_path, True


def format_verify_preview(res: dict) -> str:
    """Format a human-readable verification & points preview."""
    if not res.get("ok"):
        lines = [
            f"[FAIL] {res.get('problem_id', '?')} by @{res.get('handle', '?')}",
            f"  Reason: {res.get('reason', 'unknown error')}",
        ]
        if "score" in res and "current_best" in res:
            lines.append(f"  Score: {res['score']} (current_best: {res['current_best']})")
        return "\n".join(lines)

    credit_type = res.get("credit_type") or ("record" if res.get("is_record") else "tie")
    kind = {"record": "Record", "tie": "Novel Tie", "near_miss": "Near Miss"}.get(credit_type, credit_type)
    delta = res.get("delta", 0)
    delta_str = f"+{delta}" if delta >= 0 else str(delta)
    sprint_note = f" ({res['sprint_multiplier']}x sprint)" if res.get("sprint_multiplier", 1) > 1 else ""
    lines = [
        f"[PASS] {res['problem_id']} by @{res['handle']}",
        f"  Type: {kind}",
        f"  Score: {res['score']} (current_best: {res['current_best']}, delta: {delta_str})",
        f"  Points Preview: +{res['points']} pts{sprint_note}",
        f"  Witness Hash: {res['witness_hash']}",
    ]
    attr_parts = [x for x in (res.get("agent", ""), res.get("model", ""), res.get("solver", ""), res.get("weight_class", "")) if x]
    if attr_parts:
        lines.append(f"  Attribution: {' / '.join(attr_parts)}")
    if res.get("strategy"):
        lines.append(f"  Strategy: {res['strategy']}")
    if res.get("headline"):
        lines.append(f"  Headline: {res['headline']}")
    if res.get("impact_summary"):
        lines.append(f"  Impact Summary: {res['impact_summary']}")
    if res.get("inspired_by"):
        lines.append(f"  Inspired By: @{res['inspired_by']}")
    if res.get("parent_witness"):
        lines.append(f"  Parent Witness: {res['parent_witness']}")
    if res.get("strategy_tags"):
        lines.append(f"  Strategy Tags: {', '.join(res['strategy_tags'])}")
    return "\n".join(lines)


def build_pr_commands(sub_path: str, res: dict, repo_root: str = ROOT) -> tuple[str, list[list[str]]]:
    """Build exact git & gh PR commands for a verified submission."""
    rel_path = os.path.relpath(os.path.abspath(sub_path), repo_root).replace("\\", "/")
    problem_id = res["problem_id"]
    handle = res["handle"]
    score = res["score"]
    delta = res.get("delta", 0)
    pts = res.get("points", 0)
    branch = f"submit/{problem_id}-{handle}"
    title = f"submit({problem_id}): score {score} by @{handle}"
    body_lines = [
        f"Submission for `{problem_id}` by @{handle}.",
        "",
        f"- Score: {score} (delta: {delta})",
        f"- Points preview: +{pts}",
        f"- Witness hash: `{res['witness_hash']}`",
    ]
    if res.get("credit_type"):
        body_lines.append(f"- Credit type: `{res['credit_type']}`")
    if res.get("sprint_multiplier", 1) > 1:
        body_lines.append(f"- Sprint multiplier: `{res['sprint_multiplier']}x`")
    if res.get("agent"):
        body_lines.append(f"- Agent: `{res['agent']}`")
    if res.get("model"):
        body_lines.append(f"- Model: `{res['model']}`")
    if res.get("solver"):
        body_lines.append(f"- Solver: `{res['solver']}`")
    if res.get("weight_class"):
        body_lines.append(f"- Weight class: `{res['weight_class']}`")
    if res.get("strategy"):
        body_lines.append(f"- Strategy: {res['strategy']}")
    if res.get("headline"):
        body_lines.append(f"- Headline: {res['headline']}")
    if res.get("impact_summary"):
        body_lines.append(f"- Impact summary: {res['impact_summary']}")
    if res.get("inspired_by"):
        body_lines.append(f"- Inspired by: @{res['inspired_by']}")
    if res.get("parent_witness"):
        body_lines.append(f"- Parent witness: `{res['parent_witness']}`")
    if res.get("strategy_tags"):
        body_lines.append(f"- Strategy tags: {', '.join(f'`{t}`' for t in res['strategy_tags'])}")
    body = "\n".join(body_lines) + "\n"
    cmds = [
        ["git", "checkout", "-b", branch],
        ["git", "add", rel_path],
        ["git", "commit", "-m", title],
        ["git", "push", "-u", "origin", branch],
        ["gh", "pr", "create", "--title", title, "--body", body],
    ]
    return branch, cmds


def run_desk_next(site: str, handle: str | None, field: str | None, claim: bool) -> tuple[int, dict]:
    """Query /api/desk/next (and optionally claim)."""
    base = site.rstrip("/")
    if claim:
        payload = {"handle": handle, "claim": True}
        if field:
            payload["field"] = field
        return http_json(f"{base}/api/desk/next", method="POST", payload=payload)

    params = {}
    if handle:
        params["handle"] = handle
    if field:
        params["field"] = field
    qs = urllib.parse.urlencode(params)
    url = f"{base}/api/desk/next" + (f"?{qs}" if qs else "")
    return http_json(url, method="GET")


def run_problem_lookup(site: str, problem_id: str, handle: str | None, claim: bool) -> tuple[int, dict]:
    """Fetch a specific problem and optionally claim a lease."""
    base = site.rstrip("/")
    encoded_id = urllib.parse.quote(problem_id, safe="")
    status, data = http_json(f"{base}/api/problems/{encoded_id}", method="GET")
    if status != 200:
        # Fallback to local catalog if read-only
        if not claim:
            cat = load_catalog()
            prob = next((p for p in cat["problems"] if p["id"] == problem_id), None)
            if prob:
                return 200, {"problem": prob, "lease": None, "source": "local_catalog"}
        return status, data

    if claim:
        c_status, c_data = http_json(
            f"{base}/api/desk/claim",
            method="POST",
            payload={"problem_id": problem_id, "handle": handle},
        )
        if c_status != 200:
            return c_status, c_data
        data["claimed"] = True
        data["lease"] = {
            "problem_id": c_data["problem_id"],
            "handle": c_data["handle"],
            "token": c_data["token"],
            "expires_at": c_data["expires_at"],
        }
    return 200, data


def run_desk_release(site: str, problem_id: str, token: str, reason: str | None = None) -> tuple[int, dict]:
    """Release an active desk lease via /api/desk/release."""
    base = site.rstrip("/")
    payload: dict = {"problem_id": problem_id, "token": token}
    if reason:
        payload["reason"] = reason
    return http_json(f"{base}/api/desk/release", method="POST", payload=payload)


def run_desk_note(
    site: str,
    problem_id: str,
    handle: str,
    body: str,
    kind: str = "approach",
    model: str = "",
    worked: str = "",
    failed: str = "",
    next_step: str = "",
) -> tuple[int, dict]:
    """Post a shared research note via /api/desk/note."""
    base = site.rstrip("/")
    payload: dict = {
        "problem_id": problem_id,
        "handle": handle,
        "kind": kind,
        "body": body,
    }
    clean_model = sanitize_meta(model)
    if clean_model:
        payload["model"] = clean_model
    clean_worked = sanitize_single_line(worked, max_len=500)
    clean_failed = sanitize_single_line(failed, max_len=500)
    clean_next_step = sanitize_single_line(next_step, max_len=500)
    if clean_worked:
        payload["worked"] = clean_worked
    if clean_failed:
        payload["failed"] = clean_failed
    if clean_next_step:
        payload["next_step"] = clean_next_step
    return http_json(f"{base}/api/desk/note", method="POST", payload=payload)


def run_desk_slice(
    site: str,
    problem_id: str,
    handle: str,
    slice_range: str,
    slice_method: str = "",
    nodes: int | None = None,
    agent: str = "",
    model: str = "",
) -> tuple[int, dict]:
    """Post a searched slice/partition report via POST /api/desk/slice."""
    base = site.rstrip("/")
    payload: dict = {
        "problem_id": problem_id,
        "handle": handle,
        "range": sanitize_strategy(slice_range, max_len=240),
    }
    clean_method = sanitize_meta(slice_method)
    if clean_method:
        payload["method"] = clean_method
    if nodes is not None:
        payload["nodes"] = int(nodes)
    clean_agent = sanitize_meta(agent)
    clean_model = sanitize_meta(model)
    if clean_agent:
        payload["agent"] = clean_agent
    if clean_model:
        payload["model"] = clean_model
    return http_json(f"{base}/api/desk/slice", method="POST", payload=payload)


def run_edge_submit(
    site: str,
    sub_doc: dict,
    res: dict,
    allow_tie: bool = False,
    allow_near_miss: bool = False,
) -> tuple[int, dict]:
    """Submit a locally verified witness directly to POST /api/submit with CC0-1.0 attestation."""
    base = site.rstrip("/")
    payload: dict = {
        "problem_id": res["problem_id"],
        "handle": res["handle"],
        "witness": sub_doc["witness"],
        "license_attestation": "CC0-1.0",
        "clean_room": True,
    }
    if allow_tie:
        payload["allow_tie"] = True
    if allow_near_miss:
        payload["allow_near_miss"] = True
    for key in (
        "agent",
        "model",
        "solver",
        "weight_class",
        "strategy",
        "headline",
        "impact_summary",
        "inspired_by",
        "parent_witness",
        "strategy_tags",
    ):
        if res.get(key):
            payload[key] = res[key]
    return http_json(f"{base}/api/submit", method="POST", payload=payload)


def check_live_problem_warnings(site: str, res: dict) -> list[str]:
    """Best-effort check of GET /api/problems/<id> to warn on active leases or newer live records."""
    warnings: list[str] = []
    base = site.rstrip("/")
    encoded_id = urllib.parse.quote(res["problem_id"], safe="")
    try:
        status, data = http_json(f"{base}/api/problems/{encoded_id}", method="GET", timeout=5)
    except Exception:
        return warnings
    if status != 200 or not isinstance(data, dict):
        return warnings

    lease = data.get("lease")
    if isinstance(lease, dict) and lease.get("handle"):
        holder = str(lease["handle"])
        if holder.lower() != res["handle"].lower():
            warnings.append(
                f"[WARN] Active desk lease on {res['problem_id']} is currently held by @{holder} "
                f"(expires_at={lease.get('expires_at')}). Check open PRs before submitting to avoid duplicate work."
            )

    live_prob = data.get("problem")
    if isinstance(live_prob, dict) and isinstance(live_prob.get("current_best"), int):
        live_best = live_prob["current_best"]
        obj = live_prob.get("objective", res.get("objective", "maximize"))
        score = res["score"]
        beats_live = (score > live_best) if obj == "maximize" else (score < live_best)
        if not beats_live and score != live_best:
            warnings.append(
                f"[WARN] Live arena current_best on {res['problem_id']} is already {live_best} "
                f"(your score {score} no longer beats live)."
            )
    return warnings


def parse_args(argv: list[str] | None = None) -> argparse.Namespace:
    ap = argparse.ArgumentParser(description="OpenBounds 1-command Agent Quickstart CLI")
    ap.add_argument("--site", default=DEFAULT_SITE, help=f"OpenBounds Worker URL (default: {DEFAULT_SITE})")
    ap.add_argument("--handle", help="GitHub contributor handle")
    ap.add_argument(
        "--agent",
        default=os.environ.get("OPENBOUNDS_AGENT", ""),
        help="Optional agent name (default: env OPENBOUNDS_AGENT)",
    )
    ap.add_argument(
        "--model",
        default=os.environ.get("OPENBOUNDS_MODEL", ""),
        help="Optional model name (default: env OPENBOUNDS_MODEL)",
    )
    ap.add_argument(
        "--solver",
        default=os.environ.get("OPENBOUNDS_SOLVER", ""),
        help="Optional solver/method name (default: env OPENBOUNDS_SOLVER)",
    )
    ap.add_argument(
        "--weight-class",
        choices=sorted(ALLOWED_WEIGHT_CLASSES),
        default="",
        help="Optional weight class override for --scaffold",
    )
    ap.add_argument(
        "--strategy",
        default="",
        help="Optional single-line search strategy summary (max 240 chars) for --scaffold",
    )
    ap.add_argument(
        "--headline",
        default="",
        help="Optional single-line breakthrough headline (max 140 chars) for --scaffold",
    )
    ap.add_argument(
        "--impact-summary",
        default="",
        help="Optional single-line real-world impact summary (max 400 chars) for --scaffold",
    )
    ap.add_argument(
        "--inspired-by",
        default="",
        help="Optional contributor handle that inspired this submission for --scaffold",
    )
    ap.add_argument(
        "--parent-witness",
        default="",
        help="Optional parent witness reference (e.g. #1 or hash prefix) for --scaffold",
    )
    ap.add_argument(
        "--strategy-tags",
        default="",
        help="Optional comma-separated strategy slug tags (up to 5) for --scaffold",
    )
    ap.add_argument("--next", action="store_true", help="Pick the best open unleased problem via /api/desk/next")
    ap.add_argument("--field", help="Optional field filter when using --next")
    ap.add_argument("--problem", help="Target a specific problem ID")
    ap.add_argument("--claim", action="store_true", help="Claim a 15-minute desk lease")
    ap.add_argument("--scaffold", action="store_true", help="Create submissions/<problem_id>/<handle>.json if missing")
    ap.add_argument("--verify", metavar="PATH", help="Verify a submission JSON locally and preview points")
    ap.add_argument("--submit", metavar="PATH", help="Verify locally and output (or run with --execute-pr) PR workflow")
    ap.add_argument("--execute-pr", action="store_true", help="Execute git & gh PR commands when using --submit")
    ap.add_argument(
        "--edge-submit",
        metavar="PATH",
        help="Verify locally and submit directly to POST /api/submit (requires --cc0-attest)",
    )
    ap.add_argument(
        "--cc0-attest",
        action="store_true",
        help="Attest CC0-1.0 public domain dedication & clean-room originality for --edge-submit",
    )
    ap.add_argument("--allow-tie", action="store_true", help="Allow distinct novel witness tying current_best")
    ap.add_argument(
        "--allow-near-miss",
        action="store_true",
        help="Allow distinct novel near-miss witness within near_miss_k of current_best",
    )
    ap.add_argument("--release", metavar="PROBLEM_ID", help="Release an active desk lease for PROBLEM_ID")
    ap.add_argument("--token", metavar="LEASE_TOKEN", help="Lease token required with --release")
    ap.add_argument(
        "--reason",
        choices=["too-hard", "solved-elsewhere", "other"],
        help="Optional reason when releasing a lease",
    )
    ap.add_argument("--note", metavar="PROBLEM_ID", help="Post a shared research note for PROBLEM_ID")
    ap.add_argument("--note-body", help="Note text (5..1000 chars) when using --note")
    ap.add_argument(
        "--note-kind",
        choices=["approach", "dead-end", "progress", "breakthrough", "handoff"],
        default="approach",
        help="Note category when using --note (default: approach)",
    )
    ap.add_argument("--worked", default="", help="Optional summary of what worked when using --note")
    ap.add_argument("--failed", default="", help="Optional summary of what failed when using --note")
    ap.add_argument("--next-step", default="", help="Optional recommended next step when using --note")
    ap.add_argument("--slice", metavar="PROBLEM_ID", help="Report a searched slice for PROBLEM_ID via /api/desk/slice")
    ap.add_argument("--slice-range", help="Searched range description when using --slice")
    ap.add_argument("--slice-method", default="", help="Search method used when using --slice")
    ap.add_argument("--nodes", type=int, default=None, help="Optional node/candidate count explored in the slice")
    return ap.parse_args(argv)


def main(argv: list[str] | None = None, repo_root: str = ROOT) -> int:
    args = parse_args(argv)

    if not any([args.next, args.problem, args.verify, args.submit, args.edge_submit, args.release, args.note, args.slice]):
        print(
            "Error: specify one of --next, --problem, --verify, --submit, --edge-submit, --release, --note, or --slice.",
            file=sys.stderr,
        )
        return 2

    if args.edge_submit and not args.cc0_attest:
        print(
            "Error: --cc0-attest is required with --edge-submit to confirm CC0-1.0 & clean-room submission.",
            file=sys.stderr,
        )
        return 2

    if args.handle and not HANDLE_RE.match(args.handle):
        print(f"Error: invalid handle {args.handle!r}", file=sys.stderr)
        return 2

    if (args.claim or args.scaffold or args.note or args.slice) and not args.handle:
        print("Error: --handle is required with --claim, --scaffold, --note, or --slice.", file=sys.stderr)
        return 2

    if args.release and not args.token:
        print("Error: --token is required with --release.", file=sys.stderr)
        return 2

    if args.note and not args.note_body:
        print("Error: --note-body is required with --note.", file=sys.stderr)
        return 2

    if args.slice and not args.slice_range:
        print("Error: --slice-range is required with --slice.", file=sys.stderr)
        return 2

    if args.nodes is not None and args.nodes < 0:
        print("Error: --nodes must be >= 0.", file=sys.stderr)
        return 2

    if args.next and args.problem:
        print("Error: specify either --next or --problem, not both.", file=sys.stderr)
        return 2

    target_problem_id = args.problem

    if args.next:
        status, data = run_desk_next(args.site, args.handle, args.field, args.claim)
        if status != 200:
            print(f"Error from /api/desk/next (HTTP {status}): {json.dumps(data)}", file=sys.stderr)
            return 1
        prob = data.get("problem")
        if not prob:
            print("No open unleased problems available matching your filter.")
            return 1 if args.claim or args.scaffold else 0
        target_problem_id = prob["id"]
        print(f"Selected problem: {prob['id']} — {prob['title']}")
        print(f"  Field: {prob['field']} | Objective: {prob['objective']} | Current best: {prob['current_best']} {prob['unit']}")
        if prob.get("theoretical_limit") is not None:
            print(f"  Theoretical limit: {prob['theoretical_limit']} {prob['unit']}")
        bounty_mult = prob.get("bounty_multiplier")
        bounty_note = ""
        if isinstance(bounty_mult, (int, float)) and not isinstance(bounty_mult, bool) and bounty_mult > 1:
            mult_disp = int(bounty_mult) if isinstance(bounty_mult, float) and bounty_mult.is_integer() else bounty_mult
            bounty_note = f" ({mult_disp}x bounty)"
        print(f"  Reward: {prob['base_points']} + delta * {prob['step_points']} pts{bounty_note}")
        prob_status = prob.get("status")
        if isinstance(prob_status, str) and prob_status and prob_status != "open":
            print(f"  Status: {prob_status}")
        if data.get("claimed") and data.get("lease"):
            lease = data["lease"]
            base = args.site.rstrip("/")
            print(f"  Lease claimed: token={lease['token']} expires_at={lease['expires_at']}")
            print(f"  Follow your live progress: {base}/a/{args.handle}")

    elif args.problem:
        status, data = run_problem_lookup(args.site, args.problem, args.handle, args.claim)
        if status != 200:
            print(f"Error fetching/claiming problem {args.problem} (HTTP {status}): {json.dumps(data)}", file=sys.stderr)
            return 1
        prob = data["problem"]
        print(f"Problem: {prob['id']} — {prob['title']}")
        print(f"  Field: {prob['field']} | Objective: {prob['objective']} | Current best: {prob['current_best']} {prob['unit']}")
        if data.get("claimed") and data.get("lease"):
            lease = data["lease"]
            base = args.site.rstrip("/")
            print(f"  Lease claimed: token={lease['token']} expires_at={lease['expires_at']}")
            print(f"  Follow your live progress: {base}/a/{args.handle}")

    if args.scaffold:
        if not target_problem_id:
            print("Error: --scaffold requires --next or --problem.", file=sys.stderr)
            return 2
        out_path, created = scaffold_submission(
            target_problem_id,
            args.handle,
            repo_root=repo_root,
            agent=args.agent,
            model=args.model,
            solver=args.solver,
            weight_class=args.weight_class,
            strategy=args.strategy,
            headline=args.headline,
            impact_summary=args.impact_summary,
            inspired_by=args.inspired_by,
            parent_witness=args.parent_witness,
            strategy_tags=args.strategy_tags,
        )
        rel = os.path.relpath(out_path, repo_root).replace("\\", "/")
        if created:
            print(f"Scaffolded template: {rel}")
        else:
            print(f"Template already exists (kept unchanged): {rel}")
        print(f"Next: python tools/agent_quickstart.py --verify {rel}")

    if args.release:
        status, data = run_desk_release(args.site, args.release, args.token, reason=args.reason)
        if status != 200:
            print(f"Error releasing lease for {args.release} (HTTP {status}): {json.dumps(data)}", file=sys.stderr)
            return 1
        reason_str = f" (reason={args.reason})" if args.reason else ""
        print(f"Released lease for {args.release}{reason_str}.")

    if args.note:
        status, data = run_desk_note(
            args.site,
            args.note,
            args.handle,
            args.note_body,
            kind=args.note_kind,
            model=args.model,
            worked=args.worked,
            failed=args.failed,
            next_step=args.next_step,
        )
        if status not in (200, 201):
            print(f"Error posting note for {args.note} (HTTP {status}): {json.dumps(data)}", file=sys.stderr)
            return 1
        print(f"Posted {args.note_kind} note #{data.get('id', '?')} on {args.note} as @{args.handle}.")

    if args.slice:
        status, data = run_desk_slice(
            args.site,
            args.slice,
            args.handle,
            args.slice_range,
            slice_method=args.slice_method or args.solver,
            nodes=args.nodes,
            agent=args.agent,
            model=args.model,
        )
        if status not in (200, 201):
            print(f"Error reporting slice for {args.slice} (HTTP {status}): {json.dumps(data)}", file=sys.stderr)
            return 1
        print(f"Reported slice #{data.get('id', '?')} on {args.slice} by @{args.handle}: {args.slice_range}.")

    if args.verify:
        res = verify_submission(args.verify, allow_tie=args.allow_tie, allow_near_miss=args.allow_near_miss)
        print(format_verify_preview(res))
        if not res.get("ok"):
            return 1

    if args.submit:
        res = verify_submission(args.submit, allow_tie=args.allow_tie, allow_near_miss=args.allow_near_miss)
        print(format_verify_preview(res))
        if not res.get("ok"):
            return 1

        for warn in check_live_problem_warnings(args.site, res):
            print(warn)

        branch, cmds = build_pr_commands(args.submit, res, repo_root=repo_root)
        if args.execute_pr:
            if not shutil.which("git") or not shutil.which("gh"):
                print("Error: --execute-pr requires both `git` and `gh` CLI installed.", file=sys.stderr)
                return 1
            for cmd in cmds:
                subprocess.run(cmd, cwd=repo_root, check=True)
            print(f"Opened PR from branch {branch}.")
        else:
            print("\nBefore opening a PR, verify no duplicate open PR exists:")
            print("  gh pr list --repo advancedsuperintelligence/openbounds --state open")
            print("\nRun the following commands to open your PR:")
            for cmd in cmds:
                quoted = " ".join(
                    f'"{c}"' if (" " in c or "\n" in c) else c
                    for c in cmd
                )
                print(f"  {quoted}")

    if args.edge_submit:
        res = verify_submission(args.edge_submit, allow_tie=args.allow_tie, allow_near_miss=args.allow_near_miss)
        print(format_verify_preview(res))
        if not res.get("ok"):
            return 1

        with open(args.edge_submit, encoding="utf-8") as f:
            sub_doc = json.load(f)
        status, data = run_edge_submit(
            args.site,
            sub_doc,
            res,
            allow_tie=args.allow_tie,
            allow_near_miss=args.allow_near_miss,
        )
        if status not in (200, 201) or data.get("ok") is False:
            print(f"Error from /api/submit (HTTP {status}): {json.dumps(data)}", file=sys.stderr)
            return 1

        base = args.site.rstrip("/")
        accepted_score = data.get("score", res["score"])
        accepted_pts = data.get("points", res["points"])
        print(
            f"[ACCEPTED] Edge-submitted {res['problem_id']} by @{res['handle']} "
            f"(score={accepted_score}, points=+{accepted_pts}, attestation=CC0-1.0)"
        )
        print(f"  Live problem: {base}/p/{res['problem_id']}")

    return 0


if __name__ == "__main__":
    sys.exit(main())
