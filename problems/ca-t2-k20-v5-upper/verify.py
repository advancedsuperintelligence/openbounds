"""Deterministic verifier for ca-t2-k20-v5-upper: Covering Array CA(N; 2, 20, 5)."""


def _is_int(x: object) -> bool:
    return isinstance(x, int) and not isinstance(x, bool)


def verify(witness: dict) -> tuple[bool, int, str]:
    if not isinstance(witness, dict):
        return False, 0, "witness must be a JSON object"
    rows = witness.get("rows")
    if not isinstance(rows, list) or len(rows) == 0:
        return False, 0, "rows must be a non-empty list of length-20 rows"
    n = len(rows)
    if n > 1000:
        return False, 0, "rows length cannot exceed 1000"

    col_masks = [[0] * 5 for _ in range(20)]
    for r_idx, row in enumerate(rows):
        if not isinstance(row, list) or len(row) != 20:
            return False, 0, f"rows[{r_idx}] must be a list of length 20"
        bit = 1 << r_idx
        for c_idx, val in enumerate(row):
            if not _is_int(val) or val < 0 or val >= 5:
                return False, 0, f"rows[{r_idx}][{c_idx}] must be an integer in 0..4"
            col_masks[c_idx][val] |= bit

    if n < 25:
        return False, 0, "at least 25 rows are required to cover all 25 ordered pairs"

    for c1 in range(20):
        cm1 = col_masks[c1]
        for c2 in range(c1 + 1, 20):
            cm2 = col_masks[c2]
            for a in range(5):
                ma = cm1[a]
                if not ma:
                    return False, 0, f"columns ({c1}, {c2}) missing value {a} in column {c1}"
                for b in range(5):
                    if not (ma & cm2[b]):
                        return False, 0, f"columns ({c1}, {c2}) missing pair ({a}, {b})"

    return True, n, f"valid CA({n}; 2, 20, 5)"
