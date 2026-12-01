"""Parameterized verifier for Constant-Weight Binary Codes A(n, d, w)."""


def _is_int(x: object) -> bool:
    return isinstance(x, int) and not isinstance(x, bool)


def verify(witness: dict, params: dict) -> tuple[bool, int, str]:
    if not isinstance(params, dict):
        return False, 0, "params must be a dict"
    n = params.get("n")
    d = params.get("d")
    w = params.get("w")
    if not _is_int(n) or n < 2 or not _is_int(d) or d < 2 or not _is_int(w) or w < 1 or w > n:
        return False, 0, "params must specify valid integers n >= 2, d >= 2, 1 <= w <= n"

    if not isinstance(witness, dict):
        return False, 0, "witness must be a JSON object"
    codewords = witness.get("codewords")
    if not isinstance(codewords, list) or len(codewords) == 0:
        return False, 0, f"codewords must be a non-empty list of length-{n} binary lists"
    if len(codewords) > 4000:
        return False, 0, "codewords length cannot exceed 4000"

    masks: list[int] = []
    seen: set[int] = set()
    for idx, cw in enumerate(codewords):
        if not isinstance(cw, list) or len(cw) != n:
            return False, 0, f"codewords[{idx}] must be a list of length {n}"
        mask = 0
        weight = 0
        for b_idx, bit in enumerate(cw):
            if not _is_int(bit) or bit not in (0, 1):
                return False, 0, f"codewords[{idx}][{b_idx}] must be 0 or 1"
            if bit:
                mask |= 1 << b_idx
                weight += 1
        if weight != w:
            return False, 0, f"codewords[{idx}] has weight {weight}, expected {w}"
        if mask in seen:
            return False, 0, f"duplicate codeword at index {idx}"
        seen.add(mask)
        masks.append(mask)

    m = len(masks)
    for i in range(m):
        mi = masks[i]
        for j in range(i + 1, m):
            dist = (mi ^ masks[j]).bit_count()
            if dist < d:
                return False, 0, f"codewords[{i}] and codewords[{j}] have Hamming distance {dist} < {d}"

    return True, m, f"valid A({n}, {d}, {w}) constant-weight code of size {m}"
