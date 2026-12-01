"""Deterministic verifier for gate-aes-sbox8-upper."""

N = 8
M = 8
MAX_GATES = 2500
ALLOWED_OPS = frozenset({"XOR", "XNOR", "AND", "OR", "NAND", "NOR", "NOT"})
TARGET_SLICES = (35786916000561020994687835289264802905573170905411030806437744321052715806445, 90661500492726238137954243780485978051847819462357341667616540301126215662717, 77899781555780712087428354663863749943532708844197633240336902023440281154758, 35559311863511561256827396651372830020175901408093338897568891125994138458218, 109489108607595781312426439679406048131202684847580869272659506983986888487198, 38309275497691878710385633523723891673218419953732090497659051795407626100095, 15323369045976443439856209982224167514215760807664173309615823936865032844543, 37187919993720582648705706327880932966572362584316185631786642093119712489616)


def _is_int(x: object) -> bool:
    return isinstance(x, int) and not isinstance(x, bool)


def _build_input_wires(n: int) -> list[int]:
    wires = [0] * n
    for x in range(1 << n):
        for i in range(n):
            if (x >> i) & 1:
                wires[i] |= 1 << x
    return wires


def verify(witness: dict) -> tuple[bool, int, str]:
    if not isinstance(witness, dict):
        return False, 0, "witness must be a JSON object"
    gates = witness.get("gates")
    outputs = witness.get("outputs")
    if not isinstance(gates, list):
        return False, 0, "gates must be a list of gate tuples"
    if len(gates) > MAX_GATES:
        return False, 0, f"gates exceeds maximum length {MAX_GATES}"
    if not isinstance(outputs, list) or len(outputs) != M:
        return False, 0, f"outputs must be a list of exactly {M} wire indices"

    mask = (1 << (1 << N)) - 1
    wires = _build_input_wires(N)

    for g, gate in enumerate(gates):
        if not isinstance(gate, list) or len(gate) == 0:
            return False, 0, f"gates[{g}] must be a non-empty gate list"
        op = gate[0]
        if not isinstance(op, str) or op not in ALLOWED_OPS:
            return False, 0, f"gates[{g}] unsupported op {op!r}"
        limit = N + g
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
            else:
                wires.append((va | vb) ^ mask)

    total_wires = N + len(gates)
    for j, out_idx in enumerate(outputs):
        if not _is_int(out_idx):
            return False, 0, f"outputs[{j}] must be an integer wire index"
        if not (0 <= out_idx < total_wires):
            return False, 0, f"outputs[{j}]={out_idx} out of range [0, {total_wires})"

    for j, out_idx in enumerate(outputs):
        if wires[out_idx] != TARGET_SLICES[j]:
            return False, 0, f"outputs[{j}] wire {out_idx} does not match target truth table for bit {j}"

    count = len(gates)
    return True, count, f"valid {N}-in {M}-out gate circuit with {count} gates"
