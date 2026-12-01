"""Deterministic verifier for golomb-g32-upper: 32-mark Golomb ruler."""


def _is_int(x: object) -> bool:
    return isinstance(x, int) and not isinstance(x, bool)


def verify(witness: dict) -> tuple[bool, int, str]:
    if not isinstance(witness, dict):
        return False, 0, "witness must be a JSON object"
    marks = witness.get("marks")
    if not isinstance(marks, list) or len(marks) != 32:
        return False, 0, "marks must be a list of exactly 32 integers"

    for i, m in enumerate(marks):
        if not _is_int(m) or m < 0:
            return False, 0, f"marks[{i}] must be a non-negative integer"
    if marks[0] != 0:
        return False, 0, "marks[0] must be 0"
    for i in range(31):
        if marks[i] >= marks[i + 1]:
            return False, 0, f"marks must be strictly increasing at index {i}"

    diffs: set[int] = set()
    for i in range(32):
        mi = marks[i]
        for j in range(i + 1, 32):
            d = marks[j] - mi
            if d in diffs:
                return False, 0, f"duplicate difference {d}"
            diffs.add(d)

    return True, marks[-1], f"valid 32-mark Golomb ruler of length {marks[-1]}"
