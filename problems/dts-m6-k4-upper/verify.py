"""Deterministic verifier for dts-m6-k4-upper: Difference Triangle Set DTS(6, 4)."""


def _is_int(x: object) -> bool:
    return isinstance(x, int) and not isinstance(x, bool)


def verify(witness: dict) -> tuple[bool, int, str]:
    if not isinstance(witness, dict):
        return False, 0, "witness must be a JSON object"
    rows = witness.get("rows")
    if not isinstance(rows, list) or len(rows) != 6:
        return False, 0, "rows must be a list of exactly 6 rows"

    diffs: set[int] = set()
    max_mark = 0
    for r_idx, row in enumerate(rows):
        if not isinstance(row, list) or len(row) != 4:
            return False, 0, f"rows[{r_idx}] must be a list of exactly 4 integers"
        for c_idx, val in enumerate(row):
            if not _is_int(val) or val < 0:
                return False, 0, f"rows[{r_idx}][{c_idx}] must be a non-negative integer"
        if row[0] != 0:
            return False, 0, f"rows[{r_idx}][0] must be 0"
        for j in range(3):
            if row[j] >= row[j + 1]:
                return False, 0, f"rows[{r_idx}] must be strictly increasing at index {j}"
        if row[-1] > max_mark:
            max_mark = row[-1]
        for p in range(4):
            rp = row[p]
            for q in range(p + 1, 4):
                d = row[q] - rp
                if d in diffs:
                    return False, 0, f"duplicate difference {d}"
                diffs.add(d)

    return True, max_mark, f"valid DTS(6, 4) of max mark {max_mark}"
