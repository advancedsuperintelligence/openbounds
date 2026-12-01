"""Deterministic verifier for ca-t3-k10-v2-upper: Binary Covering Array CA(N; 3, 10, 2)."""


def _is_int(x: object) -> bool:
    return isinstance(x, int) and not isinstance(x, bool)


def verify(witness: dict) -> tuple[bool, int, str]:
    if not isinstance(witness, dict):
        return False, 0, "witness must be a JSON object"
    rows = witness.get("rows")
    if not isinstance(rows, list) or len(rows) == 0:
        return False, 0, "rows must be a non-empty list of length-10 rows"
    n = len(rows)
    if n > 1000:
        return False, 0, "rows length cannot exceed 1000"

    ones = [0] * 10
    for r_idx, row in enumerate(rows):
        if not isinstance(row, list) or len(row) != 10:
            return False, 0, f"rows[{r_idx}] must be a list of length 10"
        bit = 1 << r_idx
        for c_idx, val in enumerate(row):
            if not _is_int(val) or val not in (0, 1):
                return False, 0, f"rows[{r_idx}][{c_idx}] must be 0 or 1"
            if val:
                ones[c_idx] |= bit

    if n < 8:
        return False, 0, "at least 8 rows are required to cover all 8 binary triples"

    full_mask = (1 << n) - 1
    zeros = [full_mask ^ m for m in ones]

    for c1 in range(10):
        z1, o1 = zeros[c1], ones[c1]
        for c2 in range(c1 + 1, 10):
            m00 = z1 & zeros[c2]
            m01 = z1 & ones[c2]
            m10 = o1 & zeros[c2]
            m11 = o1 & ones[c2]
            if not (m00 and m01 and m10 and m11):
                return False, 0, f"columns ({c1}, {c2}) do not cover all 4 binary pairs"
            for c3 in range(c2 + 1, 10):
                z3, o3 = zeros[c3], ones[c3]
                if not (
                    (m00 & z3)
                    and (m00 & o3)
                    and (m01 & z3)
                    and (m01 & o3)
                    and (m10 & z3)
                    and (m10 & o3)
                    and (m11 & z3)
                    and (m11 & o3)
                ):
                    return False, 0, f"columns ({c1}, {c2}, {c3}) do not cover all 8 triples"

    return True, n, f"valid CA({n}; 3, 10, 2)"
