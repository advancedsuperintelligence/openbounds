"""Deterministic verifier for ca-t2-k15-v3-upper: Covering Array CA(N; 2, 15, 3)."""


def _is_int(x: object) -> bool:
    return isinstance(x, int) and not isinstance(x, bool)


def verify(witness: dict) -> tuple[bool, int, str]:
    if not isinstance(witness, dict):
        return False, 0, "witness must be a JSON object"
    rows = witness.get("rows")
    if not isinstance(rows, list) or len(rows) == 0:
        return False, 0, "rows must be a non-empty list of length-15 rows"
    n = len(rows)
    if n > 1000:
        return False, 0, "rows length cannot exceed 1000"

    col_masks = [[0] * 3 for _ in range(15)]
    for r_idx, row in enumerate(rows):
        if not isinstance(row, list) or len(row) != 15:
            return False, 0, f"rows[{r_idx}] must be a list of length 15"
        bit = 1 << r_idx
        for c_idx, val in enumerate(row):
            if not _is_int(val) or val < 0 or val >= 3:
                return False, 0, f"rows[{r_idx}][{c_idx}] must be an integer in 0..2"
            col_masks[c_idx][val] |= bit

    if n < 9:
        return False, 0, "at least 9 rows are required to cover all 9 ordered pairs"

    for c1 in range(15):
        cm1 = col_masks[c1]
        for c2 in range(c1 + 1, 15):
            cm2 = col_masks[c2]
            for a in range(3):
                ma = cm1[a]
                if not ma:
                    return False, 0, f"columns ({c1}, {c2}) missing value {a} in column {c1}"
                for b in range(3):
                    if not (ma & cm2[b]):
                        return False, 0, f"columns ({c1}, {c2}) missing pair ({a}, {b})"

    return True, n, f"valid CA({n}; 2, 15, 3)"
