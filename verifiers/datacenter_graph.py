"""Parameterized verifier for bounded-degree low-latency datacenter graph topologies."""
from collections import deque


def _is_int(x: object) -> bool:
    return isinstance(x, int) and not isinstance(x, bool)


def verify(witness: dict, params: dict) -> tuple[bool, int, str]:
    if not isinstance(params, dict):
        return False, 0, "params must be a dict"
    n = params.get("n")
    d = params.get("d")
    if not _is_int(n) or n < 3 or n > 256:
        return False, 0, "params.n must be an integer in [3, 256]"
    if not _is_int(d) or d < 2 or d >= n:
        return False, 0, f"params.d must be an integer in [2, {n - 1}]"

    if not isinstance(witness, dict):
        return False, 0, "witness must be a JSON object"
    edges = witness.get("edges")
    if not isinstance(edges, list):
        return False, 0, "edges must be a list of [u, v] pairs"
    max_edges = (n * d) // 2
    if len(edges) > max_edges:
        return False, 0, f"edges count {len(edges)} exceeds degree bound {max_edges}"

    adj: list[list[int]] = [[] for _ in range(n)]
    deg = [0] * n
    seen_edges: set[tuple[int, int]] = set()
    for idx, edge in enumerate(edges):
        if not isinstance(edge, list) or len(edge) != 2:
            return False, 0, f"edges[{idx}] must be a 2-element list [u, v]"
        u, v = edge[0], edge[1]
        if not _is_int(u) or not _is_int(v):
            return False, 0, f"edges[{idx}] endpoints must be integers"
        if not (0 <= u < n and 0 <= v < n):
            return False, 0, f"edges[{idx}]={edge!r} vertices must be in [0, {n})"
        if u == v:
            return False, 0, f"edges[{idx}]={edge!r} self-loops are not allowed"
        key = (u, v) if u < v else (v, u)
        if key in seen_edges:
            return False, 0, f"edges[{idx}]={edge!r} is a duplicate edge"
        seen_edges.add(key)
        deg[u] += 1
        deg[v] += 1
        if deg[u] > d or deg[v] > d:
            over = u if deg[u] > d else v
            return False, 0, f"vertex {over} exceeds max degree {d}"
        adj[u].append(v)
        adj[v].append(u)

    if len(edges) < n - 1:
        return False, 0, f"graph with {len(edges)} edges cannot connect {n} vertices"

    total_distance = 0
    for s in range(n):
        dist = [-1] * n
        dist[s] = 0
        q = deque([s])
        visited = 1
        s_sum = 0
        while q:
            u = q.popleft()
            du1 = dist[u] + 1
            for v in adj[u]:
                if dist[v] == -1:
                    dist[v] = du1
                    visited += 1
                    s_sum += du1
                    q.append(v)
        if visited != n:
            return False, 0, f"graph is disconnected ({visited}/{n} vertices reachable from {s})"
        total_distance += s_sum

    total_distance //= 2
    return (
        True,
        total_distance,
        f"valid connected {n}-node graph (max degree <= {d}) with all-pairs distance sum {total_distance}",
    )
