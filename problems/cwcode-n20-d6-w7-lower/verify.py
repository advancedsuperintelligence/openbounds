"""Deterministic verifier for cwcode-n20-d6-w7-lower: constant-weight code A(20, 6, 7)."""


def _is_int(x: object) -> bool:
    return isinstance(x, int) and not isinstance(x, bool)


def verify(witness: dict) -> tuple[bool, int, str]:
    if not isinstance(witness, dict):
        return False, 0, "witness must be a JSON object"
    codewords = witness.get("codewords")
    if not isinstance(codewords, list) or len(codewords) == 0:
        return False, 0, "codewords must be a non-empty list of length-20 binary lists"
    if len(codewords) > 1000:
        return False, 0, "codewords length cannot exceed 1000"

    masks: list[int] = []
    seen: set[int] = set()
    for idx, cw in enumerate(codewords):
        if not isinstance(cw, list) or len(cw) != 20:
            return False, 0, f"codewords[{idx}] must be a list of length 20"
        mask = 0
        weight = 0
        for b_idx, bit in enumerate(cw):
            if not _is_int(bit) or bit not in (0, 1):
                return False, 0, f"codewords[{idx}][{b_idx}] must be 0 or 1"
            if bit:
                mask |= 1 << b_idx
                weight += 1
        if weight != 7:
            return False, 0, f"codewords[{idx}] has weight {weight}, expected 7"
        if mask in seen:
            return False, 0, f"duplicate codeword at index {idx}"
        seen.add(mask)
        masks.append(mask)

    m = len(masks)
    for i in range(m):
        mi = masks[i]
        for j in range(i + 1, m):
            dist = (mi ^ masks[j]).bit_count()
            if dist < 6:
                return False, 0, f"codewords[{i}] and codewords[{j}] have Hamming distance {dist} < 6"

    return True, m, f"valid A(20, 6, 7) constant-weight code of size {m}"
