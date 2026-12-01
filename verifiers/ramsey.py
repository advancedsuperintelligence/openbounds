"""Parameterized verifier for Ramsey lower bounds R(s, t)."""


def _is_int(x: object) -> bool:
    return isinstance(x, int) and not isinstance(x, bool)


def _can_color_lt(adj: list[int], cands: int, limit: int) -> bool:
    """Return True if induced subgraph on cands can be greedily colored with < limit colors."""
    rem = cands
    colors = 0
    while rem:
        colors += 1
        if colors >= limit:
            return False
        avail = rem
        while avail:
            lsb = avail & -avail
            v = lsb.bit_length() - 1
            rem ^= lsb
            avail &= ~adj[v] & ~lsb
    return True


def _find_clique(adj: list[int], n: int, k: int) -> tuple[int, ...] | None:
    def dfs(cands: int, need: int, chosen: list[int]) -> tuple[int, ...] | None:
        if need == 0:
            return tuple(chosen)
        if cands.bit_count() < need:
            return None
        if need >= 3 and _can_color_lt(adj, cands, need):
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


def verify(witness: dict, params: dict) -> tuple[bool, int, str]:
    if not isinstance(params, dict):
        return False, 0, "params must be a dict"
    s = params.get("s")
    t = params.get("t")
    if not _is_int(s) or s < 3 or not _is_int(t) or t < 3:
        return False, 0, "params must specify valid integers s >= 3, t >= 3"

    if not isinstance(witness, dict):
        return False, 0, "witness must be a JSON object"
    n = witness.get("n")
    edges = witness.get("edges")
    min_n = max(s, t)
    max_n = 300
    if not _is_int(n) or n < min_n or n > max_n:
        return False, 0, f"n must be an integer in [{min_n}, {max_n}]"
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

    red_hit = _find_clique(red, n, s)
    if red_hit is not None:
        return False, 0, f"red K_{s} found: {red_hit}"
    blue_hit = _find_clique(blue, n, t)
    if blue_hit is not None:
        return False, 0, f"blue K_{t} found: {blue_hit}"

    return True, n, f"valid 2-coloring of K_{n} with no red K_{s} and no blue K_{t}"
