"""Deterministic verifier for golomb-g28-upper: 28-mark Golomb ruler."""


def verify(witness: dict) -> tuple[bool, int, str]:
    marks = witness.get("marks")
    if not isinstance(marks, list) or len(marks) != 28:
        return False, 0, "marks must be a list of exactly 28 integers"
    for i, m in enumerate(marks):
        if not isinstance(m, int) or m < 0:
            return False, 0, f"marks[{i}] must be a non-negative integer"
    if marks[0] != 0:
        return False, 0, "marks[0] must be 0"
    for i in range(27):
        if marks[i] >= marks[i + 1]:
            return False, 0, f"marks must be strictly increasing at index {i}"

    diffs = set()
    for i in range(28):
        for j in range(i + 1, 28):
            d = marks[j] - marks[i]
            if d in diffs:
                return False, 0, f"duplicate difference {d}"
            diffs.add(d)

    return True, marks[-1], f"valid 28-mark Golomb ruler of length {marks[-1]}"
