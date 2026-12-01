"""Deterministic verifier for b3-500-lower: largest B_3 set in {1..500}."""


def _is_int(x: object) -> bool:
    return isinstance(x, int) and not isinstance(x, bool)


def verify(witness: dict) -> tuple[bool, int, str]:
    if not isinstance(witness, dict):
        return False, 0, "witness must be a JSON object"
    elements = witness.get("elements")
    if not isinstance(elements, list) or len(elements) == 0:
        return False, 0, "elements must be a non-empty list of integers"
    if len(elements) > 500:
        return False, 0, "elements length cannot exceed 500"

    seen: set[int] = set()
    for idx, x in enumerate(elements):
        if not _is_int(x) or x < 1 or x > 500:
            return False, 0, f"elements[{idx}]={x!r} out of range [1, 500]"
        if x in seen:
            return False, 0, f"duplicate element {x}"
        seen.add(x)

    elems = sorted(seen)
    m = len(elems)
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

    return True, m, f"valid B_3 set of size {m} in {{1..500}}"
