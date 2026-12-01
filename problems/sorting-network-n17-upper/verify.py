"""Standalone verifier for sorting-network-n17-upper (17-wire sorting network)."""

N = 17
ALL_MASK = (1 << (1 << N)) - 1


def _is_int(value: object) -> bool:
    return isinstance(value, int) and not isinstance(value, bool)


def verify(witness: dict) -> tuple[bool, int, str]:
    """Verify a 17-wire sorting network via the Zero-One Principle."""
    if not isinstance(witness, dict):
        return False, 0, "witness must be a dict"
    comparators = witness.get("comparators")
    if not isinstance(comparators, list):
        return False, 0, "comparators must be a list of [i, j] pairs"
    if len(comparators) > 10_000:
        return False, 0, "comparators list exceeds maximum length 10000"

    parsed: list[tuple[int, int]] = []
    for idx, comp in enumerate(comparators):
        if not isinstance(comp, list) or len(comp) != 2:
            return False, 0, f"comparators[{idx}] must be a 2-element list [i, j]"
        i, j = comp[0], comp[1]
        if not _is_int(i) or not _is_int(j) or i < 0 or i >= j or j >= N:
            return False, 0, f"comparators[{idx}] must satisfy 0 <= i < j < {N}"
        parsed.append((i, j))

    # Build bit-parallel masks for all 2^17 binary inputs in integers.
    width = 1 << N
    wires: list[int] = []
    for k in range(N):
        period = 1 << (k + 1)
        half = 1 << k
        block = ((1 << half) - 1) << half
        pattern = 0
        pos = 0
        while pos < width:
            pattern |= block << pos
            pos += period
        wires.append(pattern & ALL_MASK)

    for i, j in parsed:
        a = wires[i]
        b = wires[j]
        wires[i] = a & b
        wires[j] = a | b

    for k in range(N - 1):
        if (wires[k] & ~wires[k + 1]) != 0:
            return False, 0, f"network fails to sort all 2^{N} binary inputs (inversion at wires {k}, {k + 1})"

    return True, len(parsed), f"valid {N}-wire sorting network with {len(parsed)} comparators"
