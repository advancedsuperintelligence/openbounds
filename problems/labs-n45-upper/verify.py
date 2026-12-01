"""Deterministic verifier for labs-n45-upper: LABS sidelobe energy for length 45."""


def _is_int(x: object) -> bool:
    return isinstance(x, int) and not isinstance(x, bool)


def verify(witness: dict) -> tuple[bool, int, str]:
    if not isinstance(witness, dict):
        return False, 0, "witness must be a JSON object"
    seq = witness.get("seq")
    if not isinstance(seq, list) or len(seq) != 45:
        return False, 0, "seq must be a list of exactly 45 integers in {-1, 1}"

    for idx, val in enumerate(seq):
        if not _is_int(val) or val not in (-1, 1):
            return False, 0, f"seq[{idx}]={val!r} must be -1 or 1"

    energy = 0
    for k in range(1, 45):
        ck = 0
        for i in range(45 - k):
            ck += seq[i] * seq[i + k]
        energy += ck * ck

    return True, energy, f"valid LABS(45) sequence with sidelobe energy {energy}"
