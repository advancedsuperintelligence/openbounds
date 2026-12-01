"""Parameterized verifier for sorting networks via the Zero-One Principle."""


def _is_int(x: object) -> bool:
    return isinstance(x, int) and not isinstance(x, bool)


def verify(witness: dict, params: dict) -> tuple[bool, int, str]:
    if not isinstance(params, dict):
        return False, 0, "params must be a dict"
    n = params.get("n")
    if not _is_int(n) or n < 2 or n > 17:
        return False, 0, "params.n must be an integer in [2, 17]"

    if not isinstance(witness, dict):
        return False, 0, "witness must be a JSON object"
    comparators = witness.get("comparators")
    if not isinstance(comparators, list):
        return False, 0, "comparators must be a list of [i, j] pairs"
    if len(comparators) > 10000:
        return False, 0, "comparators list exceeds maximum length 10000"

    parsed: list[tuple[int, int]] = []
    for idx, comp in enumerate(comparators):
        if not isinstance(comp, list) or len(comp) != 2:
            return False, 0, f"comparators[{idx}] must be a 2-element list [i, j]"
        i, j = comp[0], comp[1]
        if not _is_int(i) or not _is_int(j):
            return False, 0, f"comparators[{idx}] endpoints must be integers"
        if not (0 <= i < j < n):
            return False, 0, f"comparators[{idx}]={comp!r} must satisfy 0 <= i < j < {n}"
        parsed.append((i, j))

    # Zero-One Principle: pack all 2^n binary inputs into n bitmasks of width 2^n.
    width = 1 << n
    wires: list[int] = []
    for k in range(n):
        step = 1 << k
        pattern = ((1 << step) - 1) << step
        w = step << 1
        while w < width:
            pattern |= pattern << w
            w <<= 1
        wires.append(pattern)

    for i, j in parsed:
        wi = wires[i]
        wj = wires[j]
        wires[i] = wi & wj
        wires[j] = wi | wj

    for k in range(n - 1):
        if wires[k] & ~wires[k + 1]:
            return False, 0, f"network fails to sort all 2^{n} binary inputs (inversion at wires {k}, {k + 1})"

    count = len(parsed)
    return True, count, f"valid {n}-wire sorting network with {count} comparators"
