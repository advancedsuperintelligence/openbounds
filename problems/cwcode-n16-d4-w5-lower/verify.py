"""Deterministic verifier for cwcode-n16-d4-w5-lower: constant-weight code A(16, 4, 5)."""
from itertools import combinations


def _is_int(x: object) -> bool:
    return isinstance(x, int) and not isinstance(x, bool)


def verify(witness: dict) -> tuple[bool, int, str]:
    if not isinstance(witness, dict):
        return False, 0, "witness must be a JSON object"
    codewords = witness.get("codewords")
    if not isinstance(codewords, list) or len(codewords) == 0:
        return False, 0, "codewords must be a non-empty list of length-16 binary lists"
    if len(codewords) > 5000:
        return False, 0, "codewords length cannot exceed 5000"

    masks: list[int] = []
    seen: set[int] = set()
    sub_owner: dict[tuple[int, ...], int] = {}

    for idx, cw in enumerate(codewords):
        if not isinstance(cw, list) or len(cw) != 16:
            return False, 0, f"codewords[{idx}] must be a list of length 16"
        mask = 0
        ones: list[int] = []
        for b_idx, bit in enumerate(cw):
            if not _is_int(bit) or bit not in (0, 1):
                return False, 0, f"codewords[{idx}][{b_idx}] must be 0 or 1"
            if bit:
                mask |= 1 << b_idx
                ones.append(b_idx)
        weight = mask.bit_count()
        if weight != 5:
            return False, 0, f"codewords[{idx}] has weight {weight}, expected 5"
        if mask in seen:
            return False, 0, f"duplicate codeword at index {idx}"
        seen.add(mask)
        masks.append(mask)

        for sub in combinations(ones, 4):
            prev = sub_owner.get(sub)
            if prev is not None:
                dist = (masks[prev] ^ mask).bit_count()
                return False, 0, f"codewords[{prev}] and codewords[{idx}] have Hamming distance {dist} < 4"
            sub_owner[sub] = idx

    m = len(masks)
    return True, m, f"valid A(16, 4, 5) constant-weight code of size {m}"
