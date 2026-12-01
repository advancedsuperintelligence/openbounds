"""Parameterized verifier for B_3 sets in {1..N}."""


def _is_int(x: object) -> bool:
    return isinstance(x, int) and not isinstance(x, bool)


def verify(witness: dict, params: dict) -> tuple[bool, int, str]:
    if not isinstance(params, dict):
        return False, 0, "params must be a dict"
    n_bound = params.get("N")
    if not _is_int(n_bound) or n_bound < 1:
        return False, 0, "params.N must be a positive integer"

    if not isinstance(witness, dict):
        return False, 0, "witness must be a JSON object"
    elements = witness.get("elements")
    if not isinstance(elements, list) or len(elements) == 0:
        return False, 0, "elements must be a non-empty list of integers"

    m = len(elements)
    if m > n_bound:
        return False, 0, f"elements length cannot exceed {n_bound}"
    # Pigeonhole bound: m*(m+1)*(m+2)//6 distinct 3-sums lie in [3, 3*N] (3*N - 2 values)
    if m * (m + 1) * (m + 2) // 6 > 3 * n_bound - 2:
        return False, 0, f"too many elements ({m}) for a B_3 set in {{1..{n_bound}}}"

    seen: set[int] = set()
    for idx, x in enumerate(elements):
        if not _is_int(x) or x < 1 or x > n_bound:
            return False, 0, f"elements[{idx}]={x!r} out of range [1, {n_bound}]"
        if x in seen:
            return False, 0, f"duplicate element {x}"
        seen.add(x)

    elems = sorted(seen)
    sums: set[int] = set()
    for i in range(m):
        a = elems[i]
        for j in range(i, m):
            ab = a + elems[j]
            for k in range(j, m):
                s = ab + elems[k]
                if s in sums:
                    return False, 0, f"duplicate 3-sum {s}"
                sums.add(s)

    return True, m, f"valid B_3 set of size {m} in {{1..{n_bound}}}"
