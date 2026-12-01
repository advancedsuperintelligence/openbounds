"""Parameterized verifier for matrix multiplication tensor decompositions."""


def _is_int(x: object) -> bool:
    return isinstance(x, int) and not isinstance(x, bool)


def verify(witness: dict, params: dict) -> tuple[bool, int, str]:
    if not isinstance(params, dict):
        return False, 0, "params must be a dict"
    m = params.get("m")
    k = params.get("k")
    n = params.get("n")
    mod = params.get("mod", 0)
    if not _is_int(m) or not _is_int(k) or not _is_int(n) or m < 1 or k < 1 or n < 1 or m > 8 or k > 8 or n > 8:
        return False, 0, "params m, k, n must be integers in [1, 8]"
    if not _is_int(mod) or (mod != 0 and mod < 2):
        return False, 0, "params.mod must be 0 (exact Z) or an integer >= 2"

    if not isinstance(witness, dict):
        return False, 0, "witness must be a JSON object"
    factors = witness.get("factors")
    if not isinstance(factors, list):
        return False, 0, "factors must be a list of [u, v, w] triples"
    if len(factors) > 1024:
        return False, 0, "factors exceeds maximum rank 1024"

    mk = m * k
    kn = k * n
    mn = m * n

    parsed: list[tuple[list[int], list[int], list[int]]] = []
    for r, factor in enumerate(factors):
        if not isinstance(factor, list) or len(factor) != 3:
            return False, 0, f"factors[{r}] must be a 3-element list [u, v, w]"
        u, v, w = factor
        if not isinstance(u, list) or len(u) != mk:
            return False, 0, f"factors[{r}][0] (u) must be a list of length {mk}"
        if not isinstance(v, list) or len(v) != kn:
            return False, 0, f"factors[{r}][1] (v) must be a list of length {kn}"
        if not isinstance(w, list) or len(w) != mn:
            return False, 0, f"factors[{r}][2] (w) must be a list of length {mn}"
        for vec_name, vec in (("u", u), ("v", v), ("w", w)):
            for idx, val in enumerate(vec):
                if not _is_int(val):
                    return False, 0, f"factors[{r}] {vec_name}[{idx}] must be an integer"
        parsed.append((u, v, w))

    if mod == 2:
        acc_bits = [[0] * kn for _ in range(mk)]
        for u, v, w in parsed:
            w_mask = 0
            for c, val in enumerate(w):
                if val & 1:
                    w_mask |= 1 << c
            if not w_mask:
                continue
            nz_u = [a for a, val in enumerate(u) if val & 1]
            nz_v = [b for b, val in enumerate(v) if val & 1]
            if not nz_u or not nz_v:
                continue
            for a in nz_u:
                row = acc_bits[a]
                for b in nz_v:
                    row[b] ^= w_mask

        for i in range(m):
            for j in range(k):
                row = acc_bits[i * k + j]
                for jp in range(k):
                    for l in range(n):
                        got = row[jp * n + l]
                        exp = (1 << (i * n + l)) if j == jp else 0
                        if got != exp:
                            return False, 0, f"F2 tensor mismatch at (i={i}, j={j}, j'={jp}, l={l})"
    else:
        acc = [[0] * mn for _ in range(mk * kn)]
        for u, v, w in parsed:
            if mod > 0:
                u_eff = [val % mod for val in u]
                v_eff = [val % mod for val in v]
                w_eff = [val % mod for val in w]
            else:
                u_eff, v_eff, w_eff = u, v, w
            nz_u = [(a, val) for a, val in enumerate(u_eff) if val]
            nz_v = [(b, val) for b, val in enumerate(v_eff) if val]
            nz_w = [(c, val) for c, val in enumerate(w_eff) if val]
            if not nz_u or not nz_v or not nz_w:
                continue
            for a, ua in nz_u:
                base = a * kn
                for b, vb in nz_v:
                    uv = ua * vb
                    row = acc[base + b]
                    for c, wc in nz_w:
                        row[c] += uv * wc

        for i in range(m):
            for j in range(k):
                base = (i * k + j) * kn
                for jp in range(k):
                    for l in range(n):
                        row = acc[base + jp * n + l]
                        target_c = (i * n + l) if j == jp else -1
                        for c in range(mn):
                            val = (row[c] % mod) if mod > 0 else row[c]
                            exp = 1 if c == target_c else 0
                            if val != exp:
                                ip, lp = divmod(c, n)
                                return (
                                    False,
                                    0,
                                    f"tensor mismatch at (i={i}, j={j}, j'={jp}, l={l}, i'={ip}, l'={lp}): got {val}, expected {exp}",
                                )

    rank = len(parsed)
    ring = "Z" if mod == 0 else f"F{mod}"
    return True, rank, f"valid {m}x{k}x{n} matmul tensor over {ring} of rank {rank}"
