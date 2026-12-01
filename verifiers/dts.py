"""Parameterized verifier for Difference Triangle Sets DTS(m, k)."""


def _is_int(x: object) -> bool:
    return isinstance(x, int) and not isinstance(x, bool)


def verify(witness: dict, params: dict) -> tuple[bool, int, str]:
    if not isinstance(params, dict):
        return False, 0, "params must be a dict"
    m = params.get("m")
    k = params.get("k")
    if not _is_int(m) or m < 1 or not _is_int(k) or k < 2:
        return False, 0, "params must specify valid integers m >= 1, k >= 2"

    if not isinstance(witness, dict):
        return False, 0, "witness must be a JSON object"
    rows = witness.get("rows")
    if not isinstance(rows, list) or len(rows) != m:
        return False, 0, f"rows must be a list of exactly {m} rows"

    diffs: set[int] = set()
    max_mark = 0
    for r_idx, row in enumerate(rows):
        if not isinstance(row, list) or len(row) != k:
            return False, 0, f"rows[{r_idx}] must be a list of exactly {k} integers"
        for c_idx, val in enumerate(row):
            if not _is_int(val) or val < 0:
                return False, 0, f"rows[{r_idx}][{c_idx}] must be a non-negative integer"
        if row[0] != 0:
            return False, 0, f"rows[{r_idx}][0] must be 0"
        for j in range(k - 1):
            if row[j] >= row[j + 1]:
                return False, 0, f"rows[{r_idx}] must be strictly increasing at index {j}"
        if row[-1] > max_mark:
            max_mark = row[-1]
        for p in range(k):
            rp = row[p]
            for q in range(p + 1, k):
                d = row[q] - rp
                if d in diffs:
                    return False, 0, f"duplicate difference {d}"
                diffs.add(d)

    return True, max_mark, f"valid DTS({m}, {k}) of max mark {max_mark}"
