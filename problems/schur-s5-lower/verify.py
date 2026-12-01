"""Deterministic verifier for schur-s5-lower: 5-coloring of {1..n} with no monochromatic x + y = z."""


def verify(witness: dict) -> tuple[bool, int, str]:
    colors = witness.get("colors")
    if not isinstance(colors, list) or len(colors) < 1 or len(colors) > 5000:
        return False, 0, "colors must be a list of length in [1, 5000]"
    n = len(colors)
    for idx, c in enumerate(colors):
        if not isinstance(c, int) or c not in (0, 1, 2, 3, 4):
            return False, 0, f"colors[{idx}] must be an integer in 0..4"

    # 1-indexed values: value i has color colors[i - 1]
    for x in range(1, n + 1):
        cx = colors[x - 1]
        for y in range(x, n - x + 1):
            if colors[y - 1] == cx and colors[x + y - 1] == cx:
                return False, 0, f"monochromatic {x} + {y} = {x + y} in color {cx}"

    return True, n, f"valid 5-coloring of {{1..{n}}} with no monochromatic x + y = z"
