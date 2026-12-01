"""Parameterized verifier for 3-AP-free subsets of {1..N}."""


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
    if len(elements) > n_bound:
        return False, 0, f"elements length cannot exceed {n_bound}"
    if n_bound >= 20 and len(elements) > (n_bound // 20) * 9 + min(9, n_bound % 20):
        return False, 0, f"too many elements ({len(elements)}) for a 3-AP-free subset of {{1..{n_bound}}}"

    seen: set[int] = set()
    for idx, x in enumerate(elements):
        if not _is_int(x) or x < 1 or x > n_bound:
            return False, 0, f"elements[{idx}]={x!r} out of range [1, {n_bound}]"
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
            if c > n_bound:
                break
            if c in seen:
                return False, 0, f"3-term AP found: ({a}, {b}, {c})"

    return True, m, f"valid 3-AP-free set of size {m} in {{1..{n_bound}}}"
