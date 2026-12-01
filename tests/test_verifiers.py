"""Unit tests for all OpenBounds deterministic verifiers."""
import os
import sys
import unittest

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
from tools.verify import load_verifier  # noqa: E402


class VerifierTests(unittest.TestCase):
    def test_sidon_valid_and_invalid(self):
        v = load_verifier("sidon-1000-lower")
        ok, score, _ = v({"elements": [1, 2, 4, 8, 13]})
        self.assertTrue(ok)
        self.assertEqual(score, 5)
        ok2, _, _ = v({"elements": [1, 2, 3, 4]})  # 1+4 == 2+3
        self.assertFalse(ok2)

    def test_schur_valid_and_invalid(self):
        v = load_verifier("schur-s5-lower")
        ok, score, _ = v({"colors": [0, 1, 0, 2]})  # {1,3}=0, {2}=1, {4}=2
        self.assertTrue(ok)
        self.assertEqual(score, 4)
        ok2, _, _ = v({"colors": [0, 0]})  # 1 + 1 = 2
        self.assertFalse(ok2)

    def test_capset_valid_and_invalid(self):
        v = load_verifier("capset-n6-lower")
        ok, score, _ = v({"points": [[0, 0, 0, 0, 0, 0], [1, 0, 0, 0, 0, 0], [0, 1, 0, 0, 0, 0]]})
        self.assertTrue(ok)
        self.assertEqual(score, 3)
        ok2, _, _ = v({"points": [[0, 0, 0, 0, 0, 0], [1, 0, 0, 0, 0, 0], [2, 0, 0, 0, 0, 0]]})
        self.assertFalse(ok2)

    def test_ramsey_r55_rejects_k5(self):
        v = load_verifier("ramsey-r55-lower")
        adj = [[0] * 5 for _ in range(5)]
        ok, _, _ = v({"n": 5, "edges": adj})
        self.assertFalse(ok)

    def test_ramsey_r46_rejects_red_k4(self):
        v = load_verifier("ramsey-r46-lower")
        adj = [[0] * 6 for _ in range(6)]
        ok, _, _ = v({"n": 6, "edges": adj})
        self.assertFalse(ok)

    def test_golomb_rejects_bad_length(self):
        v = load_verifier("golomb-g28-upper")
        ok, _, _ = v({"marks": list(range(28))})
        self.assertFalse(ok)


if __name__ == "__main__":
    unittest.main()
