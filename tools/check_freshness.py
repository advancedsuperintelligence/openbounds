#!/usr/bin/env python3
"""Weekly automated upstream literature freshness check for OpenBounds.

Compares OpenBounds' reviewed catalog (worker/src/literature.ts) against live
primary upstream sources using pure Python stdlib:
  1. daniel-munro/leaps-in-bounds (Schur, Cap Set, Golomb, Sorting Network, Ramsey)
  2. Brouwer's Binary Codes table (binary-1.html)
  3. Brouwer's Constant-Weight Binary Codes table (Andw.html)
  4. Colbourn / coveringarraytools.org tables
"""

from __future__ import annotations

import argparse
import json
import os
import re
import sys
import urllib.error
import urllib.request
from pathlib import Path
from typing import Any, Callable, Dict, Iterable, List, Optional, Set, Tuple

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_LITERATURE_TS = ROOT / "worker" / "src" / "literature.ts"
USER_AGENT = "OpenBounds-FreshnessBot/1.0"
DEFAULT_TIMEOUT = 20

LEAPS_API_URL = (
    "https://api.github.com/repos/daniel-munro/leaps-in-bounds/git/trees/main?recursive=1"
)
LEAPS_BLOB_BASE = "https://github.com/daniel-munro/leaps-in-bounds/blob/main/"
BROUWER_BINARY_URL = "https://www.win.tue.nl/~aeb/codes/binary-1.html"
BROUWER_CW_URL = "https://www.win.tue.nl/~aeb/codes/Andw.html"
CA_URL_TEMPLATE = "https://coveringarraytools.org/t{t}/v{v}/"


def _extract_object_body(ts_text: str, marker: str = "REVIEWED_CATALOG") -> str:
    """Return the brace-delimited body of `export const REVIEWED_CATALOG = { ... };`."""
    idx = ts_text.find(marker)
    if idx < 0:
        raise ValueError(f"Could not find {marker} in literature.ts")
    eq_idx = ts_text.find("=", idx)
    if eq_idx < 0:
        raise ValueError(f"Could not find '=' after {marker}")
    start = ts_text.find("{", eq_idx)
    if start < 0:
        raise ValueError(f"Could not find '{{' for {marker}")

    depth = 0
    in_quote: Optional[str] = None
    escaped = False
    for pos in range(start, len(ts_text)):
        ch = ts_text[pos]
        if in_quote is not None:
            if escaped:
                escaped = False
            elif ch == "\\":
                escaped = True
            elif ch == in_quote:
                in_quote = None
            continue
        if ch in ('"', "'", "`"):
            in_quote = ch
        elif ch == "{":
            depth += 1
        elif ch == "}":
            depth -= 1
            if depth == 0:
                return ts_text[start + 1 : pos]
    raise ValueError(f"Unbalanced braces while parsing {marker}")


def _split_top_level_entries(body: str) -> List[Tuple[str, str]]:
    """Extract top-level `"problem-id": { ... }` blocks from REVIEWED_CATALOG body."""
    entries: List[Tuple[str, str]] = []
    pos = 0
    n = len(body)
    key_re = re.compile(r'"([^"]+)"\s*:\s*\{')
    while pos < n:
        # Skip line comments outside strings
        ws_match = re.match(r"\s*(?://[^\n]*\n\s*)*", body[pos:])
        if ws_match:
            pos += ws_match.end()
        if pos >= n:
            break
        m = key_re.match(body, pos)
        if not m:
            # Advance to next line if punctuation (e.g. comma)
            nl = body.find("\n", pos)
            if nl < 0:
                break
            pos = nl + 1
            continue
        pid = m.group(1)
        block_start = m.end()
        depth = 1
        in_quote: Optional[str] = None
        escaped = False
        cur = block_start
        while cur < n and depth > 0:
            ch = body[cur]
            if in_quote is not None:
                if escaped:
                    escaped = False
                elif ch == "\\":
                    escaped = True
                elif ch == in_quote:
                    in_quote = None
            else:
                if ch in ('"', "'", "`"):
                    in_quote = ch
                elif ch == "{":
                    depth += 1
                elif ch == "}":
                    depth -= 1
                    if depth == 0:
                        entries.append((pid, body[block_start:cur]))
                        cur += 1
                        break
            cur += 1
        pos = cur
        if pos < n and body[pos] == ",":
            pos += 1
    return entries


def parse_literature_ts(path: Path | str = DEFAULT_LITERATURE_TS) -> Dict[str, Dict[str, Any]]:
    """Parse REVIEWED_CATALOG from worker/src/literature.ts."""
    ts_text = Path(path).read_text(encoding="utf-8")
    body = _extract_object_body(ts_text, "REVIEWED_CATALOG")
    catalog: Dict[str, Dict[str, Any]] = {}
    for pid, block in _split_top_level_entries(body):
        m_status = re.search(r'catalog_status\s*:\s*"([^"]+)"', block)
        m_best = re.search(r"published_best\s*:\s*(-?\d+)", block)
        m_opt = re.search(r"proven_optimal\s*:\s*(true|false)", block)
        if not (m_status and m_best and m_opt):
            raise ValueError(f"Incomplete REVIEWED_CATALOG entry for {pid}")
        catalog[pid] = {
            "problem_id": pid,
            "catalog_status": m_status.group(1),
            "published_best": int(m_best.group(1)),
            "proven_optimal": m_opt.group(1) == "true",
        }
    return catalog


def fetch_url(url: str, timeout: int = DEFAULT_TIMEOUT, github_token: Optional[str] = None) -> str:
    """Fetch text content from URL with OpenBounds bot User-Agent."""
    headers = {"User-Agent": USER_AGENT}
    if "api.github.com" in url:
        headers["Accept"] = "application/vnd.github+json"
        token = github_token if github_token is not None else os.environ.get("GITHUB_TOKEN", "").strip()
        if token:
            headers["Authorization"] = f"Bearer {token}"
    req = urllib.request.Request(url, headers=headers)
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return resp.read().decode("utf-8", errors="ignore")


def parse_leaps_in_bounds_tree(
    tree_payload: Dict[str, Any],
) -> Dict[Tuple[str, Tuple[int, ...]], Dict[str, Tuple[int, str]]]:
    """Parse leaps-in-bounds git tree JSON into {(family, params): {'lower': (val, path), 'upper': (val, path)}}."""
    results: Dict[Tuple[str, Tuple[int, ...]], Dict[str, Tuple[int, str]]] = {}

    def record(family: str, key: Tuple[int, ...], bound_type: str, val: int, path: str) -> None:
        entry = results.setdefault((family, key), {})
        if bound_type == "lower":
            if "lower" not in entry or val > entry["lower"][0]:
                entry["lower"] = (val, path)
        else:
            if "upper" not in entry or val < entry["upper"][0]:
                entry["upper"] = (val, path)

    patterns = [
        ("schur", re.compile(r"^certificates/schur/schur-(\d+)-(lower|upper)-(\d+)\.yml$"), 1),
        ("capset", re.compile(r"^certificates/cap-set/cap-set-(\d+)-(lower|upper)-(\d+)\.yml$"), 1),
        ("golomb", re.compile(r"^certificates/golomb-ruler/golomb-ruler-(\d+)-(lower|upper)-(\d+)\.yml$"), 1),
        ("sorting-network", re.compile(r"^certificates/sorting-network-size/sorting-network-size-(\d+)-(lower|upper)-(\d+)\.yml$"), 1),
        ("ramsey", re.compile(r"^certificates/ramsey/ramsey-(\d+)-(\d+)-(lower|upper)-(\d+)\.yml$"), 2),
    ]

    for item in tree_payload.get("tree", []):
        path = item.get("path", "")
        if not path.endswith(".yml"):
            continue
        for family, pat, arity in patterns:
            m = pat.match(path)
            if not m:
                continue
            if arity == 1:
                record(family, (int(m.group(1)),), m.group(2), int(m.group(3)), path)
            else:
                record(family, (int(m.group(1)), int(m.group(2))), m.group(3), int(m.group(4)), path)
            break
    return results


def _strip_html_tags(raw: str, space_join: bool = False) -> str:
    rep = " " if space_join else ""
    return re.sub(r"\s+", " ", re.sub(r"<[^>]+>", rep, raw)).strip()


def _parse_brouwer_cell(cell: str) -> Optional[Tuple[int, int]]:
    """Parse Brouwer bound cell (`lb-ub`, `571Mea-828`, or exact `2048` / `616s Po`)."""
    cleaned = cell.replace(",", "").strip()
    if not cleaned:
        return None
    m_rng = re.match(r"^(\d+)[^0-9-–]*[-–]\s*(\d+)", cleaned)
    if m_rng:
        return int(m_rng.group(1)), int(m_rng.group(2))
    m_exact = re.match(r"^(\d+)(?:[^0-9]*)$", cleaned)
    if m_exact:
        val = int(m_exact.group(1))
        return val, val
    return None


def parse_brouwer_binary_html(html: str) -> Dict[Tuple[int, int], Tuple[int, int]]:
    """Parse Brouwer binary-1.html into {(n, d): (lb, ub)}."""
    results: Dict[Tuple[int, int], Tuple[int, int]] = {}
    for tbl in re.findall(r"<table[^>]*>(.*?)</table>", html, re.S | re.I):
        rows: List[List[str]] = []
        for tr in re.findall(r"<tr[^>]*>(.*?)</tr>", tbl, re.S | re.I):
            cells = [
                _strip_html_tags(c, space_join=True)
                for c in re.findall(r"<t[dh][^>]*>(.*?)</t[dh]>", tr, re.S | re.I)
            ]
            if cells:
                rows.append(cells)
        if not rows:
            continue
        ds: List[Optional[int]] = []
        for h in rows[0]:
            m = re.search(r"\b(\d+)\b", h)
            ds.append(int(m.group(1)) if m else None)
        if not any(d in (4, 6, 8, 10, 12) for d in ds if d is not None):
            continue
        for r in rows[1:]:
            if not r:
                continue
            m_n = re.match(r"^(\d+)$", r[0].strip())
            if not m_n:
                continue
            n = int(m_n.group(1))
            for idx in range(1, min(len(r), len(ds))):
                d = ds[idx]
                if d is None:
                    continue
                parsed = _parse_brouwer_cell(r[idx])
                if parsed is not None:
                    results[(n, d)] = parsed
    return results


def parse_brouwer_cw_html(html: str) -> Dict[Tuple[int, int, int], Tuple[int, int]]:
    """Parse Brouwer Andw.html into {(n, d, w): (lb, ub)}."""
    results: Dict[Tuple[int, int, int], Tuple[int, int]] = {}
    for tbl_m in re.finditer(r"<table[^>]*>(.*?)</table>", html, re.S | re.I):
        pre = _strip_html_tags(html[max(0, tbl_m.start() - 160) : tbl_m.start()], space_join=True)
        dm = re.search(r"Bounds on A\(\s*n\s*,\s*(\d+)\s*,\s*w\s*\)", pre)
        if not dm:
            continue
        d_val = int(dm.group(1))
        rows: List[List[str]] = []
        for tr in re.findall(r"<tr[^>]*>(.*?)</tr>", tbl_m.group(1), re.S | re.I):
            cells = [
                _strip_html_tags(c, space_join=False)
                for c in re.findall(r"<t[dh][^>]*>(.*?)</t[dh]>", tr, re.S | re.I)
            ]
            if cells:
                rows.append(cells)
        if not rows:
            continue
        ws = [int(h) if h.isdigit() else None for h in rows[0]]
        for r in rows[1:]:
            if not r or not r[0].isdigit():
                continue
            n = int(r[0])
            for idx in range(1, min(len(r), len(ws))):
                w = ws[idx]
                if w is None:
                    continue
                parsed = _parse_brouwer_cell(r[idx])
                if parsed is not None:
                    results[(n, d_val, w)] = parsed
    return results


def parse_covering_array_html(
    html: str,
    t: int,
    v: int,
    needed_ks: Optional[Set[int]] = None,
) -> Dict[Tuple[int, int, int], Tuple[int, int, str]]:
    """Parse coveringarraytools.org /t{t}/v{v}/ HTML -> {(t, k, v): (best_N, lb_hi, status)}."""
    out: Dict[Tuple[int, int, int], Tuple[int, int, str]] = {}
    max_k = max(needed_ks) if needed_ks else 200
    for tr in re.findall(r"<tr[^>]*>(.*?)</tr>", html, re.S | re.I):
        cells = [
            _strip_html_tags(c, space_join=False)
            for c in re.findall(r"<t[dh][^>]*>(.*?)</t[dh]>", tr, re.S | re.I)
        ]
        if len(cells) < 5 or cells[0] == "k":
            continue
        kr = cells[0].replace(",", "")
        m_single = re.match(r"^(\d+)$", kr)
        m_rng = re.match(r"^(\d+)\s+to\s+(\d+)$", kr)
        if m_single:
            k_lo = k_hi = int(m_single.group(1))
        elif m_rng:
            k_lo, k_hi = int(m_rng.group(1)), int(m_rng.group(2))
        else:
            continue
        try:
            best_n = int(cells[1].replace(",", ""))
        except ValueError:
            continue
        lb_nums = re.findall(r"\d+", cells[2].replace(",", ""))
        lb_hi = max(int(x) for x in lb_nums) if lb_nums else 0
        status = cells[4].lower()
        if needed_ks is not None:
            for k in needed_ks:
                if k_lo <= k <= k_hi:
                    out[(t, k, v)] = (best_n, lb_hi, status)
        else:
            for k in range(k_lo, min(k_hi, max_k) + 1):
                out[(t, k, v)] = (best_n, lb_hi, status)
    return out


def _match_catalog_to_leaps_key(problem_id: str) -> Optional[Tuple[str, Tuple[int, ...], str]]:
    """Map an OpenBounds problem_id to (leaps_family, params, objective) if covered."""
    if m := re.match(r"^schur-s(\d+)-lower$", problem_id):
        return ("schur", (int(m.group(1)),), "maximize")
    if m := re.match(r"^capset-n(\d+)-lower$", problem_id):
        return ("capset", (int(m.group(1)),), "maximize")
    if m := re.match(r"^golomb-g(\d+)-upper$", problem_id):
        return ("golomb", (int(m.group(1)),), "minimize")
    if m := re.match(r"^sorting-network-n(\d+)-upper$", problem_id):
        return ("sorting-network", (int(m.group(1)),), "minimize")
    if m := re.match(r"^ramsey-r(\d+)-(\d+)-lower$", problem_id):
        return ("ramsey", (int(m.group(1)), int(m.group(2))), "maximize")
    if m := re.match(r"^ramsey-r(\d)(\d)-lower$", problem_id):
        return ("ramsey", (int(m.group(1)), int(m.group(2))), "maximize")
    return None


def evaluate_freshness(
    catalog: Dict[str, Dict[str, Any]],
    leaps_bounds: Optional[Dict[Tuple[str, Tuple[int, ...]], Dict[str, Tuple[int, str]]]] = None,
    brouwer_binary: Optional[Dict[Tuple[int, int], Tuple[int, int]]] = None,
    brouwer_cw: Optional[Dict[Tuple[int, int, int], Tuple[int, int]]] = None,
    ca_bounds: Optional[Dict[Tuple[int, int, int], Tuple[int, int, str]]] = None,
    warnings: Optional[List[str]] = None,
) -> Dict[str, Any]:
    """Compare REVIEWED_CATALOG entries against parsed upstream tables."""
    checked_count = 0
    diffs: List[Dict[str, Any]] = []

    for pid, entry in catalog.items():
        published_best = entry["published_best"]
        proven_optimal = entry["proven_optimal"]

        # 1. leaps-in-bounds
        leaps_match = _match_catalog_to_leaps_key(pid)
        if leaps_match is not None:
            if leaps_bounds is None:
                continue
            fam, key, objective = leaps_match
            up = leaps_bounds.get((fam, key))
            if not up:
                continue

            lower_info = up.get("lower")
            upper_info = up.get("upper")
            is_optimal_upstream = (
                lower_info is not None
                and upper_info is not None
                and lower_info[0] == upper_info[0]
            )
            newly_optimal = (not proven_optimal) and is_optimal_upstream

            if objective == "maximize":
                if lower_info is None:
                    continue
                raw_val, rel_path = lower_info
                # CRITICAL: leaps-in-bounds ramsey lower bound R means R(s,t) >= R;
                # OpenBounds witness score is vertex count v = R - 1.
                upstream_val = (raw_val - 1) if fam == "ramsey" else raw_val
                is_stale = upstream_val > published_best
            else:
                if upper_info is None:
                    continue
                raw_val, rel_path = upper_info
                upstream_val = raw_val
                is_stale = upstream_val < published_best

            checked_count += 1
            if is_stale or newly_optimal:
                lb_str = (
                    str(lower_info[0] - 1 if fam == "ramsey" else lower_info[0])
                    if lower_info
                    else "?"
                )
                ub_str = (
                    str(upper_info[0] - 1 if fam == "ramsey" else upper_info[0])
                    if upper_info
                    else "?"
                )
                diffs.append({
                    "problem_id": pid,
                    "source": "daniel-munro/leaps-in-bounds",
                    "objective": objective,
                    "published_best": published_best,
                    "upstream_best": upstream_val,
                    "upstream_range": f"{lb_str}..{ub_str}",
                    "is_stale": is_stale,
                    "is_newly_optimal": newly_optimal,
                    "upstream_url": f"{LEAPS_BLOB_BASE}{rel_path}",
                })
            continue

        # 2. Brouwer binary codes
        if m := re.match(r"^binarycode-n(\d+)-d(\d+)-lower$", pid):
            if brouwer_binary is None:
                continue
            n, d = int(m.group(1)), int(m.group(2))
            if (n, d) not in brouwer_binary:
                continue
            lb, ub = brouwer_binary[(n, d)]
            checked_count += 1
            is_stale = lb > published_best
            newly_optimal = (not proven_optimal) and (lb == ub)
            if is_stale or newly_optimal:
                diffs.append({
                    "problem_id": pid,
                    "source": "Brouwer binary-1.html",
                    "objective": "maximize",
                    "published_best": published_best,
                    "upstream_best": lb,
                    "upstream_range": f"{lb}..{ub}",
                    "is_stale": is_stale,
                    "is_newly_optimal": newly_optimal,
                    "upstream_url": BROUWER_BINARY_URL,
                })
            continue

        # 3. Brouwer constant-weight codes
        if m := re.match(r"^cwcode-n(\d+)-d(\d+)-w(\d+)-lower$", pid):
            if brouwer_cw is None:
                continue
            n, d, w = int(m.group(1)), int(m.group(2)), int(m.group(3))
            if (n, d, w) not in brouwer_cw:
                continue
            lb, ub = brouwer_cw[(n, d, w)]
            checked_count += 1
            is_stale = lb > published_best
            newly_optimal = (not proven_optimal) and (lb == ub)
            if is_stale or newly_optimal:
                diffs.append({
                    "problem_id": pid,
                    "source": "Brouwer Andw.html",
                    "objective": "maximize",
                    "published_best": published_best,
                    "upstream_best": lb,
                    "upstream_range": f"{lb}..{ub}",
                    "is_stale": is_stale,
                    "is_newly_optimal": newly_optimal,
                    "upstream_url": BROUWER_CW_URL,
                })
            continue

        # 4. Covering Array Tools
        if m := re.match(r"^ca-t(\d+)-k(\d+)-v(\d+)-upper$", pid):
            if ca_bounds is None:
                continue
            t, k, v = int(m.group(1)), int(m.group(2)), int(m.group(3))
            if (t, k, v) not in ca_bounds:
                continue
            best_n, lb_hi, status = ca_bounds[(t, k, v)]
            checked_count += 1
            is_stale = best_n < published_best
            newly_optimal = (not proven_optimal) and (status == "optimal" or lb_hi >= best_n)
            if is_stale or newly_optimal:
                diffs.append({
                    "problem_id": pid,
                    "source": "coveringarraytools.org",
                    "objective": "minimize",
                    "published_best": published_best,
                    "upstream_best": best_n,
                    "upstream_range": f"{lb_hi}..{best_n} ({status})",
                    "is_stale": is_stale,
                    "is_newly_optimal": newly_optimal,
                    "upstream_url": CA_URL_TEMPLATE.format(t=t, v=v),
                })
            continue

    stale_count = sum(1 for d in diffs if d["is_stale"])
    newly_optimal_count = sum(1 for d in diffs if d["is_newly_optimal"])
    return {
        "checked_count": checked_count,
        "stale_count": stale_count,
        "newly_optimal_count": newly_optimal_count,
        "warnings": list(warnings or []),
        "diffs": diffs,
    }


def collect_and_check_freshness(
    literature_path: Path | str = DEFAULT_LITERATURE_TS,
    fetcher: Callable[[str], str] = fetch_url,
) -> Dict[str, Any]:
    """Load catalog, fetch upstream sources with graceful warning handling, and evaluate."""
    catalog = parse_literature_ts(literature_path)
    warnings: List[str] = []

    leaps_bounds = None
    try:
        leaps_json = json.loads(fetcher(LEAPS_API_URL))
        leaps_bounds = parse_leaps_in_bounds_tree(leaps_json)
    except (urllib.error.URLError, urllib.error.HTTPError, TimeoutError, OSError, json.JSONDecodeError, ValueError) as exc:
        warnings.append(f"Failed to fetch daniel-munro/leaps-in-bounds: {exc}")

    brouwer_binary = None
    try:
        brouwer_binary = parse_brouwer_binary_html(fetcher(BROUWER_BINARY_URL))
    except (urllib.error.URLError, urllib.error.HTTPError, TimeoutError, OSError, ValueError) as exc:
        warnings.append(f"Failed to fetch Brouwer binary-1.html: {exc}")

    brouwer_cw = None
    try:
        brouwer_cw = parse_brouwer_cw_html(fetcher(BROUWER_CW_URL))
    except (urllib.error.URLError, urllib.error.HTTPError, TimeoutError, OSError, ValueError) as exc:
        warnings.append(f"Failed to fetch Brouwer Andw.html: {exc}")

    # Group CA entries by (t, v) so we only fetch needed pages
    ca_needed: Dict[Tuple[int, int], Set[int]] = {}
    for pid in catalog:
        if m := re.match(r"^ca-t(\d+)-k(\d+)-v(\d+)-upper$", pid):
            t, k, v = int(m.group(1)), int(m.group(2)), int(m.group(3))
            ca_needed.setdefault((t, v), set()).add(k)

    ca_bounds: Dict[Tuple[int, int, int], Tuple[int, int, str]] = {}
    for (t, v), ks in sorted(ca_needed.items()):
        url = CA_URL_TEMPLATE.format(t=t, v=v)
        try:
            html = fetcher(url)
            ca_bounds.update(parse_covering_array_html(html, t, v, needed_ks=ks))
        except (urllib.error.URLError, urllib.error.HTTPError, TimeoutError, OSError, ValueError) as exc:
            warnings.append(f"Failed to fetch {url}: {exc}")

    return evaluate_freshness(
        catalog=catalog,
        leaps_bounds=leaps_bounds,
        brouwer_binary=brouwer_binary,
        brouwer_cw=brouwer_cw,
        ca_bounds=ca_bounds,
        warnings=warnings,
    )


def format_markdown_report(report: Dict[str, Any]) -> str:
    """Render structured freshness report as GitHub-Flavored Markdown."""
    lines = [
        "## OpenBounds Upstream Literature Freshness Report",
        "",
        f"- **checked_count**: {report['checked_count']}",
        f"- **stale_count**: {report['stale_count']}",
        f"- **newly_optimal_count**: {report['newly_optimal_count']}",
        f"- **warnings**: {len(report['warnings'])}",
        "",
    ]

    diffs = report.get("diffs", [])
    if diffs:
        lines.extend([
            "### Upstream Updates Detected",
            "",
            "| Problem ID | Status | OpenBounds Best | Upstream Best | Upstream Range | Source |",
            "| --- | --- | ---: | ---: | --- | --- |",
        ])
        for d in diffs:
            tags: List[str] = []
            if d["is_stale"]:
                tags.append("STALE")
            if d["is_newly_optimal"]:
                tags.append("NEWLY_OPTIMAL")
            status_str = " + ".join(tags)
            lines.append(
                f"| `{d['problem_id']}` | {status_str} | {d['published_best']} | "
                f"{d['upstream_best']} | `{d['upstream_range']}` | "
                f"[{d['source']}]({d['upstream_url']}) |"
            )
        lines.append("")
    else:
        lines.append("All checked OpenBounds catalog entries match current upstream primary sources.")
        lines.append("")

    if report.get("warnings"):
        lines.extend(["### Warnings", ""])
        for w in report["warnings"]:
            lines.append(f"- {w}")
        lines.append("")

    return "\n".join(lines)


def main(argv: Optional[List[str]] = None) -> int:
    parser = argparse.ArgumentParser(
        description="Check OpenBounds REVIEWED_CATALOG bounds against live upstream sources."
    )
    parser.add_argument(
        "--literature",
        type=Path,
        default=DEFAULT_LITERATURE_TS,
        help="Path to worker/src/literature.ts",
    )
    parser.add_argument(
        "--markdown",
        action="store_true",
        help="Emit Markdown summary table.",
    )
    parser.add_argument(
        "--json",
        action="store_true",
        help="Emit structured JSON report.",
    )
    parser.add_argument(
        "--fail-on-stale",
        action="store_true",
        help="Exit with code 1 if stale_count > 0 or newly_optimal_count > 0.",
    )
    args = parser.parse_args(argv)

    report = collect_and_check_freshness(args.literature)
    if args.json:
        print(json.dumps(report, indent=2))
    else:
        print(format_markdown_report(report))

    if args.fail_on_stale and (report["stale_count"] > 0 or report["newly_optimal_count"] > 0):
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
