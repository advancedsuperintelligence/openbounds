"""Unit tests for all OpenBounds deterministic verifiers."""
from itertools import combinations
import os
import random
import sys
import unittest

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
from tools.verify import load_verifier  # noqa: E402


def _make_golomb(k: int, prime: int) -> list[int]:
    """Erdos-Turan construction yields a valid k-mark Golomb ruler for k <= prime."""
    return [2 * prime * i + ((i * i) % prime) for i in range(k)]


def _make_binary_ca(k: int, seed: int = 42) -> list[list[int]]:
    """Deterministic greedy binary covering array CA(N; 3, k, 2)."""
    rng = random.Random(seed)
    rows: list[list[int]] = []
    uncovered = {
        (c1, c2, c3, a, b, c)
        for c1 in range(k)
        for c2 in range(c1 + 1, k)
        for c3 in range(c2 + 1, k)
        for a in (0, 1)
        for b in (0, 1)
        for c in (0, 1)
    }
    while uncovered:
        # Pick a random uncovered triple and align a candidate row to cover many triples.
        best_row = None
        best_gain = -1
        for _ in range(12):
            cand = [rng.randrange(2) for _ in range(k)]
            gain = sum(
                1
                for c1 in range(k)
                for c2 in range(c1 + 1, k)
                for c3 in range(c2 + 1, k)
                if (c1, c2, c3, cand[c1], cand[c2], cand[c3]) in uncovered
            )
            if gain > best_gain:
                best_gain = gain
                best_row = cand
        assert best_row is not None
        rows.append(best_row)
        for c1 in range(k):
            for c2 in range(c1 + 1, k):
                for c3 in range(c2 + 1, k):
                    uncovered.discard((c1, c2, c3, best_row[c1], best_row[c2], best_row[c3]))
    return rows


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

    def test_sidon_2000_and_5000(self):
        for pid, max_n in [("sidon-2000-lower", 2000), ("sidon-5000-lower", 5000)]:
            v = load_verifier(pid)
            ok, score, _ = v({"elements": [1, 2, 4, 8, 13, 21, 31, 45]})
            self.assertTrue(ok)
            self.assertEqual(score, 8)
            for bad in (
                {},
                None,
                {"elements": []},
                {"elements": [True, 2]},
                {"elements": [0, 2]},
                {"elements": [max_n + 1]},
                {"elements": [1, 1]},
                {"elements": [1, 2, 3, 4]},
                {"elements": [1.5]},
            ):
                ok_bad, s_bad, msg = v(bad)
                self.assertFalse(ok_bad, f"{pid} accepted {bad!r}")
                self.assertEqual(s_bad, 0)
                self.assertIsInstance(msg, str)

    def test_golomb_g32_and_g40(self):
        for pid, k, prime in [("golomb-g32-upper", 32, 37), ("golomb-g40-upper", 40, 41)]:
            v = load_verifier(pid)
            ruler = _make_golomb(k, prime)
            ok, score, _ = v({"marks": ruler})
            self.assertTrue(ok)
            self.assertEqual(score, ruler[-1])

            non_zero_start = [m + 1 for m in ruler]
            dup_diff = list(range(k))
            with_bool = [False] + ruler[1:]
            unsorted = list(ruler)
            unsorted[1], unsorted[2] = unsorted[2], unsorted[1]
            for bad in (
                {},
                None,
                {"marks": ruler[:-1]},
                {"marks": non_zero_start},
                {"marks": dup_diff},
                {"marks": with_bool},
                {"marks": unsorted},
                {"marks": ["0"] * k},
            ):
                ok_bad, s_bad, _ = v(bad)
                self.assertFalse(ok_bad, f"{pid} accepted {bad!r}")
                self.assertEqual(s_bad, 0)

    def test_ca_t2_k10_v3(self):
        v = load_verifier("ca-t2-k10-v3-upper")
        rng = random.Random(7)
        rows = []
        unc = {(c1, c2, a, b) for c1 in range(10) for c2 in range(c1 + 1, 10) for a in range(3) for b in range(3)}
        while unc:
            best_r = max(
                ([rng.randrange(3) for _ in range(10)] for _ in range(25)),
                key=lambda cand: sum(1 for c1 in range(10) for c2 in range(c1 + 1, 10) if (c1, c2, cand[c1], cand[c2]) in unc),
            )
            rows.append(best_r)
            for c1 in range(10):
                for c2 in range(c1 + 1, 10):
                    unc.discard((c1, c2, best_r[c1], best_r[c2]))

        ok, score, _ = v({"rows": rows})
        self.assertTrue(ok)
        self.assertEqual(score, len(rows))

        bad_row_len = [rows[0][:-1]] + rows[1:]
        bad_val = [[3] + rows[0][1:]] + rows[1:]
        bad_bool = [[True] + rows[0][1:]] + rows[1:]
        for bad in (
            {},
            None,
            {"rows": []},
            {"rows": rows[:8]},
            {"rows": [[0] * 10] * 10},
            {"rows": bad_row_len},
            {"rows": bad_val},
            {"rows": bad_bool},
        ):
            ok_bad, s_bad, _ = v(bad)
            self.assertFalse(ok_bad, f"ca-t2-k10-v3 accepted {bad!r}")
            self.assertEqual(s_bad, 0)

    def test_ca_t3_k12_v2_and_k20_v2(self):
        for pid, k in [("ca-t3-k12-v2-upper", 12), ("ca-t3-k20-v2-upper", 20)]:
            v = load_verifier(pid)
            rows = _make_binary_ca(k, seed=101 + k)
            ok, score, _ = v({"rows": rows})
            self.assertTrue(ok)
            self.assertEqual(score, len(rows))

            bad_bool = [[True] + rows[0][1:]] + rows[1:]
            bad_val = [[2] + rows[0][1:]] + rows[1:]
            bad_len = [rows[0][:-1]] + rows[1:]
            # Missing all-ones triple on first 3 columns
            missing_111 = [r[:] for r in rows if not (r[0] == 1 and r[1] == 1 and r[2] == 1)]
            for bad in (
                {},
                None,
                {"rows": []},
                {"rows": rows[:7]},
                {"rows": missing_111},
                {"rows": bad_bool},
                {"rows": bad_val},
                {"rows": bad_len},
            ):
                ok_bad, s_bad, _ = v(bad)
                self.assertFalse(ok_bad, f"{pid} accepted {bad!r}")
                self.assertEqual(s_bad, 0)

    def test_apfree_1000(self):
        v = load_verifier("apfree-1000-lower")

        def no_digit2(x: int) -> bool:
            while x:
                if x % 3 == 2:
                    return False
                x //= 3
            return True

        elems = [x + 1 for x in range(1000) if no_digit2(x)]
        ok, score, _ = v({"elements": elems})
        self.assertTrue(ok)
        self.assertEqual(score, len(elems))

        for bad in (
            {},
            None,
            {"elements": []},
            {"elements": [1, 2, 3]},
            {"elements": [10, 20, 30]},
            {"elements": [1, 1]},
            {"elements": [True, 4]},
            {"elements": [0, 2]},
            {"elements": [1001]},
        ):
            ok_bad, s_bad, _ = v(bad)
            self.assertFalse(ok_bad, f"apfree-1000 accepted {bad!r}")
            self.assertEqual(s_bad, 0)

    def test_schur_s6(self):
        v = load_verifier("schur-s6-lower")
        colors = [0]
        for k in range(1, 6):
            colors = colors + [k] * (len(colors) + 1) + colors
        ok, score, _ = v({"colors": colors})
        self.assertTrue(ok)
        self.assertEqual(score, 364)

        for bad in (
            {},
            None,
            {"colors": []},
            {"colors": [0, 0]},  # 1 + 1 = 2
            {"colors": [0, 1, 0, 0]},  # 1 + 3 = 4
            {"colors": [False]},
            {"colors": [6]},
            {"colors": [-1]},
            {"colors": [0] * 5001},
        ):
            ok_bad, s_bad, _ = v(bad)
            self.assertFalse(ok_bad, f"schur-s6 accepted {bad!r}")
            self.assertEqual(s_bad, 0)

    def test_cwcode_n20_d6_w7(self):
        v = load_verifier("cwcode-n20-d6-w7-lower")
        chosen: list[int] = []
        for comb in combinations(range(20), 7):
            m = sum(1 << i for i in comb)
            if all((m ^ prev).bit_count() >= 6 for prev in chosen):
                chosen.append(m)
                if len(chosen) >= 40:
                    break
        cws = [[(m >> i) & 1 for i in range(20)] for m in chosen]
        ok, score, _ = v({"codewords": cws})
        self.assertTrue(ok)
        self.assertEqual(score, 40)

        w7_a = [1] * 7 + [0] * 13
        w7_b = [1] * 6 + [0, 1] + [0] * 12  # distance 2 from w7_a
        w6 = [1] * 6 + [0] * 14
        w7_bool = [True] + [1] * 6 + [0] * 13
        for bad in (
            {},
            None,
            {"codewords": []},
            {"codewords": [w7_a, w7_a]},
            {"codewords": [w7_a, w7_b]},
            {"codewords": [w6]},
            {"codewords": [[1] * 7 + [0] * 12]},  # wrong length 19
            {"codewords": [w7_bool]},
            {"codewords": [[2] + [1] * 5 + [0] * 14]},
        ):
            ok_bad, s_bad, _ = v(bad)
            self.assertFalse(ok_bad, f"cwcode accepted {bad!r}")
            self.assertEqual(s_bad, 0)


if __name__ == "__main__":
    unittest.main()
