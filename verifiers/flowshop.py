"""Parameterized verifier for permutation flow-shop scheduling (PFSP)."""


def _is_int(x: object) -> bool:
    return isinstance(x, int) and not isinstance(x, bool)


def generate_processing_times(jobs: int, machines: int, seed: int) -> list[list[int]]:
    """Deterministically generate a jobs x machines integer matrix P[j][m] in 1..99."""
    state = (
        (jobs * 1000003) ^ (machines * 1000033) ^ (seed * 2654435761) ^ 0x9E3779B97F4A7C15
    ) & 0xFFFFFFFFFFFFFFFF
    matrix: list[list[int]] = []
    for _ in range(jobs):
        row: list[int] = []
        for _ in range(machines):
            state = (state * 6364136223846793005 + 1442695040888963407) & 0xFFFFFFFFFFFFFFFF
            row.append(1 + ((state >> 32) % 99))
        matrix.append(row)
    return matrix


def compute_makespan(ptimes: list[list[int]], order: list[int]) -> int:
    """Compute exact permutation flow-shop makespan C_max in O(jobs * machines)."""
    machines = len(ptimes[0])
    completion = [0] * machines
    for j in order:
        row = ptimes[j]
        completion[0] += row[0]
        for m in range(1, machines):
            prev = completion[m - 1]
            cur = completion[m]
            completion[m] = (cur if cur > prev else prev) + row[m]
    return completion[-1]


def verify(witness: dict, params: dict) -> tuple[bool, int, str]:
    if not isinstance(params, dict):
        return False, 0, "params must be a dict"
    jobs = params.get("jobs")
    machines = params.get("machines")
    seed = params.get("seed")
    if not _is_int(jobs) or jobs < 2 or jobs > 500:
        return False, 0, "params.jobs must be an integer in [2, 500]"
    if not _is_int(machines) or machines < 2 or machines > 100:
        return False, 0, "params.machines must be an integer in [2, 100]"
    if not _is_int(seed) or seed < 0:
        return False, 0, "params.seed must be a non-negative integer"

    if not isinstance(witness, dict):
        return False, 0, "witness must be a JSON object"
    order = witness.get("order")
    if not isinstance(order, list) or len(order) != jobs:
        return False, 0, f"order must be a permutation list of length {jobs}"

    seen = [False] * jobs
    for idx, j in enumerate(order):
        if not _is_int(j) or not (0 <= j < jobs):
            return False, 0, f"order[{idx}]={j!r} must be an integer in [0, {jobs})"
        if seen[j]:
            return False, 0, f"order contains duplicate job {j}"
        seen[j] = True

    ptimes = generate_processing_times(jobs, machines, seed)
    makespan = compute_makespan(ptimes, order)
    return True, makespan, f"valid {jobs}x{machines} flowshop schedule with makespan {makespan}"
