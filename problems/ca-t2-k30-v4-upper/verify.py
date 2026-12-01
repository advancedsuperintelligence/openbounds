"""Deterministic verifier for ca-t2-k30-v4-upper: Covering Array CA(N; 2, 30, 4)."""


def _is_int(x: object) -> bool:
    return isinstance(x, int) and not isinstance(x, bool)


def verify(witness: dict) -> tuple[bool, int, str]:
    if not isinstance(witness, dict):
        return False, 0, "witness must be a JSON object"
    rows = witness.get("rows")
    if not isinstance(rows, list) or len(rows) == 0:
        return False, 0, "rows must be a non-empty list of length-30 rows"
    n = len(rows)
    if n > 1000:
        return False, 0, "rows length cannot exceed 1000"

    col_masks = [[0] * 4 for _ in range(30)]
    for r_idx, row in enumerate(rows):
        if not isinstance(row, list) or len(row) != 30:
            return False, 0, f"rows[{r_idx}] must be a list of length 30"
        bit = 1 << r_idx
        for c_idx, val in enumerate(row):
            if not _is_int(val) or val < 0 or val >= 4:
                return False, 0, f"rows[{r_idx}][{c_idx}] must be an integer in 0..3"
            col_masks[c_idx][val] |= bit

    if n < 16:
        return False, 0, "at least 16 rows are required to cover all 16 ordered pairs"

    for c1 in range(30):
        cm1 = col_masks[c1]
        for c2 in range(c1 + 1, 30):
            cm2 = col_masks[c2]
            for a in range(4):
                ma = cm1[a]
                if not ma:
                    return False, 0, f"columns ({c1}, {c2}) missing value {a} in column {c1}"
                for b in range(4):
                    if not (ma & cm2[b]):
                        return False, 0, f"columns ({c1}, {c2}) missing pair ({a}, {b})"

    return True, n, f"valid CA({n}; 2, 30, 4)"
