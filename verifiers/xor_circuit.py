"""Parameterized verifier for XOR straight-line circuits over F_2."""


def _is_int(x: object) -> bool:
    return isinstance(x, int) and not isinstance(x, bool)


def _is_invertible_f2(rows: list[int], n: int) -> bool:
    basis = rows[:]
    for col in range(n):
        bit = 1 << col
        pivot = -1
        for r in range(col, n):
            if basis[r] & bit:
                pivot = r
                break
        if pivot == -1:
            return False
        if pivot != col:
            basis[col], basis[pivot] = basis[pivot], basis[col]
        piv_row = basis[col]
        for r in range(n):
            if r != col and (basis[r] & bit):
                basis[r] ^= piv_row
    return True


def generate_matrix(n: int, seed: int) -> list[int]:
    """Deterministically generate a dense invertible n x n binary matrix over F_2."""
    state = (
        (n * 1000003) ^ (seed * 2654435761) ^ 0x9E3779B97F4A7C15
    ) & 0xFFFFFFFFFFFFFFFF
    shift = 64 - n
    while True:
        rows: list[int] = []
        for _ in range(n):
            state = (state * 6364136223846793005 + 1442695040888963407) & 0xFFFFFFFFFFFFFFFF
            rows.append(state >> shift)
        if n >= 4:
            if any(r.bit_count() < 2 for r in rows):
                continue
            if sum(r.bit_count() - 1 for r in rows) <= n:
                continue
        elif any(r == 0 for r in rows):
            continue
        if _is_invertible_f2(rows, n):
            return rows


def verify(witness: dict, params: dict) -> tuple[bool, int, str]:
    if not isinstance(params, dict):
        return False, 0, "params must be a dict"
    n = params.get("n")
    seed = params.get("seed")
    if not _is_int(n) or n < 2 or n > 64:
        return False, 0, "params.n must be an integer in [2, 64]"
    if not _is_int(seed) or seed < 0:
        return False, 0, "params.seed must be a non-negative integer"

    if not isinstance(witness, dict):
        return False, 0, "witness must be a JSON object"
    gates = witness.get("gates")
    outputs = witness.get("outputs")
    if not isinstance(gates, list):
        return False, 0, "gates must be a list of [a, b] wire index pairs"
    if len(gates) > 10000:
        return False, 0, "gates exceeds maximum length 10000"
    if not isinstance(outputs, list) or len(outputs) != n:
        return False, 0, f"outputs must be a list of exactly {n} wire indices"

    wires = [1 << i for i in range(n)]
    for g, gate in enumerate(gates):
        if not isinstance(gate, list) or len(gate) != 2:
            return False, 0, f"gates[{g}] must be a 2-element list [a, b]"
        a, b = gate[0], gate[1]
        if not _is_int(a) or not _is_int(b):
            return False, 0, f"gates[{g}] wire indices must be integers"
        limit = n + g
        if not (0 <= a < limit and 0 <= b < limit):
            return False, 0, f"gates[{g}]={gate!r} indices must satisfy 0 <= a, b < {limit}"
        wires.append(wires[a] ^ wires[b])

    total_wires = n + len(gates)
    target_rows = generate_matrix(n, seed)
    for r, out_idx in enumerate(outputs):
        if not _is_int(out_idx):
            return False, 0, f"outputs[{r}] must be an integer wire index"
        if not (0 <= out_idx < total_wires):
            return False, 0, f"outputs[{r}]={out_idx} out of range [0, {total_wires})"
        if wires[out_idx] != target_rows[r]:
            return False, 0, f"outputs[{r}] wire {out_idx} does not match target matrix row {r}"

    count = len(gates)
    return True, count, f"valid {n}-bit XOR circuit with {count} gates"
