"""Deterministic verifier for apfree-10000-lower: 3-AP-free subset of {1..10000}."""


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
    mask = 0
    rev_mask = 0
    for idx, x in enumerate(elements):
        if not _is_int(x) or x < 1 or x > 10000:
            return False, 0, f"elements[{idx}]={x!r} out of range [1, 10000]"
        if x in seen:
            return False, 0, f"duplicate element {x}"
        seen.add(x)
        mask |= 1 << x
        rev_mask |= 1 << (10000 - x)

    elems = sorted(seen)
    for b in elems:
        hit = ((mask >> b) & (rev_mask >> (10000 - b))) >> 1
        if hit:
            d = (hit & -hit).bit_length()
            return False, 0, f"3-term AP found: ({b - d}, {b}, {b + d})"

    m = len(elems)
    return True, m, f"valid 3-AP-free set of size {m} in {{1..10000}}"
