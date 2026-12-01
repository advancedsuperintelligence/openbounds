"""Parameterized verifier for Low Autocorrelation Binary Sequences (LABS)."""


def _is_int(x: object) -> bool:
    return isinstance(x, int) and not isinstance(x, bool)


def verify(witness: dict, params: dict) -> tuple[bool, int, str]:
    if not isinstance(params, dict):
        return False, 0, "params must be a dict"
    n = params.get("n")
    if not _is_int(n) or n < 2:
        return False, 0, "params.n must be an integer >= 2"

    if not isinstance(witness, dict):
        return False, 0, "witness must be a JSON object"
    seq = witness.get("seq")
    if not isinstance(seq, list) or len(seq) != n:
        return False, 0, f"seq must be a list of exactly {n} integers in {{-1, 1}}"

    mask = 0
    for idx, val in enumerate(seq):
        if not _is_int(val) or val not in (-1, 1):
            return False, 0, f"seq[{idx}]={val!r} must be -1 or 1"
        if val == 1:
            mask |= 1 << idx

    energy = 0
    full = (1 << n) - 1
    for k in range(1, n):
        overlap = n - k
        full >>= 1
        diff = ((mask >> k) ^ mask) & full
        ck = overlap - 2 * diff.bit_count()
        energy += ck * ck

    return True, energy, f"valid LABS({n}) sequence with sidelobe energy {energy}"
