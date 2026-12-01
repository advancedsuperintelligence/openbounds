"""Parameterized verifier for Covering Arrays CA(N; t, k, v)."""

from itertools import combinations


def _is_int(x: object) -> bool:
    return isinstance(x, int) and not isinstance(x, bool)


def _check_t2(col_masks: list[list[int]], k: int, v: int) -> str | None:
    expected = v * v
    for c1 in range(k):
        cm1 = col_masks[c1]
        for c2 in range(c1 + 1, k):
            cm2 = col_masks[c2]
            for a in cm1:
                for b in cm2:
                    if not (a & b):
                        return f"columns ({c1}, {c2}) do not cover all {expected} pairs"
    return None


def _check_t3(col_masks: list[list[int]], k: int, v: int) -> str | None:
    v2 = v * v
    v3 = v2 * v
    if v == 2:
        for c1 in range(k):
            z1, o1 = col_masks[c1]
            for c2 in range(c1 + 1, k):
                z2, o2 = col_masks[c2]
                m00 = z1 & z2
                m01 = z1 & o2
                m10 = o1 & z2
                m11 = o1 & o2
                if not (m00 and m01 and m10 and m11):
                    return f"columns ({c1}, {c2}) do not cover all 4 binary pairs"
                for c3 in range(c2 + 1, k):
                    z3, o3 = col_masks[c3]
                    if not (
                        (m00 & z3) and (m00 & o3)
                        and (m01 & z3) and (m01 & o3)
                        and (m10 & z3) and (m10 & o3)
                        and (m11 & z3) and (m11 & o3)
                    ):
                        return f"columns ({c1}, {c2}, {c3}) do not cover all 8 triples"
        return None

    for c1 in range(k):
        cm1 = col_masks[c1]
        for c2 in range(c1 + 1, k):
            cm2 = col_masks[c2]
            pairs = [a & b for a in cm1 for b in cm2]
            if not all(pairs):
                return f"columns ({c1}, {c2}) do not cover all {v2} pairs"
            for c3 in range(c2 + 1, k):
                cm3 = col_masks[c3]
                if v == 3:
                    m0, m1, m2 = cm3
                    for pm in pairs:
                        if not (pm & m0 and pm & m1 and pm & m2):
                            return f"columns ({c1}, {c2}, {c3}) do not cover all {v3} triples"
                elif v == 4:
                    m0, m1, m2, m3 = cm3
                    for pm in pairs:
                        if not (pm & m0 and pm & m1 and pm & m2 and pm & m3):
                            return f"columns ({c1}, {c2}, {c3}) do not cover all {v3} triples"
                elif v == 5:
                    m0, m1, m2, m3, m4 = cm3
                    for pm in pairs:
                        if not (pm & m0 and pm & m1 and pm & m2 and pm & m3 and pm & m4):
                            return f"columns ({c1}, {c2}, {c3}) do not cover all {v3} triples"
                else:
                    for pm in pairs:
                        for c in cm3:
                            if not (pm & c):
                                return f"columns ({c1}, {c2}, {c3}) do not cover all {v3} triples"
    return None


def _check_t4(col_masks: list[list[int]], k: int, v: int) -> str | None:
    v2 = v * v
    v3 = v2 * v
    v4 = v3 * v
    for c1 in range(k):
        cm1 = col_masks[c1]
        for c2 in range(c1 + 1, k):
            cm2 = col_masks[c2]
            pairs = [a & b for a in cm1 for b in cm2]
            if not all(pairs):
                return f"columns ({c1}, {c2}) do not cover all {v2} pairs"
            for c3 in range(c2 + 1, k):
                cm3 = col_masks[c3]
                triples = [pm & c for pm in pairs for c in cm3]
                if not all(triples):
                    return f"columns ({c1}, {c2}, {c3}) do not cover all {v3} triples"
                for c4 in range(c3 + 1, k):
                    cm4 = col_masks[c4]
                    if v == 2:
                        m0, m1 = cm4
                        for tm in triples:
                            if not (tm & m0 and tm & m1):
                                return f"columns ({c1}, {c2}, {c3}, {c4}) do not cover all {v4} 4-tuples"
                    elif v == 3:
                        m0, m1, m2 = cm4
                        for tm in triples:
                            if not (tm & m0 and tm & m1 and tm & m2):
                                return f"columns ({c1}, {c2}, {c3}, {c4}) do not cover all {v4} 4-tuples"
                    else:
                        for tm in triples:
                            for d in cm4:
                                if not (tm & d):
                                    return f"columns ({c1}, {c2}, {c3}, {c4}) do not cover all {v4} 4-tuples"
    return None


def _check_general(col_masks: list[list[int]], t: int, k: int, v: int) -> str | None:
    expected = v ** t
    for cols in combinations(range(k), t):
        masks = col_masks[cols[0]]
        for col in cols[1:]:
            nxt = col_masks[col]
            masks = [a & b for a in masks for b in nxt]
            if not all(masks):
                return f"columns {cols} do not cover all {expected} {t}-tuples"
    return None


def verify(witness: dict, params: dict) -> tuple[bool, int, str]:
    if not isinstance(params, dict):
        return False, 0, "params must be a dict"
    t = params.get("t")
    k = params.get("k")
    v = params.get("v")
    if not _is_int(t) or t < 2 or not _is_int(k) or k < t or not _is_int(v) or v < 2:
        return False, 0, "params must specify valid integers t >= 2, k >= t, v >= 2"

    if not isinstance(witness, dict):
        return False, 0, "witness must be a JSON object"
    rows = witness.get("rows")
    if not isinstance(rows, list) or len(rows) == 0:
        return False, 0, f"rows must be a non-empty list of length-{k} rows"

    n = len(rows)
    if n > 5000:
        return False, 0, "rows length cannot exceed 5000"

    col_masks = [[0] * v for _ in range(k)]
    for r_idx, row in enumerate(rows):
        if not isinstance(row, list) or len(row) != k:
            return False, 0, f"rows[{r_idx}] must be a list of length {k}"
        bit = 1 << r_idx
        for c_idx, val in enumerate(row):
            if not _is_int(val) or val < 0 or val >= v:
                return False, 0, f"rows[{r_idx}][{c_idx}] must be an integer in [0, {v - 1}]"
            col_masks[c_idx][val] |= bit

    needed = v ** t
    if n < needed:
        return False, 0, f"at least {needed} rows are required to cover all {needed} {t}-tuples"

    if t == 2:
        err = _check_t2(col_masks, k, v)
    elif t == 3:
        err = _check_t3(col_masks, k, v)
    elif t == 4:
        err = _check_t4(col_masks, k, v)
    else:
        err = _check_general(col_masks, t, k, v)

    if err is not None:
        return False, 0, err
    return True, n, f"valid CA({n}; {t}, {k}, {v})"
