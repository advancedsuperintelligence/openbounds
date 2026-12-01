"""Deterministic verifier for capset-n6-lower: cap set in F_3^6 (no 3 distinct collinear points)."""


def verify(witness: dict) -> tuple[bool, int, str]:
    points = witness.get("points")
    if not isinstance(points, list) or len(points) == 0:
        return False, 0, "points must be a non-empty list"

    seen = set()
    pts = []
    for idx, p in enumerate(points):
        if not isinstance(p, list) or len(p) != 6:
            return False, 0, f"point[{idx}] must be a length-6 list"
        if any(not isinstance(c, int) or c not in (0, 1, 2) for c in p):
            return False, 0, f"point[{idx}] coordinates must be in {{0, 1, 2}}"
        t = tuple(p)
        if t in seen:
            return False, 0, f"duplicate point {t}"
        seen.add(t)
        pts.append(t)

    # Check if any two points' third collinear point (-x - y mod 3) is also in seen
    n = len(pts)
    for i in range(n):
        x = pts[i]
        for j in range(i + 1, n):
            y = pts[j]
            z = tuple((-(x[k] + y[k])) % 3 for k in range(6))
            if z in seen:
                return False, 0, f"3-term AP found: {x}, {y}, {z}"

    return True, n, f"valid cap set of size {n} in F_3^6"
