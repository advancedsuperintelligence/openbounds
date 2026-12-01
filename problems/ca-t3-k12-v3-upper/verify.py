"""Deterministic verifier for ca-t3-k12-v3-upper: Ternary Covering Array CA(N; 3, 12, 3)."""


def _is_int(x: object) -> bool:
    return isinstance(x, int) and not isinstance(x, bool)


def verify(witness: dict) -> tuple[bool, int, str]:
    if not isinstance(witness, dict):
        return False, 0, "witness must be a JSON object"
    rows = witness.get("rows")
    if not isinstance(rows, list) or len(rows) == 0:
        return False, 0, "rows must be a non-empty list of length-12 rows"
    n = len(rows)
    if n > 1000:
        return False, 0, "rows length cannot exceed 1000"

    col_masks = [[0, 0, 0] for _ in range(12)]
    for r_idx, row in enumerate(rows):
        if not isinstance(row, list) or len(row) != 12:
            return False, 0, f"rows[{r_idx}] must be a list of length 12"
        bit = 1 << r_idx
        for c_idx, val in enumerate(row):
            if not _is_int(val) or val not in (0, 1, 2):
                return False, 0, f"rows[{r_idx}][{c_idx}] must be 0, 1, or 2"
            col_masks[c_idx][val] |= bit

    if n < 27:
        return False, 0, "at least 27 rows are required to cover all 27 ternary triples"

    for c1 in range(12):
        cm1 = col_masks[c1]
        for c2 in range(c1 + 1, 12):
            cm2 = col_masks[c2]
            pairs = (
                cm1[0] & cm2[0],
                cm1[0] & cm2[1],
                cm1[0] & cm2[2],
                cm1[1] & cm2[0],
                cm1[1] & cm2[1],
                cm1[1] & cm2[2],
                cm1[2] & cm2[0],
                cm1[2] & cm2[1],
                cm1[2] & cm2[2],
            )
            if not all(pairs):
                return False, 0, f"columns ({c1}, {c2}) do not cover all 9 ternary pairs"
            for c3 in range(c2 + 1, 12):
                m30, m31, m32 = col_masks[c3]
                for pm in pairs:
                    if not ((pm & m30) and (pm & m31) and (pm & m32)):
                        return False, 0, f"columns ({c1}, {c2}, {c3}) do not cover all 27 triples"

    return True, n, f"valid CA({n}; 3, 12, 3)"
