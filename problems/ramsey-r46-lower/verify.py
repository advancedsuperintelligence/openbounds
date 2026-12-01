"""Deterministic verifier for ramsey-r46-lower: 2-coloring of K_n with no red K_4 and no blue K_6."""


def verify(witness: dict) -> tuple[bool, int, str]:
    n = witness.get("n")
    edges = witness.get("edges")
    if not isinstance(n, int) or n < 6 or n > 100:
        return False, 0, "n must be an integer in [6, 100]"
    if not isinstance(edges, list) or len(edges) != n:
        return False, 0, f"edges must be an {n}x{n} matrix"

    adj = [[0] * n for _ in range(n)]
    for i in range(n):
        row = edges[i]
        if not isinstance(row, list) or len(row) != n:
            return False, 0, f"row {i} must have length {n}"
        for j in range(n):
            if i != j and row[j] not in (0, 1):
                return False, 0, f"edges[{i}][{j}] must be 0 or 1"
            adj[i][j] = row[j]

    for i in range(n):
        for j in range(i + 1, n):
            if adj[i][j] != adj[j][i]:
                return False, 0, f"matrix must be symmetric at ({i}, {j})"

    # Red = 0 (no K_4), Blue = 1 (no K_6)
    for a in range(n):
        for b in range(a + 1, n):
            if adj[a][b] == 0:
                for c in range(b + 1, n):
                    if adj[a][c] == 0 and adj[b][c] == 0:
                        for d in range(c + 1, n):
                            if adj[a][d] == 0 and adj[b][d] == 0 and adj[c][d] == 0:
                                return False, 0, f"red K_4 found: {(a, b, c, d)}"
            else:
                for c in range(b + 1, n):
                    if adj[a][c] == 1 and adj[b][c] == 1:
                        for d in range(c + 1, n):
                            if adj[a][d] == 1 and adj[b][d] == 1 and adj[c][d] == 1:
                                for e in range(d + 1, n):
                                    if adj[a][e] == 1 and adj[b][e] == 1 and adj[c][e] == 1 and adj[d][e] == 1:
                                        for f in range(e + 1, n):
                                            if all(adj[x][f] == 1 for x in (a, b, c, d, e)):
                                                return False, 0, f"blue K_6 found: {(a, b, c, d, e, f)}"

    return True, n, f"valid 2-coloring of K_{n} with no red K_4 and no blue K_6"
