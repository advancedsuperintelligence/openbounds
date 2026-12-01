"""Deterministic verifier for sidon-1000-lower: largest Sidon set in {1..1000}."""


def verify(witness: dict) -> tuple[bool, int, str]:
    elements = witness.get("elements")
    if not isinstance(elements, list) or len(elements) == 0:
        return False, 0, "elements must be a non-empty list of integers"
    seen = set()
    for x in elements:
        if not isinstance(x, int) or x < 1 or x > 1000:
            return False, 0, f"element {x} out of range [1, 1000]"
        if x in seen:
            return False, 0, f"duplicate element {x}"
        seen.add(x)

    elems = sorted(seen)
    sums = set()
    for i, a in enumerate(elems):
        for b in elems[i:]:
            s = a + b
            if s in sums:
                return False, 0, f"duplicate sum {s}"
            sums.add(s)

    return True, len(elems), f"valid Sidon set of size {len(elems)} in {{1..1000}}"
