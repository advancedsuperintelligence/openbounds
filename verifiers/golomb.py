"""Parameterized verifier for m-mark Golomb rulers."""


def _is_int(x: object) -> bool:
    return isinstance(x, int) and not isinstance(x, bool)


def verify(witness: dict, params: dict) -> tuple[bool, int, str]:
    if not isinstance(params, dict):
        return False, 0, "params must be a dict"
    m = params.get("m")
    if not _is_int(m) or m < 2:
        return False, 0, "params.m must be an integer >= 2"

    if not isinstance(witness, dict):
        return False, 0, "witness must be a JSON object"
    marks = witness.get("marks")
    if not isinstance(marks, list) or len(marks) != m:
        return False, 0, f"marks must be a list of exactly {m} integers"

    for i, val in enumerate(marks):
        if not _is_int(val) or val < 0:
            return False, 0, f"marks[{i}] must be a non-negative integer"
    if marks[0] != 0:
        return False, 0, "marks[0] must be 0"
    for i in range(m - 1):
        if marks[i] >= marks[i + 1]:
            return False, 0, f"marks must be strictly increasing at index {i}"

    diffs: set[int] = set()
    for i in range(m):
        mi = marks[i]
        for j in range(i + 1, m):
            d = marks[j] - mi
            if d in diffs:
                return False, 0, f"duplicate difference {d}"
            diffs.add(d)

    return True, marks[-1], f"valid {m}-mark Golomb ruler of length {marks[-1]}"
