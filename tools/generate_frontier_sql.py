#!/usr/bin/env python3
"""Deterministic 100,000+ Open Problem Parameter Engine & batched D1 SQL chunk generator.

Usage:
  python tools/generate_frontier_sql.py
  python tools/generate_frontier_sql.py --output-dir worker/.frontier_chunks --chunk-size 2000
"""
from __future__ import annotations

import argparse
import glob
import json
import math
import os
import re
import sys
from collections import Counter
from typing import Iterator

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if ROOT not in sys.path:
    sys.path.insert(0, ROOT)

FAMILIES_PATH = os.path.join(ROOT, "problems", "families.json")
CATALOG_PATH = os.path.join(ROOT, "problems", "catalog.json")

_FAMILIES_CACHE: tuple[int, dict] | None = None

_CA_RE = re.compile(r"^ca-t(\d+)-k(\d+)-v(\d+)-upper$")
_CW_RE = re.compile(r"^cwcode-n(\d+)-d(\d+)-w(\d+)-lower$")
_BC_RE = re.compile(r"^binarycode-n(\d+)-d(\d+)-lower$")
_LABS_RE = re.compile(r"^labs-n(\d+)-upper$")
_SIDON_RE = re.compile(r"^sidon-(\d+)-lower$")
_APFREE_RE = re.compile(r"^apfree-(\d+)-lower$")
_B3_RE = re.compile(r"^b3-(\d+)-lower$")
_DTS_RE = re.compile(r"^dts-m(\d+)-k(\d+)-upper$")
_GOLOMB_RE = re.compile(r"^golomb-g(\d+)-upper$")
_RAMSEY_DASH_RE = re.compile(r"^ramsey-r(\d+)-(\d+)-lower$")
_RAMSEY_COMPACT_RE = re.compile(r"^ramsey-r(\d)(\d)-lower$")
_SORTNET_RE = re.compile(r"^sorting-network-n(\d+)-upper$")
_MATMUL_RE = re.compile(r"^matmul-(\d+)x(\d+)x(\d+)-(z|f2)-upper$")
_ADDCHAIN_RE = re.compile(r"^addition-chain-(\d+)-upper$")
_XOR_CIRCUIT_RE = re.compile(r"^xor-circuit-n(\d+)-s(\d+)-upper$")
_FLOWSHOP_RE = re.compile(r"^flowshop-j(\d+)-m(\d+)-s(\d+)-upper$")
_DATACENTER_RE = re.compile(r"^datacenter-n(\d+)-d(\d+)-upper$")
_TERNARY_PSL_RE = re.compile(r"^ternary-psl-n(\d+)-w(\d+)-upper$")


def load_families() -> dict:
    global _FAMILIES_CACHE
    mtime_ns = os.stat(FAMILIES_PATH).st_mtime_ns
    if _FAMILIES_CACHE is not None and _FAMILIES_CACHE[0] == mtime_ns:
        return _FAMILIES_CACHE[1]
    with open(FAMILIES_PATH, encoding="utf-8") as f:
        data = json.load(f)
    _FAMILIES_CACHE = (mtime_ns, data)
    return data


def _load_catalog_ids() -> set[str]:
    if not os.path.isfile(CATALOG_PATH):
        return set()
    with open(CATALOG_PATH, encoding="utf-8") as f:
        cat = json.load(f)
    return {p["id"] for p in cat.get("problems", []) if isinstance(p, dict) and "id" in p}


def _johnson_bound(n: int, d: int, w: int) -> int:
    w_eff = min(w, n - w)
    half_d = d // 2
    if w_eff < half_d:
        return 1
    val = (n - (w_eff - half_d)) // half_d
    for k in range(half_d + 1, w_eff + 1):
        n_k = n - (w_eff - k)
        val = (n_k * val) // k
    return max(1, val)


def _binary_code_bounds(n: int, d: int) -> tuple[int, int]:
    """Return (conservative_current_best, theoretical_upper_limit) for A(n, d)."""
    # Sphere-packing (Hamming) bound; tighten even d via A(n, 2t+2) = A(n-1, 2t+1)
    n_eff = n - 1 if d % 2 == 0 else n
    d_eff = d - 1 if d % 2 == 0 else d
    t = (d_eff - 1) // 2
    vol = sum(math.comb(n_eff, i) for i in range(t + 1))
    upper = (1 << n_eff) // max(1, vol)

    # Plotkin bound when applicable
    if d % 2 == 0 and 2 * d > n:
        plotkin = 2 * (d // (2 * d - n))
        upper = min(upper, plotkin)
    elif d % 2 == 1 and 2 * d + 1 > n:
        plotkin = 2 * ((d + 1) // (2 * d + 1 - n))
        upper = min(upper, plotkin)
    upper = max(2, upper)

    # Gilbert-Varshamov constructive existence lower bound
    gv_vol = sum(math.comb(n, i) for i in range(d))
    gv = ((1 << n) + gv_vol - 1) // max(1, gv_vol)
    best = max(2, min(upper - 1, gv, 2000))
    return best, upper


def _clamp_diff(val: int) -> int:
    return min(99, max(15, int(val)))


def _in_piecewise_ranges(val: int, ranges: list[list[int]]) -> bool:
    for start, end, step in ranges:
        if start <= val <= end and (val - start) % step == 0:
            return True
    return False


def _build_covering_array(spec: dict, curator: str, t: int, k: int, v: int) -> dict:
    limit = v ** t
    coeff = {2: 0.65, 3: 0.90, 4: 1.10}.get(t, 1.25)
    best = round(coeff * limit * math.log2(k)) + limit
    best = max(limit + 2, best)
    diff = _clamp_diff(18 + (t - 2) * 20 + (v - 2) * 5 + int(22 * math.log2(k) / 8))
    base_pts = 10 + (t - 2) * 6 + (v - 2) * 2
    step_pts = max(2, 10 - t - (v // 3))
    return {
        "id": f"ca-t{t}-k{k}-v{v}-upper",
        "family": spec["family"],
        "verifier": spec["verifier"],
        "params": {"t": t, "k": k, "v": v},
        "title": f"Covering Array CA(N; {t}, {k}, {v}) Upper Bound",
        "field": spec["field"],
        "objective": spec["objective"],
        "unit": spec["unit"],
        "current_best": best,
        "theoretical_limit": limit,
        "base_points": base_pts,
        "step_points": step_pts,
        "near_miss_k": 3,
        "impact": spec["impact"],
        "difficulty": diff,
        "curator": curator,
        "description": (
            f"Find an N x {k} array over {{0..{v - 1}}} covering all {limit} ordered {t}-tuples "
            f"in every {t} columns, minimizing N (baseline: {best})."
        ),
    }


def _build_cwcode(spec: dict, curator: str, n: int, d: int, w: int) -> dict:
    limit = _johnson_bound(n, d, w)
    best = max(2, min(limit - 1, int(limit * 0.45), 2500))
    diff = _clamp_diff(15 + (n - 10) + (d - 4) * 3 + min(20, min(w, n - w)))
    base_pts = 12 + (n - 10) // 3 + (d - 4)
    step_pts = max(1, 6 - int(math.log10(max(10, best))))
    return {
        "id": f"cwcode-n{n}-d{d}-w{w}-lower",
        "family": spec["family"],
        "verifier": spec["verifier"],
        "params": {"n": n, "d": d, "w": w},
        "title": f"Constant-Weight Binary Code A({n}, {d}, {w}) Lower Bound",
        "field": spec["field"],
        "objective": spec["objective"],
        "unit": spec["unit"],
        "current_best": best,
        "theoretical_limit": limit,
        "base_points": base_pts,
        "step_points": step_pts,
        "near_miss_k": max(3, min(25, best // 20)),
        "impact": spec["impact"],
        "difficulty": diff,
        "curator": curator,
        "description": (
            f"Find a set of length-{n} binary codewords of weight {w} with pairwise Hamming distance >= {d}, "
            f"maximizing count (baseline: {best})."
        ),
    }


def _build_binary_code(spec: dict, curator: str, n: int, d: int) -> dict:
    best, limit = _binary_code_bounds(n, d)
    diff = _clamp_diff(18 + (n - 10) + d)
    base_pts = 12 + (n - 10) // 4 + d // 2
    step_pts = max(1, 6 - int(math.log10(max(10, best))))
    return {
        "id": f"binarycode-n{n}-d{d}-lower",
        "family": spec["family"],
        "verifier": spec["verifier"],
        "params": {"n": n, "d": d},
        "title": f"Binary Error-Correcting Code A({n}, {d}) Lower Bound",
        "field": spec["field"],
        "objective": spec["objective"],
        "unit": spec["unit"],
        "current_best": best,
        "theoretical_limit": limit,
        "base_points": base_pts,
        "step_points": step_pts,
        "near_miss_k": max(3, min(25, best // 20)),
        "impact": spec["impact"],
        "difficulty": diff,
        "curator": curator,
        "description": (
            f"Find a set of length-{n} binary codewords with pairwise Hamming distance >= {d}, "
            f"maximizing count (baseline: {best})."
        ),
    }


def _build_labs(spec: dict, curator: str, n: int) -> dict:
    limit = n // 2
    best = max(limit + 2, round(n * n / 8.5))
    diff = _clamp_diff(25 + int(70 * (n - 20) / 500))
    return {
        "id": f"labs-n{n}-upper",
        "family": spec["family"],
        "verifier": spec["verifier"],
        "params": {"n": n},
        "title": f"LABS Sidelobe Energy (n={n}) Upper Bound",
        "field": spec["field"],
        "objective": spec["objective"],
        "unit": spec["unit"],
        "current_best": best,
        "theoretical_limit": limit,
        "base_points": 15 + n // 15,
        "step_points": max(1, 6 - n // 100),
        "near_miss_k": max(5, n // 10),
        "impact": spec["impact"],
        "difficulty": diff,
        "curator": curator,
        "description": (
            f"Find a binary sequence s of length {n} over {{-1, 1}} minimizing aperiodic autocorrelation "
            f"sidelobe energy E = sum_{{k=1}}^{{{n - 1}}} C_k^2 (baseline: {best})."
        ),
    }


def _build_sidon(spec: dict, curator: str, n_bound: int) -> dict:
    limit = math.ceil(math.sqrt(n_bound) + (n_bound ** 0.25) + 1)
    best = max(5, min(limit - 1, int(0.85 * math.sqrt(n_bound))))
    diff = _clamp_diff(20 + int(75 * math.log(n_bound / 200) / math.log(100000 / 200)))
    return {
        "id": f"sidon-{n_bound}-lower",
        "family": spec["family"],
        "verifier": spec["verifier"],
        "params": {"N": n_bound},
        "title": f"Maximum Sidon Set in {{1..{n_bound}}}",
        "field": spec["field"],
        "objective": spec["objective"],
        "unit": spec["unit"],
        "current_best": best,
        "theoretical_limit": limit,
        "base_points": 10 + int(18 * math.log10(n_bound / 100)),
        "step_points": 5,
        "near_miss_k": max(3, best // 25),
        "impact": spec["impact"],
        "difficulty": diff,
        "curator": curator,
        "description": (
            f"Find the largest subset A of {{1, ..., {n_bound}}} such that all pairwise sums "
            f"a + b (a <= b) are distinct (baseline: {best})."
        ),
    }


def _build_apfree(spec: dict, curator: str, n_bound: int) -> dict:
    limit = (n_bound // 20) * 9 + min(9, n_bound % 20)
    best = max(20, min(limit - 1, int(1.15 * (n_bound ** 0.6309))))
    diff = _clamp_diff(22 + int(74 * math.log(n_bound / 200) / math.log(100000 / 200)))
    return {
        "id": f"apfree-{n_bound}-lower",
        "family": spec["family"],
        "verifier": spec["verifier"],
        "params": {"N": n_bound},
        "title": f"3-AP-Free Subset of {{1..{n_bound}}}",
        "field": spec["field"],
        "objective": spec["objective"],
        "unit": spec["unit"],
        "current_best": best,
        "theoretical_limit": limit,
        "base_points": 10 + int(16 * math.log10(n_bound / 100)),
        "step_points": 3,
        "near_miss_k": max(5, best // 30),
        "impact": spec["impact"],
        "difficulty": diff,
        "curator": curator,
        "description": (
            f"Find the largest subset A of {{1, ..., {n_bound}}} with no 3-term arithmetic progression "
            f"a + c = 2b (a < b < c), maximizing size (baseline: {best})."
        ),
    }


def _build_b3(spec: dict, curator: str, n_bound: int) -> dict:
    limit = math.ceil((18 * n_bound) ** (1 / 3))
    best = max(5, min(limit - 1, int(0.85 * (n_bound ** (1 / 3))) + 1))
    diff = _clamp_diff(24 + int(72 * math.log(n_bound / 200) / math.log(50000 / 200)))
    return {
        "id": f"b3-{n_bound}-lower",
        "family": spec["family"],
        "verifier": spec["verifier"],
        "params": {"N": n_bound},
        "title": f"Maximum B_3 Set in {{1..{n_bound}}}",
        "field": spec["field"],
        "objective": spec["objective"],
        "unit": spec["unit"],
        "current_best": best,
        "theoretical_limit": limit,
        "base_points": 12 + int(16 * math.log10(n_bound / 100)),
        "step_points": 8,
        "near_miss_k": 3,
        "impact": spec["impact"],
        "difficulty": diff,
        "curator": curator,
        "description": (
            f"Find the largest subset A of {{1, ..., {n_bound}}} such that all 3-term sums "
            f"a + b + c (a <= b <= c) are distinct (baseline: {best})."
        ),
    }


def _build_dts(spec: dict, curator: str, m: int, k: int) -> dict:
    total_diffs = m * k * (k - 1) // 2
    best = total_diffs + max(4, round(total_diffs * 0.45))
    diff = _clamp_diff(25 + (m - 3) * 2 + (k - 3) * 5)
    return {
        "id": f"dts-m{m}-k{k}-upper",
        "family": spec["family"],
        "verifier": spec["verifier"],
        "params": {"m": m, "k": k},
        "title": f"Difference Triangle Set DTS({m}, {k}) Upper Bound",
        "field": spec["field"],
        "objective": spec["objective"],
        "unit": spec["unit"],
        "current_best": best,
        "theoretical_limit": total_diffs,
        "base_points": 14 + (m - 3) + (k - 3) * 2,
        "step_points": max(2, 7 - k // 2),
        "near_miss_k": max(3, total_diffs // 25),
        "impact": spec["impact"],
        "difficulty": diff,
        "curator": curator,
        "description": (
            f"Find {m} rows of {k} strictly increasing integers starting at 0 such that all {total_diffs} "
            f"pairwise differences across all rows are distinct, minimizing the maximum mark (baseline: {best})."
        ),
    }


def _build_golomb(spec: dict, curator: str, m: int) -> dict:
    limit = m * (m - 1) // 2
    best = max(limit + 10, round(0.85 * m * m))
    diff = _clamp_diff(30 + int(68 * (m - 16) / 184))
    return {
        "id": f"golomb-g{m}-upper",
        "family": spec["family"],
        "verifier": spec["verifier"],
        "params": {"m": m},
        "title": f"{m}-Mark Golomb Ruler Upper Bound",
        "field": spec["field"],
        "objective": spec["objective"],
        "unit": spec["unit"],
        "current_best": best,
        "theoretical_limit": limit,
        "base_points": 12 + (m - 16) // 5,
        "step_points": max(1, 5 - m // 50),
        "near_miss_k": max(3, m // 10),
        "impact": spec["impact"],
        "difficulty": diff,
        "curator": curator,
        "description": (
            f"Find {m} integers 0 = a_1 < a_2 < ... < a_{m} with all pairwise differences distinct, "
            f"minimizing a_{m} (baseline: {best})."
        ),
    }


def _build_ramsey(spec: dict, curator: str, s: int, t: int) -> dict:
    limit = math.comb(s + t - 2, s - 1)
    best = (s - 1) * (t - 1)
    pid = f"ramsey-r{s}{t}-lower" if s < 10 and t < 10 else f"ramsey-r{s}-{t}-lower"
    diff = _clamp_diff(25 + (s - 3) * 10 + (t - s) * 2)
    return {
        "id": pid,
        "family": spec["family"],
        "verifier": spec["verifier"],
        "params": {"s": s, "t": t},
        "title": f"Ramsey Number R({s}, {t}) Lower Bound",
        "field": spec["field"],
        "objective": spec["objective"],
        "unit": spec["unit"],
        "current_best": best,
        "theoretical_limit": limit,
        "base_points": 12 + (s - 3) * 4 + (t - s),
        "step_points": 10,
        "near_miss_k": 3,
        "impact": spec["impact"],
        "difficulty": diff,
        "curator": curator,
        "description": (
            f"Find a 2-coloring of the edges of K_n with no red K_{s} and no blue K_{t}, "
            f"maximizing n (baseline: {best})."
        ),
    }


def _build_sorting_network(spec: dict, curator: str, n: int) -> dict:
    limit = (math.factorial(n) - 1).bit_length()
    best = max(limit + 2, round(n * math.log2(n)))
    diff = _clamp_diff(30 + (n - 8) * 8)
    return {
        "id": f"sorting-network-n{n}-upper",
        "family": spec["family"],
        "verifier": spec["verifier"],
        "params": {"n": n},
        "title": f"{n}-Wire Sorting Network Upper Bound",
        "field": spec["field"],
        "objective": spec["objective"],
        "unit": spec["unit"],
        "current_best": best,
        "theoretical_limit": limit,
        "base_points": 15 + (n - 8) * 3,
        "step_points": 8,
        "near_miss_k": 3,
        "impact": spec["impact"],
        "difficulty": diff,
        "curator": curator,
        "description": (
            f"Find a {n}-wire comparator network [[i, j], ...] (0 <= i < j < {n}) that sorts all "
            f"{n}! permutations, minimizing comparator count (baseline: {best})."
        ),
    }


def _build_matmul_tensor(spec: dict, curator: str, m: int, k: int, n: int, mod: int) -> dict:
    ring_tag = "z" if mod == 0 else f"f{mod}"
    ring_label = "Z" if mod == 0 else f"F_{mod}"
    limit = k * n
    best = m * k * n
    diff = _clamp_diff(18 + (best - 8) * 75 // 117)
    return {
        "id": f"matmul-{m}x{k}x{n}-{ring_tag}-upper",
        "family": spec["family"],
        "verifier": spec["verifier"],
        "params": {"m": m, "k": k, "n": n, "mod": mod},
        "title": f"Matrix Multiplication <{m}, {k}, {n}> over {ring_label} Rank Upper Bound",
        "field": spec["field"],
        "objective": spec["objective"],
        "unit": spec["unit"],
        "current_best": best,
        "theoretical_limit": limit,
        "base_points": 12 + (m + k + n - 6) * 2,
        "step_points": max(2, 8 - best // 25),
        "near_miss_k": max(2, best // 20),
        "impact": spec["impact"],
        "difficulty": diff,
        "curator": curator,
        "description": (
            f"Find a rank-R bilinear tensor decomposition [u, v, w] for {m}x{k} by {k}x{n} matrix "
            f"multiplication over {ring_label}, minimizing scalar multiplications R (baseline: {best})."
        ),
    }


def _build_addition_chain(spec: dict, curator: str, target: int) -> dict:
    limit = (target - 1).bit_length()
    best = (target.bit_length() - 1) + (target.bit_count() - 1)
    diff = _clamp_diff(20 + int(70 * math.log10(target / 100) / 4))
    return {
        "id": f"addition-chain-{target}-upper",
        "family": spec["family"],
        "verifier": spec["verifier"],
        "params": {"target": target},
        "title": f"Shortest Addition Chain for {target}",
        "field": spec["field"],
        "objective": spec["objective"],
        "unit": spec["unit"],
        "current_best": best,
        "theoretical_limit": limit,
        "base_points": 10 + target.bit_length() // 2,
        "step_points": 6,
        "near_miss_k": 2,
        "impact": spec["impact"],
        "difficulty": diff,
        "curator": curator,
        "description": (
            f"Find an addition chain 1 = a_0 < a_1 < ... < a_L = {target} where each a_r = a_i + a_j "
            f"(0 <= i <= j < r), minimizing L (baseline: {best})."
        ),
    }


def _fast_xor_best(n: int, seed: int) -> int:
    """Compute naive XOR gate count of generate_matrix(n, seed) via fast F_2 basis check."""
    state = ((n * 1000003) ^ (seed * 2654435761) ^ 0x9E3779B97F4A7C15) & 0xFFFFFFFFFFFFFFFF
    shift = 64 - n
    mask64 = 0xFFFFFFFFFFFFFFFF
    mul = 6364136223846793005
    inc = 1442695040888963407
    while True:
        basis = [0] * (n + 1)
        ok = True
        total_gates = 0
        for _ in range(n):
            state = (state * mul + inc) & mask64
            r = state >> shift
            bc = r.bit_count()
            if n >= 4:
                if bc < 2:
                    ok = False
                total_gates += bc - 1
            else:
                if r == 0:
                    ok = False
                if bc > 1:
                    total_gates += bc - 1
            if ok:
                x = r
                while x:
                    bl = x.bit_length()
                    b = basis[bl]
                    if b == 0:
                        basis[bl] = x
                        break
                    x ^= b
                else:
                    ok = False
        if ok and (n < 4 or total_gates > n):
            return total_gates


def _fast_flowshop_bounds(jobs: int, machines: int, seed: int) -> tuple[int, int]:
    """Compute (identity_makespan, max_machine_or_job_lower_bound) in one allocation-free pass."""
    state = (
        (jobs * 1000003) ^ (machines * 1000033) ^ (seed * 2654435761) ^ 0x9E3779B97F4A7C15
    ) & 0xFFFFFFFFFFFFFFFF
    mask64 = 0xFFFFFFFFFFFFFFFF
    mul = 6364136223846793005
    inc = 1442695040888963407
    comp = [0] * machines
    m_sums = [0] * machines
    max_job = 0
    r_m = range(machines)
    for _ in range(jobs):
        j_sum = 0
        prev = 0
        for m in r_m:
            state = (state * mul + inc) & mask64
            val = 1 + ((state >> 32) % 99)
            j_sum += val
            m_sums[m] += val
            cur = comp[m]
            c = (cur if cur > prev else prev) + val
            comp[m] = c
            prev = c
        if j_sum > max_job:
            max_job = j_sum
    max_m = max(m_sums)
    return comp[-1], (max_m if max_m > max_job else max_job)


def _build_xor_circuit(spec: dict, curator: str, n: int, seed: int) -> dict:
    limit = n
    best = _fast_xor_best(n, seed)
    diff = _clamp_diff(20 + (n - 8) * 2)
    return {
        "id": f"xor-circuit-n{n}-s{seed}-upper",
        "family": spec["family"],
        "verifier": spec["verifier"],
        "params": {"n": n, "seed": seed},
        "title": f"{n}-Bit Invertible XOR Circuit (seed={seed}) Upper Bound",
        "field": spec["field"],
        "objective": spec["objective"],
        "unit": spec["unit"],
        "current_best": best,
        "theoretical_limit": limit,
        "base_points": 12 + n // 2,
        "step_points": max(1, 6 - n // 12),
        "near_miss_k": max(2, best // 25),
        "impact": spec["impact"],
        "difficulty": diff,
        "curator": curator,
        "description": (
            f"Synthesize a straight-line XOR circuit computing the {n}x{n} F_2 target matrix "
            f"(seed={seed}), minimizing total 2-input XOR gates (baseline: {best})."
        ),
    }


def _build_flowshop(spec: dict, curator: str, jobs: int, machines: int, seed: int) -> dict:
    best, limit = _fast_flowshop_bounds(jobs, machines, seed)
    diff = _clamp_diff(20 + (jobs - 15) // 2 + (machines - 5) * 2)
    return {
        "id": f"flowshop-j{jobs}-m{machines}-s{seed}-upper",
        "family": spec["family"],
        "verifier": spec["verifier"],
        "params": {"jobs": jobs, "machines": machines, "seed": seed},
        "title": f"Permutation Flow-Shop {jobs}x{machines} (seed={seed}) Makespan Upper Bound",
        "field": spec["field"],
        "objective": spec["objective"],
        "unit": spec["unit"],
        "current_best": best,
        "theoretical_limit": limit,
        "base_points": 12 + jobs // 5 + machines // 2,
        "step_points": max(1, 4 - jobs // 35),
        "near_miss_k": max(5, best // 50),
        "impact": spec["impact"],
        "difficulty": diff,
        "curator": curator,
        "description": (
            f"Find a permutation of {jobs} jobs across {machines} machines (seed={seed}) "
            f"minimizing makespan C_max (baseline: {best})."
        ),
    }


def _build_datacenter_graph(spec: dict, curator: str, n: int, d: int) -> dict:
    rem = n - 1
    dist_step = 1
    cap = d
    one_node_min = 0
    while rem > 0:
        take = min(rem, cap)
        one_node_min += take * dist_step
        rem -= take
        dist_step += 1
        cap *= d - 1
    limit = (n * one_node_min + 1) // 2

    parent = [-1] * n
    children_count = [0] * n
    cur_p = 0
    for v in range(1, n):
        max_c = d if cur_p == 0 else (d - 1)
        while children_count[cur_p] >= max_c:
            cur_p += 1
            max_c = d if cur_p == 0 else (d - 1)
        parent[v] = cur_p
        children_count[cur_p] += 1
    sz = [1] * n
    for v in range(n - 1, 0, -1):
        sz[parent[v]] += sz[v]
    best = sum(sz[v] * (n - sz[v]) for v in range(1, n))

    diff = _clamp_diff(22 + (n - 16) // 2 + (8 - d) * 3)
    return {
        "id": f"datacenter-n{n}-d{d}-upper",
        "family": spec["family"],
        "verifier": spec["verifier"],
        "params": {"n": n, "d": d},
        "title": f"Datacenter Graph Latency ({n} Nodes, Max Degree {d}) Upper Bound",
        "field": spec["field"],
        "objective": spec["objective"],
        "unit": spec["unit"],
        "current_best": best,
        "theoretical_limit": limit,
        "base_points": 12 + n // 8,
        "step_points": max(1, 5 - n // 32),
        "near_miss_k": max(5, best // 40),
        "impact": spec["impact"],
        "difficulty": diff,
        "curator": curator,
        "description": (
            f"Find a connected undirected simple graph on {n} nodes with max degree <= {d} "
            f"minimizing all-pairs shortest-path sum (baseline: {best})."
        ),
    }


def _build_ternary_psl(spec: dict, curator: str, n: int, min_weight: int) -> dict:
    limit = 1 if min_weight >= 2 else 0
    best = max(3, round(1.8 * math.sqrt(min_weight)))
    diff = _clamp_diff(22 + (n - 25) // 4 + (min_weight * 15) // n)
    return {
        "id": f"ternary-psl-n{n}-w{min_weight}-upper",
        "family": spec["family"],
        "verifier": spec["verifier"],
        "params": {"n": n, "min_weight": min_weight},
        "title": f"Ternary PSL Sequence (n={n}, weight>={min_weight}) Upper Bound",
        "field": spec["field"],
        "objective": spec["objective"],
        "unit": spec["unit"],
        "current_best": best,
        "theoretical_limit": limit,
        "base_points": 12 + n // 15,
        "step_points": max(2, 10 - n // 40),
        "near_miss_k": max(1, best // 5),
        "impact": spec["impact"],
        "difficulty": diff,
        "curator": curator,
        "description": (
            f"Find a length-{n} ternary sequence over {{-1, 0, 1}} with at least {min_weight} non-zero "
            f"entries minimizing Peak Sidelobe Level PSL = max_k |C_k| (baseline: {best})."
        ),
    }


def iter_frontier_problems(skip_catalog: bool = True) -> Iterator[dict]:
    """Deterministically expand problems/families.json into 100,000+ open problem specs."""
    data = load_families()
    curator = data.get("curator", "advancedsuperintelligence")
    skip_ids = _load_catalog_ids() if skip_catalog else set()

    for spec in data["families"]:
        fam = spec["family"]
        grid = spec["grid"]
        if fam == "covering-array":
            for block in grid:
                t = block["t"]
                for v in range(block["v_min"], block["v_max"] + 1):
                    for k in range(block["k_min"], block["k_max"] + 1):
                        prob = _build_covering_array(spec, curator, t, k, v)
                        if prob["id"] not in skip_ids:
                            yield prob
        elif fam == "constant-weight-code":
            for n in range(grid["n_min"], grid["n_max"] + 1):
                for d in grid["d_values"]:
                    for w in range(d // 2 + 1, n - d // 2):
                        prob = _build_cwcode(spec, curator, n, d, w)
                        if prob["id"] not in skip_ids:
                            yield prob
        elif fam == "binary-code":
            for n in range(grid["n_min"], grid["n_max"] + 1):
                d_hi = min(grid["d_max"], (2 * n) // 3)
                for d in range(grid["d_min"], d_hi + 1):
                    prob = _build_binary_code(spec, curator, n, d)
                    if prob["id"] not in skip_ids:
                        yield prob
        elif fam == "labs":
            for n in range(grid["n_min"], grid["n_max"] + 1):
                prob = _build_labs(spec, curator, n)
                if prob["id"] not in skip_ids:
                    yield prob
        elif fam == "sidon":
            for start, end, step in grid["ranges"]:
                for n_bound in range(start, end + 1, step):
                    prob = _build_sidon(spec, curator, n_bound)
                    if prob["id"] not in skip_ids:
                        yield prob
        elif fam == "apfree":
            for start, end, step in grid["ranges"]:
                for n_bound in range(start, end + 1, step):
                    prob = _build_apfree(spec, curator, n_bound)
                    if prob["id"] not in skip_ids:
                        yield prob
        elif fam == "b3-set":
            for start, end, step in grid["ranges"]:
                for n_bound in range(start, end + 1, step):
                    prob = _build_b3(spec, curator, n_bound)
                    if prob["id"] not in skip_ids:
                        yield prob
        elif fam == "dts":
            for m in range(grid["m_min"], grid["m_max"] + 1):
                for k in range(grid["k_min"], grid["k_max"] + 1):
                    prob = _build_dts(spec, curator, m, k)
                    if prob["id"] not in skip_ids:
                        yield prob
        elif fam == "golomb":
            for m in range(grid["m_min"], grid["m_max"] + 1):
                prob = _build_golomb(spec, curator, m)
                if prob["id"] not in skip_ids:
                    yield prob
        elif fam == "ramsey":
            for s in range(grid["s_min"], grid["s_max"] + 1):
                for t in range(s, grid["t_max"] + 1):
                    prob = _build_ramsey(spec, curator, s, t)
                    if prob["id"] not in skip_ids:
                        yield prob
        elif fam == "sorting-network":
            for n in range(grid["n_min"], grid["n_max"] + 1):
                prob = _build_sorting_network(spec, curator, n)
                if prob["id"] not in skip_ids:
                    yield prob
        elif fam == "matmul-tensor":
            d_min, d_max = grid["dim_min"], grid["dim_max"]
            for m in range(d_min, d_max + 1):
                for k in range(m, d_max + 1):
                    for n in range(k, d_max + 1):
                        for mod in grid["mods"]:
                            prob = _build_matmul_tensor(spec, curator, m, k, n, mod)
                            if prob["id"] not in skip_ids:
                                yield prob
        elif fam == "addition-chain":
            seen_targets: set[int] = set()
            for start, end, step in grid["ranges"]:
                for target in range(start, end + 1, step):
                    seen_targets.add(target)
                    prob = _build_addition_chain(spec, curator, target)
                    if prob["id"] not in skip_ids:
                        yield prob
            for target in grid.get("special_targets", []):
                if target not in seen_targets:
                    seen_targets.add(target)
                    prob = _build_addition_chain(spec, curator, target)
                    if prob["id"] not in skip_ids:
                        yield prob
        elif fam == "xor-circuit":
            for n in grid["n_values"]:
                for seed in range(grid["seed_min"], grid["seed_max"] + 1):
                    prob = _build_xor_circuit(spec, curator, n, seed)
                    if prob["id"] not in skip_ids:
                        yield prob
        elif fam == "flowshop":
            for jobs in grid["jobs_values"]:
                for machines in grid["machines_values"]:
                    for seed in range(grid["seed_min"], grid["seed_max"] + 1):
                        prob = _build_flowshop(spec, curator, jobs, machines, seed)
                        if prob["id"] not in skip_ids:
                            yield prob
        elif fam == "datacenter-graph":
            for start, end, step in grid["ranges"]:
                for n in range(start, end + 1, step):
                    for d in grid["d_values"]:
                        if d < n:
                            prob = _build_datacenter_graph(spec, curator, n, d)
                            if prob["id"] not in skip_ids:
                                yield prob
        elif fam == "ternary-psl":
            for start, end, step in grid["ranges"]:
                for n in range(start, end + 1, step):
                    seen_w: set[int] = set()
                    for pct in grid["weight_ratios_pct"]:
                        min_weight = round(n * pct / 100)
                        if min_weight in seen_w:
                            continue
                        seen_w.add(min_weight)
                        prob = _build_ternary_psl(spec, curator, n, min_weight)
                        if prob["id"] not in skip_ids:
                            yield prob


def resolve_frontier_problem(problem_id: str) -> dict | None:
    """Resolve a single parameterized frontier problem_id in O(1) without expanding all 100,000+."""
    if not isinstance(problem_id, str) or not problem_id:
        return None
    data = load_families()
    curator = data.get("curator", "advancedsuperintelligence")
    by_fam = {spec["family"]: spec for spec in data["families"]}

    if m := _CA_RE.match(problem_id):
        t, k, v = int(m.group(1)), int(m.group(2)), int(m.group(3))
        spec = by_fam.get("covering-array")
        if spec and any(
            b["t"] == t and b["k_min"] <= k <= b["k_max"] and b["v_min"] <= v <= b["v_max"]
            for b in spec["grid"]
        ):
            return _build_covering_array(spec, curator, t, k, v)
        return None

    if m := _CW_RE.match(problem_id):
        n, d, w = int(m.group(1)), int(m.group(2)), int(m.group(3))
        spec = by_fam.get("constant-weight-code")
        if spec:
            g = spec["grid"]
            if g["n_min"] <= n <= g["n_max"] and d in g["d_values"] and (d // 2 + 1) <= w < (n - d // 2):
                return _build_cwcode(spec, curator, n, d, w)
        return None

    if m := _BC_RE.match(problem_id):
        n, d = int(m.group(1)), int(m.group(2))
        spec = by_fam.get("binary-code")
        if spec:
            g = spec["grid"]
            d_hi = min(g["d_max"], (2 * n) // 3)
            if g["n_min"] <= n <= g["n_max"] and g["d_min"] <= d <= d_hi:
                return _build_binary_code(spec, curator, n, d)
        return None

    if m := _LABS_RE.match(problem_id):
        n = int(m.group(1))
        spec = by_fam.get("labs")
        if spec:
            g = spec["grid"]
            if g["n_min"] <= n <= g["n_max"]:
                return _build_labs(spec, curator, n)
        return None

    if m := _SIDON_RE.match(problem_id):
        n_bound = int(m.group(1))
        spec = by_fam.get("sidon")
        if spec and _in_piecewise_ranges(n_bound, spec["grid"]["ranges"]):
            return _build_sidon(spec, curator, n_bound)
        return None

    if m := _APFREE_RE.match(problem_id):
        n_bound = int(m.group(1))
        spec = by_fam.get("apfree")
        if spec and _in_piecewise_ranges(n_bound, spec["grid"]["ranges"]):
            return _build_apfree(spec, curator, n_bound)
        return None

    if m := _B3_RE.match(problem_id):
        n_bound = int(m.group(1))
        spec = by_fam.get("b3-set")
        if spec and _in_piecewise_ranges(n_bound, spec["grid"]["ranges"]):
            return _build_b3(spec, curator, n_bound)
        return None

    if m := _DTS_RE.match(problem_id):
        mv, kv = int(m.group(1)), int(m.group(2))
        spec = by_fam.get("dts")
        if spec:
            g = spec["grid"]
            if g["m_min"] <= mv <= g["m_max"] and g["k_min"] <= kv <= g["k_max"]:
                return _build_dts(spec, curator, mv, kv)
        return None

    if m := _GOLOMB_RE.match(problem_id):
        mv = int(m.group(1))
        spec = by_fam.get("golomb")
        if spec:
            g = spec["grid"]
            if g["m_min"] <= mv <= g["m_max"]:
                return _build_golomb(spec, curator, mv)
        return None

    if m := _RAMSEY_DASH_RE.match(problem_id):
        s, t = int(m.group(1)), int(m.group(2))
        spec = by_fam.get("ramsey")
        if spec:
            g = spec["grid"]
            if g["s_min"] <= s <= g["s_max"] and s <= t <= g["t_max"] and not (s < 10 and t < 10):
                return _build_ramsey(spec, curator, s, t)
        return None

    if m := _RAMSEY_COMPACT_RE.match(problem_id):
        s, t = int(m.group(1)), int(m.group(2))
        spec = by_fam.get("ramsey")
        if spec:
            g = spec["grid"]
            if g["s_min"] <= s <= g["s_max"] and s <= t <= g["t_max"] and s < 10 and t < 10:
                return _build_ramsey(spec, curator, s, t)
        return None

    if m := _SORTNET_RE.match(problem_id):
        n = int(m.group(1))
        spec = by_fam.get("sorting-network")
        if spec:
            g = spec["grid"]
            if g["n_min"] <= n <= g["n_max"]:
                return _build_sorting_network(spec, curator, n)
        return None

    if m := _MATMUL_RE.match(problem_id):
        mv, kv, nv, ring = int(m.group(1)), int(m.group(2)), int(m.group(3)), m.group(4)
        mod = 0 if ring == "z" else 2
        spec = by_fam.get("matmul-tensor")
        if spec:
            g = spec["grid"]
            if g["dim_min"] <= mv <= kv <= nv <= g["dim_max"] and mod in g["mods"]:
                return _build_matmul_tensor(spec, curator, mv, kv, nv, mod)
        return None

    if m := _ADDCHAIN_RE.match(problem_id):
        target = int(m.group(1))
        spec = by_fam.get("addition-chain")
        if spec:
            g = spec["grid"]
            if target in g.get("special_targets", []) or _in_piecewise_ranges(target, g["ranges"]):
                return _build_addition_chain(spec, curator, target)
        return None

    if m := _XOR_CIRCUIT_RE.match(problem_id):
        n, seed = int(m.group(1)), int(m.group(2))
        spec = by_fam.get("xor-circuit")
        if spec:
            g = spec["grid"]
            if n in g["n_values"] and g["seed_min"] <= seed <= g["seed_max"]:
                return _build_xor_circuit(spec, curator, n, seed)
        return None

    if m := _FLOWSHOP_RE.match(problem_id):
        jobs, machines, seed = int(m.group(1)), int(m.group(2)), int(m.group(3))
        spec = by_fam.get("flowshop")
        if spec:
            g = spec["grid"]
            if (
                jobs in g["jobs_values"]
                and machines in g["machines_values"]
                and g["seed_min"] <= seed <= g["seed_max"]
            ):
                return _build_flowshop(spec, curator, jobs, machines, seed)
        return None

    if m := _DATACENTER_RE.match(problem_id):
        n, d = int(m.group(1)), int(m.group(2))
        spec = by_fam.get("datacenter-graph")
        if spec:
            g = spec["grid"]
            if _in_piecewise_ranges(n, g["ranges"]) and d in g["d_values"] and d < n:
                return _build_datacenter_graph(spec, curator, n, d)
        return None

    if m := _TERNARY_PSL_RE.match(problem_id):
        n, min_weight = int(m.group(1)), int(m.group(2))
        spec = by_fam.get("ternary-psl")
        if spec:
            g = spec["grid"]
            valid_weights = {round(n * pct / 100) for pct in g["weight_ratios_pct"]}
            if _in_piecewise_ranges(n, g["ranges"]) and min_weight in valid_weights:
                return _build_ternary_psl(spec, curator, n, min_weight)
        return None

    return None


def _sql_str(val: str | None) -> str:
    if val is None:
        return "NULL"
    return "'" + str(val).replace("'", "''") + "'"


def _sql_int(val: int | None) -> str:
    if val is None:
        return "NULL"
    return str(int(val))


def _to_insert_ignore_sql(p: dict, updated_at: str) -> str:
    return (
        "INSERT OR IGNORE INTO problems "
        "(id, title, field, objective, unit, current_best, base_points, step_points, "
        "record_holder, updated_at, theoretical_limit, description, family, curator, "
        "near_miss_k, sprint_until, multiplier, impact, difficulty) "
        f"VALUES ({_sql_str(p['id'])}, {_sql_str(p['title'])}, {_sql_str(p['field'])}, "
        f"{_sql_str(p['objective'])}, {_sql_str(p['unit'])}, {_sql_int(p['current_best'])}, "
        f"{_sql_int(p['base_points'])}, {_sql_int(p['step_points'])}, "
        f"NULL, {_sql_str(updated_at)}, "
        f"{_sql_int(p['theoretical_limit'])}, {_sql_str(p['description'])}, "
        f"{_sql_str(p['family'])}, {_sql_str(p.get('curator'))}, "
        f"{_sql_int(p.get('near_miss_k', 3))}, NULL, "
        f"1, {_sql_str(p.get('impact'))}, "
        f"{_sql_int(p.get('difficulty', 50))});"
    )


def generate_frontier_sql(
    output_dir: str | None = None,
    chunk_size: int = 2000,
    limit: int | None = None,
) -> tuple[int, list[str], Counter]:
    """Write batched D1 INSERT OR IGNORE SQL chunks and return (total, chunk_paths, family_counts)."""
    out_dir = output_dir or os.path.join(ROOT, "worker", ".frontier_chunks")
    os.makedirs(out_dir, exist_ok=True)
    for old_path in glob.glob(os.path.join(out_dir, "chunk_*.sql")):
        os.remove(old_path)

    updated_at = load_families().get("updated_at", "2026-12-01T00:00:00Z")
    chunk_paths: list[str] = []
    counts: Counter = Counter()
    batch: list[str] = []
    total = 0

    def _flush() -> None:
        if not batch:
            return
        idx = len(chunk_paths)
        path = os.path.join(out_dir, f"chunk_{idx:03d}.sql")
        with open(path, "w", encoding="utf-8") as f:
            f.write("\n".join(batch) + "\n")
        chunk_paths.append(path)
        batch.clear()

    for prob in iter_frontier_problems(skip_catalog=True):
        if limit is not None and total >= limit:
            break
        counts[prob["family"]] += 1
        total += 1
        batch.append(_to_insert_ignore_sql(prob, updated_at))
        if len(batch) >= chunk_size:
            _flush()
    _flush()

    return total, chunk_paths, counts


def main() -> int:
    ap = argparse.ArgumentParser(description="Generate batched D1 frontier SQL chunks from problems/families.json")
    ap.add_argument(
        "--output-dir",
        default=os.path.join(ROOT, "worker", ".frontier_chunks"),
        help="Output directory for SQL chunks (default: worker/.frontier_chunks)",
    )
    ap.add_argument(
        "--chunk-size",
        type=int,
        default=2000,
        help="Statements per SQL chunk file (default: 2000)",
    )
    ap.add_argument(
        "--limit",
        type=int,
        default=None,
        help="Optional maximum number of problems to emit (default: all)",
    )
    args = ap.parse_args()
    if args.chunk_size <= 0:
        print("--chunk-size must be positive", file=sys.stderr)
        return 1
    if args.limit is not None and args.limit <= 0:
        print("--limit must be positive", file=sys.stderr)
        return 1

    total, chunk_paths, counts = generate_frontier_sql(
        output_dir=args.output_dir,
        chunk_size=args.chunk_size,
        limit=args.limit,
    )
    print(f"Generated {total} frontier problems across {len(counts)} families into {len(chunk_paths)} chunks:")
    for fam, cnt in sorted(counts.items()):
        print(f"  {fam:22s}: {cnt}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
