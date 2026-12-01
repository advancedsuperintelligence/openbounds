"""Deterministic verifier for ca-t4-k15-v2-upper: Binary Covering Array CA(N; 4, 15, 2)."""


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

    ones = [0] * 15
    for r_idx, row in enumerate(rows):
        if not isinstance(row, list) or len(row) != 15:
            return False, 0, f"rows[{r_idx}] must be a list of length 15"
        bit = 1 << r_idx
        for c_idx, val in enumerate(row):
            if not _is_int(val) or val not in (0, 1):
                return False, 0, f"rows[{r_idx}][{c_idx}] must be 0 or 1"
            if val:
                ones[c_idx] |= bit

    if n < 16:
        return False, 0, "at least 16 rows are required to cover all 16 binary 4-tuples"

    full_mask = (1 << n) - 1
    zeros = [full_mask ^ m for m in ones]

    for c1 in range(15):
        z1, o1 = zeros[c1], ones[c1]
        for c2 in range(c1 + 1, 15):
            m00 = z1 & zeros[c2]
            m01 = z1 & ones[c2]
            m10 = o1 & zeros[c2]
            m11 = o1 & ones[c2]
            if not (m00 and m01 and m10 and m11):
                return False, 0, f"columns ({c1}, {c2}) do not cover all 4 binary pairs"
            for c3 in range(c2 + 1, 15):
                z3, o3 = zeros[c3], ones[c3]
                t0 = m00 & z3
                t1 = m00 & o3
                t2 = m01 & z3
                t3 = m01 & o3
                t4 = m10 & z3
                t5 = m10 & o3
                t6 = m11 & z3
                t7 = m11 & o3
                if not (t0 and t1 and t2 and t3 and t4 and t5 and t6 and t7):
                    return False, 0, f"columns ({c1}, {c2}, {c3}) do not cover all 8 triples"
                for c4 in range(c3 + 1, 15):
                    z4, o4 = zeros[c4], ones[c4]
                    if not (
                        (t0 & z4) and (t0 & o4)
                        and (t1 & z4) and (t1 & o4)
                        and (t2 & z4) and (t2 & o4)
                        and (t3 & z4) and (t3 & o4)
                        and (t4 & z4) and (t4 & o4)
                        and (t5 & z4) and (t5 & o4)
                        and (t6 & z4) and (t6 & o4)
                        and (t7 & z4) and (t7 & o4)
                    ):
                        return False, 0, f"columns ({c1}, {c2}, {c3}, {c4}) do not cover all 16 4-tuples"

    return True, n, f"valid CA({n}; 4, 15, 2)"
