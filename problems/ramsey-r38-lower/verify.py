"""Deterministic verifier for ramsey-r38-lower: 2-coloring of K_n with no red K_3 and no blue K_8."""


def _is_int(x: object) -> bool:
    return isinstance(x, int) and not isinstance(x, bool)


def _find_clique(adj: list[int], n: int, k: int) -> tuple[int, ...] | None:
    def dfs(cands: int, need: int, chosen: list[int]) -> tuple[int, ...] | None:
        if need == 0:
            return tuple(chosen)
        if cands.bit_count() < need:
            return None
        m = cands
        while m.bit_count() >= need:
            lsb = m & -m
            v = lsb.bit_length() - 1
            m ^= lsb
            chosen.append(v)
            hit = dfs(m & adj[v], need - 1, chosen)
            if hit is not None:
                return hit
            chosen.pop()
        return None

    return dfs((1 << n) - 1, k, [])


def verify(witness: dict) -> tuple[bool, int, str]:
    if not isinstance(witness, dict):
        return False, 0, "witness must be a JSON object"
    n = witness.get("n")
    edges = witness.get("edges")
    if not _is_int(n) or n < 8 or n > 60:
        return False, 0, "n must be an integer in [8, 60]"
    if not isinstance(edges, list) or len(edges) != n:
        return False, 0, f"edges must be an {n}x{n} matrix"

    red = [0] * n
    blue = [0] * n
    mat = [[0] * n for _ in range(n)]
    for i in range(n):
        row = edges[i]
        if not isinstance(row, list) or len(row) != n:
            return False, 0, f"row {i} must have length {n}"
        for j in range(n):
            if i == j:
                continue
            val = row[j]
            if not _is_int(val) or val not in (0, 1):
                return False, 0, f"edges[{i}][{j}] must be 0 or 1"
            mat[i][j] = val

    for i in range(n):
        for j in range(i + 1, n):
            if mat[i][j] != mat[j][i]:
                return False, 0, f"matrix must be symmetric at ({i}, {j})"
            if mat[i][j] == 0:
                red[i] |= 1 << j
                red[j] |= 1 << i
            else:
                blue[i] |= 1 << j
                blue[j] |= 1 << i

    red_hit = _find_clique(red, n, 3)
    if red_hit is not None:
        return False, 0, f"red K_3 found: {red_hit}"
    blue_hit = _find_clique(blue, n, 8)
    if blue_hit is not None:
        return False, 0, f"blue K_8 found: {blue_hit}"

    return True, n, f"valid 2-coloring of K_{n} with no red K_3 and no blue K_8"
