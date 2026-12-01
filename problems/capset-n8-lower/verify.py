"""Deterministic verifier for capset-n8-lower: cap set in F_3^8 (no 3 distinct collinear points)."""


def _is_int(x: object) -> bool:
    return isinstance(x, int) and not isinstance(x, bool)


def _build_third_table(dims: int) -> list[list[int]]:
    size = 3 ** dims
    coords = []
    for code in range(size):
        v = code
        c = []
        for _ in range(dims):
            c.append(v % 3)
            v //= 3
        coords.append(c)
    pows = [3 ** k for k in range(dims)]
    table = [[0] * size for _ in range(size)]
    for i in range(size):
        ci = coords[i]
        row = table[i]
        for j in range(size):
            cj = coords[j]
            z = 0
            for k in range(dims):
                z += ((-ci[k] - cj[k]) % 3) * pows[k]
            row[j] = z
    return table


_LO_DIMS = 4
_HI_DIMS = 4
_LO_BASE = 3 ** _LO_DIMS
_LO_TABLE = _build_third_table(_LO_DIMS)
_HI_TABLE = _build_third_table(_HI_DIMS) if _HI_DIMS > 0 else [[0]]


def verify(witness: dict) -> tuple[bool, int, str]:
    if not isinstance(witness, dict):
        return False, 0, "witness must be a JSON object"
    points = witness.get("points")
    if not isinstance(points, list) or len(points) == 0:
        return False, 0, "points must be a non-empty list"
    if len(points) > 6561:
        return False, 0, "points length cannot exceed 6561"

    seen_arr = bytearray(6561)
    lo_codes: list[int] = []
    hi_codes: list[int] = []
    raw_pts: list[tuple[int, ...]] = []
    code_to_pt: dict[int, tuple[int, ...]] = {}

    for idx, p in enumerate(points):
        if not isinstance(p, list) or len(p) != 8:
            return False, 0, f"point[{idx}] must be a length-8 list"
        lo = 0
        lo_pow = 1
        hi = 0
        hi_pow = 1
        for k, c in enumerate(p):
            if not _is_int(c) or c not in (0, 1, 2):
                return False, 0, f"point[{idx}] coordinates must be in {{0, 1, 2}}"
            if k < _LO_DIMS:
                lo += c * lo_pow
                lo_pow *= 3
            else:
                hi += c * hi_pow
                hi_pow *= 3
        code = hi * _LO_BASE + lo
        if seen_arr[code]:
            return False, 0, f"duplicate point {tuple(p)}"
        seen_arr[code] = 1
        t = tuple(p)
        lo_codes.append(lo)
        hi_codes.append(hi)
        raw_pts.append(t)
        code_to_pt[code] = t

    n = len(raw_pts)
    lo_tbl = _LO_TABLE
    hi_tbl = _HI_TABLE
    lo_base = _LO_BASE
    for i in range(n):
        li = lo_codes[i]
        hi_i = hi_codes[i]
        l_row = lo_tbl[li]
        h_row = hi_tbl[hi_i]
        for j in range(i + 1, n):
            z_code = h_row[hi_codes[j]] * lo_base + l_row[lo_codes[j]]
            if seen_arr[z_code]:
                return False, 0, f"3-term AP found: {raw_pts[i]}, {raw_pts[j]}, {code_to_pt[z_code]}"

    return True, n, f"valid cap set of size {n} in F_3^8"
