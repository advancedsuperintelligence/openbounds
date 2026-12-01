"""Parameterized verifier for addition chains."""


def _is_int(x: object) -> bool:
    return isinstance(x, int) and not isinstance(x, bool)


def verify(witness: dict, params: dict) -> tuple[bool, int, str]:
    if not isinstance(params, dict):
        return False, 0, "params must be a dict"
    target = params.get("target")
    if not _is_int(target) or target < 1:
        return False, 0, "params.target must be an integer >= 1"

    if not isinstance(witness, dict):
        return False, 0, "witness must be a JSON object"
    chain = witness.get("chain")
    if not isinstance(chain, list) or not chain:
        return False, 0, "chain must be a non-empty list of integers"
    if len(chain) > 10000:
        return False, 0, "chain exceeds maximum length 10000"

    for idx, val in enumerate(chain):
        if not _is_int(val):
            return False, 0, f"chain[{idx}] must be an integer"

    if chain[0] != 1:
        return False, 0, "chain[0] must be 1"
    if chain[-1] != target:
        return False, 0, f"chain[-1] must equal target {target}"

    for r in range(1, len(chain)):
        if chain[r] <= chain[r - 1]:
            return False, 0, f"chain must be strictly increasing at index {r}"
        x = chain[r]
        lo = 0
        hi = r - 1
        found = False
        while lo <= hi:
            s = chain[lo] + chain[hi]
            if s == x:
                found = True
                break
            if s < x:
                lo += 1
            else:
                hi -= 1
        if not found:
            return False, 0, f"chain[{r}]={x} cannot be formed as chain[i] + chain[j] with 0 <= i <= j < {r}"

    length = len(chain) - 1
    return True, length, f"valid addition chain for {target} of length {length}"
