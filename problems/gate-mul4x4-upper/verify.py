"""Deterministic verifier for gate-mul4x4-upper."""

N = 8
M = 8
MAX_GATES = 2500
ALLOWED_OPS = frozenset({"XOR", "XNOR", "AND", "OR", "NAND", "NOR", "NOT"})
TARGET_SLICES = (77193548278140634891019811440146998174790848071037937906728435596610513797120, 46317306857738082862469103516831068052211018119399612759927046864133556011008, 13623097606998680221674398472216927283598328753124287410201204616063834128384, 901299870310197390847039425485204186276354317585335835723369660074239721472, 38596189754976630488441255686508159469978256296682831898633017295964255289344, 69472782684497761603072463374875297505048830368065880216666695820102529449984, 102167516567199043993453481131298090593129128168811753009649780559128406523904, 114889202806768149895895024210254159904522625658050300581579635646473969860608)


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
