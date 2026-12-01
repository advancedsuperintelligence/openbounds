"""Deterministic verifier for ca-t2-k10-v3-upper: Covering Array CA(N; 2, 10, 3)."""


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

    for r_idx, row in enumerate(rows):
        if not isinstance(row, list) or len(row) != 10:
            return False, 0, f"rows[{r_idx}] must be a list of length 10"
        for c_idx, val in enumerate(row):
            if not _is_int(val) or val < 0 or val > 2:
                return False, 0, f"rows[{r_idx}][{c_idx}] must be an integer in {{0, 1, 2}}"

    if n < 9:
        return False, 0, "at least 9 rows are required to cover all 9 ordered pairs"

    full = (1 << 9) - 1
    for c1 in range(10):
        for c2 in range(c1 + 1, 10):
            mask = 0
            for row in rows:
                mask |= 1 << (row[c1] * 3 + row[c2])
                if mask == full:
                    break
            if mask != full:
                return False, 0, f"columns ({c1}, {c2}) do not cover all 9 ordered pairs"

    return True, n, f"valid CA({n}; 2, 10, 3)"
