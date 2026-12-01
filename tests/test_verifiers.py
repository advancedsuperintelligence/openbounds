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

    def test_labs_family(self):
        for pid, n in [("labs-n35-upper", 35), ("labs-n120-upper", 120)]:
            v = load_verifier(pid)
            ones = [1] * n
            expected = (n - 1) * n * (2 * n - 1) // 6
            ok, score, _ = v({"seq": ones})
            self.assertTrue(ok)
            self.assertEqual(score, expected)

            alt = [1 if i % 2 == 0 else -1 for i in range(n)]
            ok_alt, score_alt, _ = v({"seq": alt})
            self.assertTrue(ok_alt)
            self.assertEqual(score_alt, expected)

            for bad in (
                {},
                None,
                {"seq": []},
                {"seq": [1] * (n - 1)},
                {"seq": [1] * (n + 1)},
                {"seq": [True] + [1] * (n - 1)},
                {"seq": [0] + [1] * (n - 1)},
                {"seq": [2] + [1] * (n - 1)},
                {"seq": [1.0] + [1] * (n - 1)},
            ):
                ok_bad, s_bad, _ = v(bad)
                self.assertFalse(ok_bad, f"{pid} accepted {bad!r}")
                self.assertEqual(s_bad, 0)

    def test_sidon_new_tiers(self):
        for pid, max_n in [("sidon-500-lower", 500), ("sidon-25000-lower", 25000)]:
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
            ):
                ok_bad, s_bad, _ = v(bad)
                self.assertFalse(ok_bad, f"{pid} accepted {bad!r}")
                self.assertEqual(s_bad, 0)

    def test_golomb_new_tiers(self):
        for pid, k, prime in [("golomb-g20-upper", 20, 23), ("golomb-g60-upper", 60, 61)]:
            v = load_verifier(pid)
            ruler = _make_golomb(k, prime)
            ok, score, _ = v({"marks": ruler})
            self.assertTrue(ok)
            self.assertEqual(score, ruler[-1])
            for bad in (
                {},
                None,
                {"marks": ruler[:-1]},
                {"marks": [m + 1 for m in ruler]},
                {"marks": list(range(k))},
                {"marks": [False] + ruler[1:]},
            ):
                ok_bad, s_bad, _ = v(bad)
                self.assertFalse(ok_bad, f"{pid} accepted {bad!r}")
                self.assertEqual(s_bad, 0)

    def test_ca_t2_t3_v3_and_t4_v2(self):
        # Test t=2 with v=5, k=50
        v_t2 = load_verifier("ca-t2-k50-v5-upper")
        rng = random.Random(19)
        rows_t2 = [[rng.randrange(5) for _ in range(50)] for _ in range(95)]
        # Ensure coverage deterministically by adding any uncovered pairs
        unc2 = {(c1, c2, a, b) for c1 in range(50) for c2 in range(c1 + 1, 50) for a in range(5) for b in range(5)}
        for r in rows_t2:
            for c1 in range(50):
                for c2 in range(c1 + 1, 50):
                    unc2.discard((c1, c2, r[c1], r[c2]))
        while unc2:
            row = [rng.randrange(5) for _ in range(50)]
            for c1, c2, a, b in list(unc2):
                row[c1] = a
                row[c2] = b
                break
            for c1, c2, a, b in list(unc2):
                if row[c1] == a and row[c2] == b:
                    unc2.discard((c1, c2, a, b))
            rows_t2.append(row)
        ok, score, _ = v_t2({"rows": rows_t2})
        self.assertTrue(ok)
        self.assertEqual(score, len(rows_t2))
        self.assertFalse(v_t2({"rows": [[0] * 50] * 25})[0])

        # Test t=3, v=3, k=8
        v_t3_v3 = load_verifier("ca-t3-k8-v3-upper")
        unc3 = {
            (c1, c2, c3, a, b, c)
            for c1 in range(8)
            for c2 in range(c1 + 1, 8)
            for c3 in range(c2 + 1, 8)
            for a in range(3)
            for b in range(3)
            for c in range(3)
        }
        rows_t3_v3 = []
        while unc3:
            best_r = max(
                ([rng.randrange(3) for _ in range(8)] for _ in range(20)),
                key=lambda cand: sum(
                    1
                    for c1 in range(8)
                    for c2 in range(c1 + 1, 8)
                    for c3 in range(c2 + 1, 8)
                    if (c1, c2, c3, cand[c1], cand[c2], cand[c3]) in unc3
                ),
            )
            rows_t3_v3.append(best_r)
            for c1 in range(8):
                for c2 in range(c1 + 1, 8):
                    for c3 in range(c2 + 1, 8):
                        unc3.discard((c1, c2, c3, best_r[c1], best_r[c2], best_r[c3]))
        ok, score, _ = v_t3_v3({"rows": rows_t3_v3})
        self.assertTrue(ok)
        self.assertEqual(score, len(rows_t3_v3))
        self.assertFalse(v_t3_v3({"rows": rows_t3_v3[:20]})[0])

        # Test t=4, v=2 (k=10, 12, 15)
        for pid, k in [("ca-t4-k10-v2-upper", 10), ("ca-t4-k15-v2-upper", 15)]:
            v_t4 = load_verifier(pid)
            unc4 = {
                (c1, c2, c3, c4, a, b, c, d)
                for c1, c2, c3, c4 in combinations(range(k), 4)
                for a in (0, 1)
                for b in (0, 1)
                for c in (0, 1)
                for d in (0, 1)
            }
            rows4 = []
            cols4 = list(combinations(range(k), 4))
            while unc4:
                best_r = max(
                    ([rng.randrange(2) for _ in range(k)] for _ in range(16)),
                    key=lambda cand: sum(
                        1 for c1, c2, c3, c4 in cols4 if (c1, c2, c3, c4, cand[c1], cand[c2], cand[c3], cand[c4]) in unc4
                    ),
                )
                rows4.append(best_r)
                for c1, c2, c3, c4 in cols4:
                    unc4.discard((c1, c2, c3, c4, best_r[c1], best_r[c2], best_r[c3], best_r[c4]))
            ok, score, _ = v_t4({"rows": rows4})
            self.assertTrue(ok)
            self.assertEqual(score, len(rows4))

            missing_1111 = [r[:] for r in rows4 if not (r[0] == 1 and r[1] == 1 and r[2] == 1 and r[3] == 1)]
            for bad in (
                {},
                None,
                {"rows": rows4[:15]},
                {"rows": missing_1111},
                {"rows": [[True] + rows4[0][1:]] + rows4[1:]},
                {"rows": [[2] + rows4[0][1:]] + rows4[1:]},
                {"rows": [rows4[0][:-1]] + rows4[1:]},
            ):
                ok_bad, s_bad, _ = v_t4(bad)
                self.assertFalse(ok_bad, f"{pid} accepted {bad!r}")
                self.assertEqual(s_bad, 0)

    def test_cwcode_new_tiers(self):
        # Graham-Sloane construction for A(16, 4, 5): weight-5 vectors with sum(i * x_i) mod 16 == 0
        v16 = load_verifier("cwcode-n16-d4-w5-lower")
        gs_cws = []
        for comb in combinations(range(16), 5):
            if sum(comb) % 16 == 0:
                cw = [0] * 16
                for idx in comb:
                    cw[idx] = 1
                gs_cws.append(cw)
        ok, score, _ = v16({"codewords": gs_cws})
        self.assertTrue(ok)
        self.assertGreaterEqual(score, 273)

        bad_pair = [[1] * 5 + [0] * 11, [1] * 4 + [0, 1] + [0] * 10]
        self.assertFalse(v16({"codewords": bad_pair})[0])
        self.assertFalse(v16({"codewords": [[True] + [1] * 4 + [0] * 11]})[0])

        v28 = load_verifier("cwcode-n28-d8-w8-lower")
        cw_a = [1] * 8 + [0] * 20
        cw_b = [0] * 8 + [1] * 8 + [0] * 12
        ok28, score28, _ = v28({"codewords": [cw_a, cw_b]})
        self.assertTrue(ok28)
        self.assertEqual(score28, 2)
        cw_close = [1] * 5 + [0] * 3 + [1] * 3 + [0] * 17  # distance 6 < 8
        self.assertFalse(v28({"codewords": [cw_a, cw_close]})[0])

    def test_apfree_new_tiers(self):
        v = load_verifier("apfree-20000-lower")

        def no_digit2(x: int) -> bool:
            while x:
                if x % 3 == 2:
                    return False
                x //= 3
            return True

        elems = [x + 1 for x in range(20000) if no_digit2(x)]
        ok, score, _ = v({"elements": elems})
        self.assertTrue(ok)
        self.assertEqual(score, len(elems))
        for bad in ({}, None, {"elements": [10, 20, 30]}, {"elements": [True, 4]}, {"elements": [20001]}):
            self.assertFalse(v(bad)[0])

    def test_b3_set_family(self):
        for pid, max_n in [("b3-500-lower", 500), ("b3-20000-lower", 20000)]:
            v = load_verifier(pid)
            powers = [4 ** k for k in range(10) if 4 ** k <= max_n]
            ok, score, _ = v({"elements": powers})
            self.assertTrue(ok)
            self.assertEqual(score, len(powers))
            for bad in (
                {},
                None,
                {"elements": []},
                {"elements": [1, 2, 4, 5]},  # 1 + 4 + 4 == 2 + 2 + 5
                {"elements": [True, 4]},
                {"elements": [0, 4]},
                {"elements": [max_n + 1]},
                {"elements": [1, 1]},
            ):
                ok_bad, s_bad, _ = v(bad)
                self.assertFalse(ok_bad, f"{pid} accepted {bad!r}")
                self.assertEqual(s_bad, 0)

    def test_dts_family(self):
        for pid, m, k in [("dts-m4-k4-upper", 4, 4), ("dts-m8-k5-upper", 8, 5)]:
            v = load_verifier(pid)
            rows = [[0] for _ in range(m)]
            used: set[int] = set()
            while any(len(r) < k for r in rows):
                ri = min((i for i in range(m) if len(rows[i]) < k), key=lambda i: (len(rows[i]), rows[i][-1]))
                r = rows[ri]
                x = r[-1] + 1
                while True:
                    diffs = [x - mark for mark in r]
                    if len(set(diffs)) == len(diffs) and all(d not in used for d in diffs):
                        r.append(x)
                        used.update(diffs)
                        break
                    x += 1
            ok, score, _ = v({"rows": rows})
            self.assertTrue(ok)
            self.assertEqual(score, max(r[-1] for r in rows))

            dup_rows = [r[:] for r in rows]
            dup_rows[1][1] = dup_rows[0][1]  # shared difference
            non_zero = [r[:] for r in rows]
            non_zero[0][0] = 1
            for bad in (
                {},
                None,
                {"rows": rows[:-1]},
                {"rows": [rows[0][:-1]] + rows[1:]},
                {"rows": dup_rows},
                {"rows": non_zero},
                {"rows": [[False] + rows[0][1:]] + rows[1:]},
            ):
                ok_bad, s_bad, _ = v(bad)
                self.assertFalse(ok_bad, f"{pid} accepted {bad!r}")
                self.assertEqual(s_bad, 0)

    def test_schur_new_tiers(self):
        for pid, s in [("schur-s4-lower", 4), ("schur-s7-lower", 7)]:
            v = load_verifier(pid)
            colors = [0]
            for c in range(1, s):
                colors = colors + [c] * (len(colors) + 1) + colors
            ok, score, _ = v({"colors": colors})
            self.assertTrue(ok)
            self.assertEqual(score, (3 ** s - 1) // 2)
            for bad in ({}, None, {"colors": []}, {"colors": [0, 0]}, {"colors": [False]}, {"colors": [s]}):
                self.assertFalse(v(bad)[0])

    def test_ramsey_new_tiers(self):
        # Bipartite K_{7,7} has red = K_{7,7} (triangle-free) and blue = K_7 U K_7 (no blue K_8/K_9)
        n14 = 14
        k77 = [[0 if i == j else (0 if (i < 7) != (j < 7) else 1) for j in range(n14)] for i in range(n14)]
        for pid in ("ramsey-r38-lower", "ramsey-r39-lower"):
            v = load_verifier(pid)
            ok, score, _ = v({"n": n14, "edges": k77})
            self.assertTrue(ok)
            self.assertEqual(score, n14)
            all_red = [[0] * 10 for _ in range(10)]
            all_blue = [[0 if i == j else 1 for j in range(10)] for i in range(10)]
            asym = [r[:] for r in k77]
            asym[0][1] = 0  # k77[0][1] is 1, so set to 0 to break symmetry
            for bad in ({}, None, {"n": 10, "edges": all_red}, {"n": 10, "edges": all_blue}, {"n": 14, "edges": asym}, {"n": True, "edges": k77}):
                self.assertFalse(v(bad)[0], f"{pid} accepted {bad!r}")

        # Paley(17) has no K_4 in either color, so valid for R(4, 5)
        n17 = 17
        qr17 = {(x * x) % 17 for x in range(1, 17)}
        paley17 = [[0 if i == j else (0 if (i - j) % 17 in qr17 else 1) for j in range(n17)] for i in range(n17)]
        v45 = load_verifier("ramsey-r45-lower")
        ok45, score45, _ = v45({"n": n17, "edges": paley17})
        self.assertTrue(ok45)
        self.assertEqual(score45, n17)
        self.assertFalse(v45({"n": 5, "edges": [[0] * 5 for _ in range(5)]})[0])
        self.assertFalse(v45({"n": 5, "edges": [[0 if i == j else 1 for j in range(5)] for i in range(5)]})[0])

    def test_capset_new_tiers(self):
        for pid, dim in [("capset-n5-lower", 5), ("capset-n7-lower", 7), ("capset-n8-lower", 8)]:
            v = load_verifier(pid)
            # {0, 1}^dim is always a valid cap set of size 2^dim
            pts = [[(mask >> k) & 1 for k in range(dim)] for mask in range(1 << dim)]
            ok, score, _ = v({"points": pts})
            self.assertTrue(ok)
            self.assertEqual(score, 1 << dim)
            line = [[0] * dim, [1] * dim, [2] * dim]
            for bad in (
                {},
                None,
                {"points": []},
                {"points": line},
                {"points": [[0] * dim, [0] * dim]},
                {"points": [[True] + [0] * (dim - 1)]},
                {"points": [[3] + [0] * (dim - 1)]},
                {"points": [[0] * (dim - 1)]},
            ):
                self.assertFalse(v(bad)[0], f"{pid} accepted {bad!r}")

    def test_catalog_completeness_and_metadata(self):
        import json

        with open(os.path.join(ROOT, "problems", "catalog.json"), encoding="utf-8") as f:
            cat = json.load(f)
        problems = cat["problems"]
        self.assertGreaterEqual(len(problems), 100)
        for prob in problems:
            self.assertIsInstance(prob.get("impact"), str)
            self.assertTrue(prob["impact"].strip())
            diff = prob.get("difficulty")
            self.assertTrue(isinstance(diff, int) and not isinstance(diff, bool))
            self.assertGreaterEqual(diff, 10)
            self.assertLessEqual(diff, 99)
            v = load_verifier(prob["id"])
            self.assertEqual(v({})[0], False)
            if prob["id"] not in {
                "ramsey-r55-lower",
                "ramsey-r46-lower",
                "schur-s5-lower",
                "sidon-1000-lower",
                "capset-n6-lower",
                "golomb-g28-upper",
            }:
                self.assertEqual(v(None)[0], False)

    def test_gate_circuit_all_8_targets_and_validation(self):
        from verifiers import gate_circuit

        def synth_circuit(n: int, m: int, table: tuple[int, ...]) -> dict:
            gates: list[list[object]] = []
            for i in range(n):
                gates.append(["NOT", i])
            layer = [n + (n - 1), n - 1]
            for b in range(n - 2, -1, -1):
                next_layer = []
                pos_w = b
                neg_w = n + b
                for prefix_w in layer:
                    gates.append(["AND", prefix_w, neg_w])
                    next_layer.append(n + len(gates) - 1)
                    gates.append(["AND", prefix_w, pos_w])
                    next_layer.append(n + len(gates) - 1)
                layer = next_layer
            gates.append(["XOR", 0, 0])
            zero_w = n + len(gates) - 1
            outputs: list[int] = []
            for j in range(m):
                minterms = [layer[x] for x in range(1 << n) if (table[x] >> j) & 1]
                if not minterms:
                    outputs.append(zero_w)
                else:
                    cur = minterms[0]
                    for mw in minterms[1:]:
                        gates.append(["OR", cur, mw])
                        cur = n + len(gates) - 1
                    outputs.append(cur)
            return {"gates": gates, "outputs": outputs}

        self.assertEqual(len(gate_circuit._RAW_TARGETS), 8)
        for pid, (n, m, tbl) in gate_circuit._RAW_TARGETS.items():
            prob_verify = load_verifier(pid)
            witness = synth_circuit(n, m, tbl)
            ok1, score1, msg1 = prob_verify(witness)
            ok2, score2, msg2 = gate_circuit.verify(witness, {"target": pid})
            self.assertTrue(ok1, f"{pid} failed: {msg1}")
            self.assertTrue(ok2, f"{pid} family verifier failed: {msg2}")
            self.assertEqual(score1, len(witness["gates"]))
            self.assertEqual(score2, score1)

            bad_outputs = {"gates": witness["gates"], "outputs": [0] * m}
            self.assertFalse(prob_verify(bad_outputs)[0])
            self.assertFalse(gate_circuit.verify(bad_outputs, {"target": pid})[0])

            for bad in (
                {},
                None,
                {"gates": "bad", "outputs": [0] * m},
                {"gates": [["XOR", 0, 1]] * 2501, "outputs": [0] * m},
                {"gates": [["BADOP", 0, 1]], "outputs": [0] * m},
                {"gates": [["NOT", 0, 1]], "outputs": [0] * m},
                {"gates": [["XOR", 0]], "outputs": [0] * m},
                {"gates": [["NOT", True]], "outputs": [0] * m},
                {"gates": [["XOR", 0, n]], "outputs": [0] * m},
                {"gates": [["NOT", 0]], "outputs": [0] * (m - 1)},
                {"gates": [["NOT", 0]], "outputs": [True] + [0] * (m - 1)},
                {"gates": [["NOT", 0]], "outputs": [n + 1] + [0] * (m - 1)},
            ):
                self.assertFalse(prob_verify(bad)[0], f"{pid} accepted {bad!r}")
                self.assertFalse(gate_circuit.verify(bad, {"target": pid})[0], f"{pid} family accepted {bad!r}")


if __name__ == "__main__":
    unittest.main()
