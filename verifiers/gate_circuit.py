"""Deterministic bit-parallel verifier for combinational hardware/crypto gate circuits."""

MAX_GATES = 2500
BINARY_OPS = frozenset({"XOR", "XNOR", "AND", "OR", "NAND", "NOR"})
UNARY_OPS = frozenset({"NOT"})
ALLOWED_OPS = BINARY_OPS | UNARY_OPS


def _is_int(x: object) -> bool:
    return isinstance(x, int) and not isinstance(x, bool)


def _compute_aes_sbox() -> tuple[int, ...]:
    def gf_mul(a: int, b: int) -> int:
        res = 0
        for _ in range(8):
            if b & 1:
                res ^= a
            hi = a & 0x80
            a = (a << 1) & 0xFF
            if hi:
                a ^= 0x1B
            b >>= 1
        return res

    def gf_inv(x: int) -> int:
        if x == 0:
            return 0
        res = 1
        base = x
        exp = 254
        while exp:
            if exp & 1:
                res = gf_mul(res, base)
            base = gf_mul(base, base)
            exp >>= 1
        return res

    table: list[int] = []
    for x in range(256):
        s = gf_inv(x)
        y = (
            s
            ^ (((s << 1) | (s >> 7)) & 0xFF)
            ^ (((s << 2) | (s >> 6)) & 0xFF)
            ^ (((s << 3) | (s >> 5)) & 0xFF)
            ^ (((s << 4) | (s >> 4)) & 0xFF)
            ^ 0x63
        )
        table.append(y)
    return tuple(table)


def _compute_keccak_chi5() -> tuple[int, ...]:
    table: list[int] = []
    for x in range(32):
        y = 0
        for i in range(5):
            xi = (x >> i) & 1
            x1 = (x >> ((i + 1) % 5)) & 1
            x2 = (x >> ((i + 2) % 5)) & 1
            yi = xi ^ ((1 ^ x1) & x2)
            y |= yi << i
        table.append(y)
    return tuple(table)


def _build_bit_slices(n: int, m: int, table: tuple[int, ...] | list[int]) -> tuple[int, ...]:
    total_inputs = 1 << n
    if len(table) != total_inputs:
        raise ValueError(f"truth table length {len(table)} != 2^{n} ({total_inputs})")
    slices = [0] * m
    for x, y in enumerate(table):
        for j in range(m):
            if (y >> j) & 1:
                slices[j] |= 1 << x
    return tuple(slices)


def _build_input_wires(n: int) -> list[int]:
    total_inputs = 1 << n
    wires = [0] * n
    for x in range(total_inputs):
        for i in range(n):
            if (x >> i) & 1:
                wires[i] |= 1 << x
    return wires


_RAW_TARGETS: dict[str, tuple[int, int, tuple[int, ...]]] = {
    "gate-present-sbox4-upper": (
        4,
        4,
        (12, 5, 6, 11, 9, 0, 10, 13, 3, 14, 15, 8, 4, 7, 1, 2),
    ),
    "gate-gift-sbox4-upper": (
        4,
        4,
        (1, 10, 4, 12, 6, 15, 3, 9, 2, 13, 11, 7, 5, 0, 8, 14),
    ),
    "gate-prince-sbox4-upper": (
        4,
        4,
        (11, 15, 3, 2, 10, 12, 9, 1, 6, 7, 8, 0, 14, 5, 13, 4),
    ),
    "gate-ascon-sbox5-upper": (
        5,
        5,
        (
            4, 11, 31, 20, 26, 21, 9, 2, 27, 5, 8, 18, 29, 3, 6, 28,
            30, 19, 7, 14, 0, 13, 17, 24, 16, 12, 1, 25, 22, 10, 15, 23,
        ),
    ),
    "gate-keccak-chi5-upper": (5, 5, _compute_keccak_chi5()),
    "gate-mul3x3-upper": (
        6,
        6,
        tuple((x & 0b111) * ((x >> 3) & 0b111) for x in range(64)),
    ),
    "gate-mul4x4-upper": (
        8,
        8,
        tuple((x & 0xF) * ((x >> 4) & 0xF) for x in range(256)),
    ),
    "gate-aes-sbox8-upper": (8, 8, _compute_aes_sbox()),
}

GATE_TARGETS: dict[str, tuple[int, int, tuple[int, ...]]] = {
    pid: (n, m, _build_bit_slices(n, m, tbl))
    for pid, (n, m, tbl) in _RAW_TARGETS.items()
}


def verify_truth_table(
    witness: object,
    n: int,
    m: int,
    target_slices: tuple[int, ...] | list[int],
) -> tuple[bool, int, str]:
    if not _is_int(n) or n < 1 or n > 8:
        return False, 0, "n must be an integer in [1, 8]"
    if not _is_int(m) or m < 1 or m > 32:
        return False, 0, "m must be an integer in [1, 32]"
    if len(target_slices) != m:
        return False, 0, f"target_slices must have length {m}"

    if not isinstance(witness, dict):
        return False, 0, "witness must be a JSON object"
    gates = witness.get("gates")
    outputs = witness.get("outputs")
    if not isinstance(gates, list):
        return False, 0, "gates must be a list of gate tuples"
    if len(gates) > MAX_GATES:
        return False, 0, f"gates exceeds maximum length {MAX_GATES}"
    if not isinstance(outputs, list) or len(outputs) != m:
        return False, 0, f"outputs must be a list of exactly {m} wire indices"

    mask = (1 << (1 << n)) - 1
    wires = _build_input_wires(n)

    for g, gate in enumerate(gates):
        if not isinstance(gate, list) or len(gate) == 0:
            return False, 0, f"gates[{g}] must be a non-empty gate list"
        op = gate[0]
        if not isinstance(op, str) or op not in ALLOWED_OPS:
            return False, 0, f"gates[{g}] unsupported op {op!r}"
        limit = n + g
        if op == "NOT":
            if len(gate) != 2:
                return False, 0, f'gates[{g}] NOT gate must have length 2: ["NOT", a]'
            a = gate[1]
            if not _is_int(a):
                return False, 0, f"gates[{g}] wire index must be an integer"
            if not (0 <= a < limit):
                return False, 0, f"gates[{g}] wire index {a} must satisfy 0 <= a < {limit}"
            wires.append(wires[a] ^ mask)
        else:
            if len(gate) != 3:
                return False, 0, f'gates[{g}] {op} gate must have length 3: ["{op}", a, b]'
            a, b = gate[1], gate[2]
            if not _is_int(a) or not _is_int(b):
                return False, 0, f"gates[{g}] wire indices must be integers"
            if not (0 <= a < limit and 0 <= b < limit):
                return False, 0, f"gates[{g}] wire indices must satisfy 0 <= a, b < {limit}"
            va, vb = wires[a], wires[b]
            if op == "XOR":
                wires.append(va ^ vb)
            elif op == "XNOR":
                wires.append((va ^ vb) ^ mask)
            elif op == "AND":
                wires.append(va & vb)
            elif op == "OR":
                wires.append(va | vb)
            elif op == "NAND":
                wires.append((va & vb) ^ mask)
            else:  # NOR
                wires.append((va | vb) ^ mask)

    total_wires = n + len(gates)
    for j, out_idx in enumerate(outputs):
        if not _is_int(out_idx):
            return False, 0, f"outputs[{j}] must be an integer wire index"
        if not (0 <= out_idx < total_wires):
            return False, 0, f"outputs[{j}]={out_idx} out of range [0, {total_wires})"

    for j, out_idx in enumerate(outputs):
        if wires[out_idx] != target_slices[j]:
            return False, 0, f"outputs[{j}] wire {out_idx} does not match target truth table for bit {j}"

    count = len(gates)
    return True, count, f"valid {n}-in {m}-out gate circuit with {count} gates"


def verify_target(witness: object, target_id: str) -> tuple[bool, int, str]:
    spec = GATE_TARGETS.get(target_id)
    if spec is None:
        return False, 0, f"unknown gate-circuit target: {target_id!r}"
    n, m, target_slices = spec
    return verify_truth_table(witness, n, m, target_slices)


def verify(witness: object, params: dict) -> tuple[bool, int, str]:
    if not isinstance(params, dict):
        return False, 0, "params must be a dict"
    target = params.get("target") or params.get("problem_id")
    if isinstance(target, str) and target:
        return verify_target(witness, target)
    n = params.get("n")
    m = params.get("m")
    table = params.get("table")
    if _is_int(n) and _is_int(m) and isinstance(table, (list, tuple)) and 1 <= n <= 8 and 1 <= m <= 32:
        if len(table) != (1 << n):
            return False, 0, f"params.table must have length {1 << n}"
        return verify_truth_table(witness, n, m, _build_bit_slices(n, m, table))
    return False, 0, "params must specify a known target or (n, m, table)"
