"""Deterministic verifier for schur-s6-lower: 6-coloring of {1..n} with no monochromatic x + y = z."""


def _is_int(x: object) -> bool:
    return isinstance(x, int) and not isinstance(x, bool)


def verify(witness: dict) -> tuple[bool, int, str]:
    if not isinstance(witness, dict):
        return False, 0, "witness must be a JSON object"
    colors = witness.get("colors")
    if not isinstance(colors, list) or len(colors) < 1 or len(colors) > 5000:
        return False, 0, "colors must be a list of length in [1, 5000]"

    n = len(colors)
    masks = [0, 0, 0, 0, 0, 0]
    buckets: list[list[int]] = [[], [], [], [], [], []]
    for idx, c in enumerate(colors):
        if not _is_int(c) or c < 0 or c > 5:
            return False, 0, f"colors[{idx}] must be an integer in 0..5"
        val = idx + 1
        masks[c] |= 1 << val
        buckets[c].append(val)

    for c in range(6):
        mc = masks[c]
        if not mc:
            continue
        for x in buckets[c]:
            hit = (mc << x) & mc
            if hit:
                lsb = hit & -hit
                z = lsb.bit_length() - 1
                y = z - x
                a, b = (x, y) if x <= y else (y, x)
                return False, 0, f"monochromatic {a} + {b} = {z} in color {c}"

    return True, n, f"valid 6-coloring of {{1..{n}}} with no monochromatic x + y = z"
