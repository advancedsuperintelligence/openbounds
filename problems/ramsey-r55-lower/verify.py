"""Deterministic verifier for ramsey-r55-lower: 2-coloring of K_n with no monochromatic K_5."""
from itertools import combinations


def verify(witness: dict) -> tuple[bool, int, str]:
    n = witness.get("n")
    edges = witness.get("edges")
    if not isinstance(n, int) or n < 5 or n > 100:
        return False, 0, "n must be an integer in [5, 100]"
    if not isinstance(edges, list) or len(edges) != n:
        return False, 0, f"edges must be an {n}x{n} matrix"

    adj = [[0] * n for _ in range(n)]
    for i in range(n):
        row = edges[i]
        if not isinstance(row, list) or len(row) != n:
            return False, 0, f"row {i} must have length {n}"
        for j in range(n):
            val = row[j]
            if i == j:
                continue
            if val not in (0, 1):
                return False, 0, f"edges[{i}][{j}] must be 0 or 1"
            adj[i][j] = val

    for i in range(n):
        for j in range(i + 1, n):
            if adj[i][j] != adj[j][i]:
                return False, 0, f"matrix must be symmetric at ({i}, {j})"

    # Check all 5-cliques (fast bitmask / early-exit)
    for a in range(n):
        for b in range(a + 1, n):
            c_ab = adj[a][b]
            for c in range(b + 1, n):
                if adj[a][c] != c_ab or adj[b][c] != c_ab:
                    continue
                for d in range(c + 1, n):
                    if adj[a][d] != c_ab or adj[b][d] != c_ab or adj[c][d] != c_ab:
                        continue
                    for e in range(d + 1, n):
                        if adj[a][e] == c_ab and adj[b][e] == c_ab and adj[c][e] == c_ab and adj[d][e] == c_ab:
                            return False, 0, f"monochromatic K_5 found: {(a, b, c, d, e)}"

    return True, n, f"valid 2-coloring of K_{n} with no monochromatic K_5"
