"""Cross-language parity test suite: Python verifiers <-> TypeScript worker/src/verifiers.ts."""
import json
import os
import shutil
import subprocess
import sys
import unittest

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if ROOT not in sys.path:
    sys.path.insert(0, ROOT)

from tools.generate_frontier_sql import resolve_frontier_problem  # noqa: E402
from tools.verify import load_catalog, load_family_verifier, load_verifier  # noqa: E402

EXPECTED_FAMILIES = frozenset(
    {
        "sidon",
        "golomb",
        "labs",
        "covering-array",
        "constant-weight-code",
        "binary-code",
        "apfree",
        "b3-set",
        "dts",
        "ramsey",
        "sorting-network",
        "matmul-tensor",
        "addition-chain",
        "xor-circuit",
        "flowshop",
        "datacenter-graph",
        "ternary-psl",
        "schur",
        "capset",
        "gate-circuit",
    }
)


def _run_python_verifier(problem_id: str, witness: dict, catalog_ids: set[str]) -> tuple[bool, int, str]:
    if problem_id in catalog_ids:
        verify_fn = load_verifier(problem_id)
        return verify_fn(witness)
    prob = resolve_frontier_problem(problem_id)
    if prob is None:
        raise AssertionError(f"Unknown problem_id in parity vectors: {problem_id}")
    verify_fn = load_family_verifier(prob["verifier"])
    return verify_fn(witness, prob["params"])


def _run_ts_parity(vectors_path: str) -> list[dict]:
    node_bin = shutil.which("node")
    if not node_bin:
        raise RuntimeError("Node.js (>= 22) is required to run Python <-> TypeScript verifier parity tests")
    runner = os.path.join(ROOT, "tests", "run_ts_parity.mjs")

    proc = subprocess.run(
        [node_bin, "--experimental-strip-types", runner, vectors_path],
        cwd=ROOT,
        capture_output=True,
        text=True,
        check=False,
    )
    if proc.returncode != 0 and "bad option: --experimental-strip-types" in (proc.stderr or ""):
        proc = subprocess.run(
            [node_bin, runner, vectors_path],
            cwd=ROOT,
            capture_output=True,
            text=True,
            check=False,
        )
    if proc.returncode != 0:
        raise RuntimeError(f"TS parity runner failed (exit {proc.returncode}): {proc.stderr or proc.stdout}")
    payload = json.loads(proc.stdout)
    return payload["results"]


class VerifierParityTests(unittest.TestCase):
    def test_all_20_families_covered_with_valid_and_invalid_vectors(self):
        vectors_path = os.path.join(ROOT, "tests", "parity_vectors.json")
        with open(vectors_path, encoding="utf-8") as f:
            vectors = json.load(f)["vectors"]

        by_family: dict[str, list[dict]] = {}
        for vec in vectors:
            by_family.setdefault(vec["family"], []).append(vec)

        self.assertEqual(set(by_family.keys()), EXPECTED_FAMILIES)
        for fam in EXPECTED_FAMILIES:
            fam_vecs = by_family[fam]
            self.assertTrue(any(v["expected_ok"] is True for v in fam_vecs), f"{fam} missing valid vector")
            self.assertTrue(any(v["expected_ok"] is False for v in fam_vecs), f"{fam} missing invalid vector")

    def test_python_typescript_verifier_exact_parity(self):
        vectors_path = os.path.join(ROOT, "tests", "parity_vectors.json")
        with open(vectors_path, encoding="utf-8") as f:
            vectors = json.load(f)["vectors"]

        catalog_ids = {p["id"] for p in load_catalog()["problems"]}
        ts_results = _run_ts_parity(vectors_path)
        self.assertEqual(len(ts_results), len(vectors))

        for vec, ts in zip(vectors, ts_results):
            name = vec["name"]
            pid = vec["problem_id"]
            expected_ok = vec["expected_ok"]
            expected_score = vec["expected_score"]

            self.assertEqual(ts["name"], name)
            self.assertEqual(ts["problem_id"], pid)

            py_ok, py_score, py_msg = _run_python_verifier(pid, vec["witness"], catalog_ids)
            ts_ok = ts["ok"]
            ts_score = ts["score"]
            ts_msg = ts["message"]

            self.assertIsInstance(py_msg, str)
            self.assertTrue(py_msg.strip(), f"{name}: empty Python message")
            self.assertIsInstance(ts_msg, str)
            self.assertTrue(ts_msg.strip(), f"{name}: empty TypeScript message")

            self.assertEqual(
                py_ok,
                expected_ok,
                f"{name} ({pid}): Python ok={py_ok} != expected_ok={expected_ok} ({py_msg})",
            )
            self.assertEqual(
                ts_ok,
                expected_ok,
                f"{name} ({pid}): TypeScript ok={ts_ok} != expected_ok={expected_ok} ({ts_msg})",
            )
            self.assertEqual(py_ok, ts_ok, f"{name} ({pid}): Python ok={py_ok} != TS ok={ts_ok}")

            if expected_ok:
                self.assertEqual(
                    py_score,
                    expected_score,
                    f"{name} ({pid}): Python score={py_score} != expected_score={expected_score}",
                )
                self.assertEqual(
                    ts_score,
                    expected_score,
                    f"{name} ({pid}): TypeScript score={ts_score} != expected_score={expected_score}",
                )
                self.assertEqual(py_score, ts_score, f"{name} ({pid}): Python score={py_score} != TS score={ts_score}")
            else:
                self.assertEqual(py_score, 0, f"{name} ({pid}): invalid Python score={py_score} != 0")
                self.assertEqual(ts_score, 0, f"{name} ({pid}): invalid TypeScript score={ts_score} != 0")


if __name__ == "__main__":
    unittest.main()
