"""Deterministic verifier for sidon-10000-lower: largest Sidon set in {1..10000}."""


def _is_int(x: object) -> bool:
    return isinstance(x, int) and not isinstance(x, bool)


def verify(witness: dict) -> tuple[bool, int, str]:
    if not isinstance(witness, dict):
        return False, 0, "witness must be a JSON object"
    elements = witness.get("elements")
    if not isinstance(elements, list) or len(elements) == 0:
        return False, 0, "elements must be a non-empty list of integers"
    if len(elements) > 10000:
        return False, 0, "elements length cannot exceed 10000"

    seen: set[int] = set()
    for idx, x in enumerate(elements):
        if not _is_int(x) or x < 1 or x > 10000:
            return False, 0, f"elements[{idx}]={x!r} out of range [1, 10000]"
        if x in seen:
            return False, 0, f"duplicate element {x}"
        seen.add(x)

    elems = sorted(seen)
    sums: set[int] = set()
    for i, a in enumerate(elems):
        for b in elems[i:]:
            s = a + b
            if s in sums:
                return False, 0, f"duplicate sum {s}"
            sums.add(s)

    return True, len(elems), f"valid Sidon set of size {len(elems)} in {{1..10000}}"
