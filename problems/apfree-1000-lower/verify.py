"""Deterministic verifier for apfree-1000-lower: 3-AP-free subset of {1..1000}."""


def _is_int(x: object) -> bool:
    return isinstance(x, int) and not isinstance(x, bool)


def verify(witness: dict) -> tuple[bool, int, str]:
    if not isinstance(witness, dict):
        return False, 0, "witness must be a JSON object"
    elements = witness.get("elements")
    if not isinstance(elements, list) or len(elements) == 0:
        return False, 0, "elements must be a non-empty list of integers"
    if len(elements) > 1000:
        return False, 0, "elements length cannot exceed 1000"

    seen: set[int] = set()
    for idx, x in enumerate(elements):
        if not _is_int(x) or x < 1 or x > 1000:
            return False, 0, f"elements[{idx}]={x!r} out of range [1, 1000]"
        if x in seen:
            return False, 0, f"duplicate element {x}"
        seen.add(x)

    elems = sorted(seen)
    m = len(elems)
    for i in range(m):
        a = elems[i]
        for j in range(i + 1, m):
            b = elems[j]
            c = 2 * b - a
            if c > 1000:
                break
            if c in seen:
                return False, 0, f"3-term AP found: ({a}, {b}, {c})"

    return True, m, f"valid 3-AP-free set of size {m} in {{1..1000}}"
