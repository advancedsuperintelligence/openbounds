"""Parameterized verifier for ternary Peak Sidelobe Level (PSL) sequences."""


def _is_int(x: object) -> bool:
    return isinstance(x, int) and not isinstance(x, bool)


def verify(witness: dict, params: dict) -> tuple[bool, int, str]:
    if not isinstance(params, dict):
        return False, 0, "params must be a dict"
    n = params.get("n")
    min_weight = params.get("min_weight")
    if not _is_int(n) or n < 2 or n > 1000:
        return False, 0, "params.n must be an integer in [2, 1000]"
    if not _is_int(min_weight) or min_weight < 1 or min_weight > n:
        return False, 0, f"params.min_weight must be an integer in [1, {n}]"

    if not isinstance(witness, dict):
        return False, 0, "witness must be a JSON object"
    seq = witness.get("seq")
    if not isinstance(seq, list) or len(seq) != n:
        return False, 0, f"seq must be a list of exactly {n} integers in {{-1, 0, 1}}"

    pos = 0
    neg = 0
    weight = 0
    for idx, val in enumerate(seq):
        if not _is_int(val) or val not in (-1, 0, 1):
            return False, 0, f"seq[{idx}]={val!r} must be -1, 0, or 1"
        if val == 1:
            pos |= 1 << idx
            weight += 1
        elif val == -1:
            neg |= 1 << idx
            weight += 1

    if weight < min_weight:
        return False, 0, f"sequence has {weight} non-zero entries, need at least {min_weight}"

    psl = 0
    for k in range(1, n):
        pos_k = pos >> k
        neg_k = neg >> k
        plus = (pos_k & pos) | (neg_k & neg)
        minus = (pos_k & neg) | (neg_k & pos)
        ck = abs(plus.bit_count() - minus.bit_count())
        if ck > psl:
            psl = ck

    return True, psl, f"valid ternary sequence (n={n}, weight={weight}) with PSL {psl}"
