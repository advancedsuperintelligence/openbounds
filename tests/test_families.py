"""Tests for OpenBounds' 10,000+ Open Problem Parameter Engine and parameterized verifiers."""
from itertools import combinations
import json
import os
import random
import re
import sys
import tempfile
import unittest

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if ROOT not in sys.path:
    sys.path.insert(0, ROOT)

from tools.generate_frontier_sql import (  # noqa: E402
    generate_frontier_sql,
    iter_frontier_problems,
    resolve_frontier_problem,
)
from tools.verify import load_family_verifier, verify_submission  # noqa: E402
from verifiers import (  # noqa: E402
    addition_chain,
    apfree,
    b3_set,
    binary_code,
    covering_array,
    cwcode,
    dts,
    golomb,
    labs,
    matmul_tensor,
    ramsey,
    sidon,
    sorting_network,
)

ID_RE = re.compile(r"^[a-z0-9][a-z0-9-]{2,63}$")


def _make_golomb(m: int, prime: int) -> list[int]:
    return [2 * prime * i + ((i * i) % prime) for i in range(m)]


def _make_ca(t: int, k: int, v: int, seed: int = 7) -> list[list[int]]:
    rng = random.Random(seed)
    cols_list = list(combinations(range(k), t))
    uncovered = set()
    for cols in cols_list:
        def _enum(idx: int, cur: tuple[int, ...]) -> None:
            if idx == t:
                uncovered.add((cols, cur))
                return
            for sym in range(v):
                _enum(idx + 1, cur + (sym,))
        _enum(0, ())

    rows: list[list[int]] = []
    while uncovered:
        best_r = max(
            ([rng.randrange(v) for _ in range(k)] for _ in range(16)),
            key=lambda cand: sum(
                1 for cols in cols_list if (cols, tuple(cand[c] for c in cols)) in uncovered
            ),
        )
        rows.append(best_r)
        for cols in cols_list:
            uncovered.discard((cols, tuple(best_r[c] for c in cols)))
    return rows


class FrontierEngineTests(unittest.TestCase):
    def test_iter_frontier_problems_scale_and_validity(self):
        with open(os.path.join(ROOT, "problems", "catalog.json"), encoding="utf-8") as f:
            catalog_ids = {p["id"] for p in json.load(f)["problems"]}

        seen_ids: set[str] = set()
        seen_families: set[str] = set()
        problems = list(iter_frontier_problems(skip_catalog=True))
        self.assertGreaterEqual(len(problems), 10000)

        for prob in problems:
            pid = prob["id"]
            self.assertRegex(pid, ID_RE)
            self.assertNotIn(pid, seen_ids, f"duplicate generated id: {pid}")
            self.assertNotIn(pid, catalog_ids, f"generated id overlaps catalog.json: {pid}")
            seen_ids.add(pid)
            seen_families.add(prob["family"])

            self.assertIn(prob["objective"], ("maximize", "minimize"))
            best = prob["current_best"]
            lim = prob["theoretical_limit"]
            self.assertTrue(isinstance(best, int) and not isinstance(best, bool))
            self.assertTrue(isinstance(lim, int) and not isinstance(lim, bool))
            if prob["objective"] == "maximize":
                self.assertGreaterEqual(lim, best, f"{pid}: limit {lim} < best {best}")
            else:
                self.assertLessEqual(lim, best, f"{pid}: limit {lim} > best {best}")

            self.assertGreater(prob["base_points"], 0)
            self.assertGreater(prob["step_points"], 0)
            self.assertGreater(prob["near_miss_k"], 0)
            diff = prob["difficulty"]
            self.assertTrue(isinstance(diff, int) and not isinstance(diff, bool))
            self.assertGreaterEqual(diff, 15)
            self.assertLessEqual(diff, 99)
            self.assertIsInstance(prob["impact"], str)
            self.assertTrue(prob["impact"].strip())
            self.assertIsInstance(prob["description"], str)
            self.assertTrue(prob["description"].strip())
            self.assertIsInstance(prob["params"], dict)
            self.assertEqual(prob["curator"], "advancedsuperintelligence")

        self.assertEqual(
            seen_families,
            {
                "covering-array",
                "constant-weight-code",
                "binary-code",
                "labs",
                "sidon",
                "apfree",
                "b3-set",
                "dts",
                "golomb",
                "ramsey",
                "sorting-network",
                "matmul-tensor",
                "addition-chain",
            },
        )

        # Spot-check O(1) resolver parity across every 97th problem
        for prob in problems[::97]:
            resolved = resolve_frontier_problem(prob["id"])
            self.assertEqual(resolved, prob)

        # Explicit resolver checks for Computing Algorithms families
        for fam_id in (
            "sorting-network-n16-upper",
            "matmul-3x3x3-z-upper",
            "matmul-4x4x4-f2-upper",
            "matmul-4x5x5-z-upper",
            "matmul-5x5x5-z-upper",
            "addition-chain-65537-upper",
            "addition-chain-1000000-upper",
        ):
            resolved = resolve_frontier_problem(fam_id)
            self.assertIsNotNone(resolved, f"failed to resolve {fam_id}")
            self.assertEqual(resolved["field"], "Computing Algorithms")

        # Invalid/out-of-grid IDs return None
        for bad_id in (
            "",
            "unknown-id",
            "labs-n5-upper",
            "sidon-123-lower",
            "ca-t2-k3-v2-upper",
            "ramsey-r25-lower",
            "sorting-network-n7-upper",
            "sorting-network-n17-upper",
            "matmul-5x4x5-z-upper",
            "matmul-3x3x3-f3-upper",
            "addition-chain-99-upper",
        ):
            self.assertIsNone(resolve_frontier_problem(bad_id))

    def test_generate_frontier_sql_chunks(self):
        with tempfile.TemporaryDirectory() as tmpdir:
            total, paths, counts = generate_frontier_sql(output_dir=tmpdir, chunk_size=500)
            self.assertGreaterEqual(total, 10000)
            self.assertEqual(sum(counts.values()), total)
            self.assertGreaterEqual(len(paths), 20)
            for path in paths:
                self.assertTrue(os.path.isfile(path))
                with open(path, encoding="utf-8") as f:
                    lines = [ln for ln in f.read().splitlines() if ln.strip()]
                self.assertGreater(len(lines), 0)
                self.assertLessEqual(len(lines), 500)
                self.assertTrue(all(ln.startswith("INSERT OR IGNORE INTO problems ") for ln in lines))

    def test_all_ten_parameterized_verifiers(self):
        # 1. sidon
        ok, score, _ = sidon.verify({"elements": [1, 2, 4, 8, 13, 21]}, {"N": 200})
        self.assertTrue(ok)
        self.assertEqual(score, 6)
        for bad in ({}, None, {"elements": [1, 2, 3, 4]}, {"elements": [True, 2]}, {"elements": [201]}):
            self.assertFalse(sidon.verify(bad, {"N": 200})[0])

        # 2. golomb
        ruler = _make_golomb(16, 17)
        ok, score, _ = golomb.verify({"marks": ruler}, {"m": 16})
        self.assertTrue(ok)
        self.assertEqual(score, ruler[-1])
        for bad in ({}, None, {"marks": list(range(16))}, {"marks": ruler[:-1]}, {"marks": [False] + ruler[1:]}):
            self.assertFalse(golomb.verify(bad, {"m": 16})[0])

        # 3. labs (cross-check bit-packed formula against naive energy calculation)
        rng = random.Random(99)
        seq = [rng.choice((-1, 1)) for _ in range(42)]
        expected_energy = sum(
            sum(seq[i] * seq[i + k] for i in range(42 - k)) ** 2
            for k in range(1, 42)
        )
        ok, score, _ = labs.verify({"seq": seq}, {"n": 42})
        self.assertTrue(ok)
        self.assertEqual(score, expected_energy)
        for bad in ({}, None, {"seq": [1] * 41}, {"seq": [True] + [1] * 41}, {"seq": [0] + [1] * 41}):
            self.assertFalse(labs.verify(bad, {"n": 42})[0])

        # 4. covering_array (t=2, t=3, t=4)
        for t, k, v in ((2, 6, 3), (3, 6, 2), (4, 6, 2)):
            rows = _make_ca(t, k, v, seed=10 + t + v)
            ok, score, _ = covering_array.verify({"rows": rows}, {"t": t, "k": k, "v": v})
            self.assertTrue(ok)
            self.assertEqual(score, len(rows))
            self.assertFalse(covering_array.verify({"rows": rows[:3]}, {"t": t, "k": k, "v": v})[0])
            self.assertFalse(covering_array.verify({"rows": [[True] + rows[0][1:]] + rows[1:]}, {"t": t, "k": k, "v": v})[0])
            self.assertFalse(covering_array.verify(None, {"t": t, "k": k, "v": v})[0])

        # 5. cwcode
        chosen = []
        for comb in combinations(range(14), 5):
            m = sum(1 << i for i in comb)
            if all((m ^ prev).bit_count() >= 4 for prev in chosen):
                chosen.append(m)
                if len(chosen) >= 20:
                    break
        cws = [[(m >> i) & 1 for i in range(14)] for m in chosen]
        ok, score, _ = cwcode.verify({"codewords": cws}, {"n": 14, "d": 4, "w": 5})
        self.assertTrue(ok)
        self.assertEqual(score, 20)
        self.assertFalse(cwcode.verify({"codewords": [[1] * 5 + [0] * 9, [1] * 4 + [0, 1] + [0] * 8]}, {"n": 14, "d": 4, "w": 5})[0])
        self.assertFalse(cwcode.verify({"codewords": [[True] + [1] * 4 + [0] * 9]}, {"n": 14, "d": 4, "w": 5})[0])

        # 6. binary_code (even-weight code of length 16 has min distance >= 2; Hadamard / parity-check)
        # Construct length-8 extended Hamming codewords of weight 0,4,8 (d=4) padded to 16 bits
        base_code = []
        for x in range(1 << 8):
            if x.bit_count() in (0, 8) or (
                x.bit_count() == 4
                and all((x ^ prev).bit_count() >= 4 for prev in base_code)
            ):
                base_code.append(x)
        bc_cws = [[(x >> i) & 1 for i in range(16)] for x in base_code]
        ok, score, _ = binary_code.verify({"codewords": bc_cws}, {"n": 16, "d": 4})
        self.assertTrue(ok)
        self.assertEqual(score, len(bc_cws))
        self.assertFalse(binary_code.verify({"codewords": [[0] * 16, [1, 0] + [0] * 14]}, {"n": 16, "d": 4})[0])
        self.assertFalse(binary_code.verify({"codewords": [[False] * 16]}, {"n": 16, "d": 4})[0])

        # 7. apfree
        elems_ap = [1, 2, 4, 5, 10, 11, 13, 14]
        ok, score, _ = apfree.verify({"elements": elems_ap}, {"N": 200})
        self.assertTrue(ok)
        self.assertEqual(score, len(elems_ap))
        for bad in ({}, None, {"elements": [1, 2, 3]}, {"elements": [True, 4]}, {"elements": [201]}):
            self.assertFalse(apfree.verify(bad, {"N": 200})[0])

        # 8. b3_set
        powers = [1, 4, 16, 64, 256]
        ok, score, _ = b3_set.verify({"elements": powers}, {"N": 300})
        self.assertTrue(ok)
        self.assertEqual(score, 5)
        for bad in ({}, None, {"elements": [1, 2, 4, 5]}, {"elements": [True, 4]}, {"elements": [301]}):
            self.assertFalse(b3_set.verify(bad, {"N": 300})[0])

        # 9. dts
        rows_dts = [[0, 1, 3], [0, 4, 9], [0, 6, 13]]
        ok, score, _ = dts.verify({"rows": rows_dts}, {"m": 3, "k": 3})
        self.assertTrue(ok)
        self.assertEqual(score, 13)
        for bad in ({}, None, {"rows": [[0, 1, 3], [0, 1, 4], [0, 5, 11]]}, {"rows": [[False, 1, 3], [0, 4, 9], [0, 6, 13]]}):
            self.assertFalse(dts.verify(bad, {"m": 3, "k": 3})[0])

        # 10. ramsey (Paley(17) has no K_4 in either color, valid for R(4, 10))
        qr17 = {(x * x) % 17 for x in range(1, 17)}
        paley17 = [[0 if i == j else (0 if (i - j) % 17 in qr17 else 1) for j in range(17)] for i in range(17)]
        ok, score, _ = ramsey.verify({"n": 17, "edges": paley17}, {"s": 4, "t": 10})
        self.assertTrue(ok)
        self.assertEqual(score, 17)
        self.assertFalse(ramsey.verify({"n": 10, "edges": [[0] * 10 for _ in range(10)]}, {"s": 4, "t": 10})[0])
        self.assertFalse(ramsey.verify({"n": True, "edges": paley17}, {"s": 4, "t": 10})[0])

    def test_verify_submission_resolves_frontier_problems(self):
        # Verify labs-n42-upper (not in catalog.json) via verify_submission()
        prob_labs = resolve_frontier_problem("labs-n42-upper")
        self.assertIsNotNone(prob_labs)
        # Find a low-energy sequence below current_best by deterministic multi-start hill-climb
        rng = random.Random(2026)
        ver_labs = load_family_verifier("labs")
        best_seq = None
        best_e = 10**9
        for _ in range(20):
            cand = [rng.choice((-1, 1)) for _ in range(42)]
            _, cur_e, _ = ver_labs({"seq": cand}, {"n": 42})
            for step in range(400):
                idx = rng.randrange(42)
                cand[idx] = -cand[idx]
                _, nxt_e, _ = ver_labs({"seq": cand}, {"n": 42})
                if nxt_e <= cur_e or (step < 200 and rng.random() < 0.08):
                    cur_e = nxt_e
                else:
                    cand[idx] = -cand[idx]
                if cur_e < best_e:
                    best_e = cur_e
                    best_seq = cand[:]
            if best_e < prob_labs["current_best"]:
                break
        seq = best_seq

        with tempfile.TemporaryDirectory() as tmpdir:
            sub_labs = os.path.join(tmpdir, "labs.json")
            with open(sub_labs, "w", encoding="utf-8") as f:
                json.dump(
                    {
                        "problem_id": "labs-n42-upper",
                        "handle": "advancedsuperintelligence",
                        "witness": {"seq": seq},
                    },
                    f,
                )
            res = verify_submission(sub_labs)
            self.assertTrue(res["ok"], f"labs-n42-upper rejected: {res}")
            self.assertEqual(res["problem_id"], "labs-n42-upper")
            self.assertTrue(res["is_record"])
            self.assertLess(res["score"], prob_labs["current_best"])

            # Verify binarycode-n16-d4-lower (not in catalog.json) via verify_submission()
            prob_bc = resolve_frontier_problem("binarycode-n16-d4-lower")
            self.assertIsNotNone(prob_bc)
            # Build a small valid code (should fail score check since < current_best, verifying end-to-end resolution)
            sub_bc_small = os.path.join(tmpdir, "bc_small.json")
            with open(sub_bc_small, "w", encoding="utf-8") as f:
                json.dump(
                    {
                        "problem_id": "binarycode-n16-d4-lower",
                        "handle": "advancedsuperintelligence",
                        "witness": {"codewords": [[0] * 16, [1] * 4 + [0] * 12]},
                    },
                    f,
                )
            res_small = verify_submission(sub_bc_small)
            self.assertFalse(res_small["ok"])
            self.assertEqual(res_small["score"], 2)
            self.assertEqual(res_small["current_best"], prob_bc["current_best"])

            # Verify binarycode-n16-d4-lower PASSES when beating current_best (e.g. extended Hamming(16, 11, 4) has 2048 codewords!)
            # Construct linear [16, 11, 4] extended Hamming subcode quickly via parity checks on 16 bits -> 2048 codewords
            # Even faster: all even-weight 16-bit vectors with syndrome == 0 under H (5x16 parity check matrix) -> 2048 codewords!
            # Columns of H: (1, col_index) for col_index in 0..15 (16 distinct 5-bit columns with MSB=1)
            codewords_16_4 = []
            for m in range(1 << 16):
                # Check parity == 0 and XOR of active indices == 0 -> distance >= 4!
                if m.bit_count() & 1:
                    continue
                syn = 0
                mm = m
                while mm:
                    lsb = mm & -mm
                    syn ^= lsb.bit_length() - 1
                    mm ^= lsb
                if syn == 0:
                    codewords_16_4.append([(m >> i) & 1 for i in range(16)])
            self.assertEqual(len(codewords_16_4), 2048)

            sub_bc_win = os.path.join(tmpdir, "bc_win.json")
            with open(sub_bc_win, "w", encoding="utf-8") as f:
                json.dump(
                    {
                        "problem_id": "binarycode-n16-d4-lower",
                        "handle": "advancedsuperintelligence",
                        "witness": {"codewords": codewords_16_4},
                    },
                    f,
                )
            res_win = verify_submission(sub_bc_win)
            self.assertTrue(res_win["ok"], f"binarycode-n16-d4-lower rejected: {res_win}")
            self.assertEqual(res_win["score"], 2048)
            self.assertTrue(res_win["is_record"])

    def test_computing_algorithms_verifiers(self):
        # 1. sorting_network (optimal 5-comparator network for n=4)
        sn4 = [[0, 2], [1, 3], [0, 1], [2, 3], [1, 2]]
        ok, score, _ = sorting_network.verify({"comparators": sn4}, {"n": 4})
        self.assertTrue(ok)
        self.assertEqual(score, 5)
        for bad in (
            {},
            None,
            {"comparators": sn4[:-1]},
            {"comparators": [[2, 0], [1, 3], [0, 1], [2, 3], [1, 2]]},
            {"comparators": [[0, 4]] + sn4},
            {"comparators": [[1, 1]] + sn4},
            {"comparators": [[False, 2], [1, 3], [0, 1], [2, 3], [1, 2]]},
            {"comparators": [[0, True], [1, 3], [0, 1], [2, 3], [1, 2]]},
        ):
            self.assertFalse(sorting_network.verify(bad, {"n": 4})[0])

        # Batcher's odd-even mergesort for n=8 (19 comparators) and n=16 (63 comparators)
        def _batcher_oddeven(n: int) -> list[list[int]]:
            comps: list[list[int]] = []

            def _merge(lo: int, cnt: int, step: int) -> None:
                m = step * 2
                if m < cnt:
                    _merge(lo, cnt, m)
                    _merge(lo + step, cnt, m)
                    for i in range(lo + step, lo + cnt - step, m):
                        comps.append([i, i + step])
                else:
                    comps.append([lo, lo + step])

            def _sort(lo: int, cnt: int) -> None:
                if cnt > 1:
                    half = cnt // 2
                    _sort(lo, half)
                    _sort(lo + half, half)
                    _merge(lo, cnt, 1)

            _sort(0, n)
            return comps

        sn8 = _batcher_oddeven(8)
        ok, score, _ = sorting_network.verify({"comparators": sn8}, {"n": 8})
        self.assertTrue(ok)
        self.assertEqual(score, 19)

        sn16 = _batcher_oddeven(16)
        ok, score, _ = sorting_network.verify({"comparators": sn16}, {"n": 16})
        self.assertTrue(ok)
        self.assertEqual(score, 63)

        # 2. matmul_tensor (Strassen's 7-mult 2x2x2 decomposition over Z and F2)
        strassen_factors = [
            [[1, 0, 0, 1], [1, 0, 0, 1], [1, 0, 0, 1]],
            [[0, 0, 1, 1], [1, 0, 0, 0], [0, 0, 1, -1]],
            [[1, 0, 0, 0], [0, 1, 0, -1], [0, 1, 0, 1]],
            [[0, 0, 0, 1], [-1, 0, 1, 0], [1, 0, 1, 0]],
            [[1, 1, 0, 0], [0, 0, 0, 1], [-1, 1, 0, 0]],
            [[-1, 0, 1, 0], [1, 1, 0, 0], [0, 0, 0, 1]],
            [[0, 1, 0, -1], [0, 0, 1, 1], [1, 0, 0, 0]],
        ]
        ok, score, _ = matmul_tensor.verify({"factors": strassen_factors}, {"m": 2, "k": 2, "n": 2, "mod": 0})
        self.assertTrue(ok)
        self.assertEqual(score, 7)

        strassen_f2 = [[[x & 1 for x in vec] for vec in fac] for fac in strassen_factors]
        ok, score, _ = matmul_tensor.verify({"factors": strassen_f2}, {"m": 2, "k": 2, "n": 2, "mod": 2})
        self.assertTrue(ok)
        self.assertEqual(score, 7)

        bad_len_factor = [[[1, 0, 0], [1, 0, 0, 1], [1, 0, 0, 1]]] + strassen_factors[1:]
        bad_bool_factor = [[[True, 0, 0, 1], [1, 0, 0, 1], [1, 0, 0, 1]]] + strassen_factors[1:]
        bad_val_factor = [[[1, 0, 0, 2], [1, 0, 0, 1], [1, 0, 0, 1]]] + strassen_factors[1:]
        for bad in (
            {},
            None,
            {"factors": []},
            {"factors": strassen_factors[:-1]},
            {"factors": bad_len_factor},
            {"factors": bad_bool_factor},
            {"factors": bad_val_factor},
        ):
            self.assertFalse(matmul_tensor.verify(bad, {"m": 2, "k": 2, "n": 2, "mod": 0})[0])
        self.assertFalse(matmul_tensor.verify({"factors": strassen_f2}, {"m": 2, "k": 2, "n": 2, "mod": 1})[0])

        # 3. addition_chain (valid shortest chain for 15 has 5 additions)
        ok, score, _ = addition_chain.verify({"chain": [1, 2, 3, 6, 12, 15]}, {"target": 15})
        self.assertTrue(ok)
        self.assertEqual(score, 5)
        for bad in (
            {},
            None,
            {"chain": []},
            {"chain": [2, 4, 15]},
            {"chain": [1, 2, 3, 6, 12]},
            {"chain": [1, 2, 2, 4, 15]},
            {"chain": [1, 2, 5, 15]},
            {"chain": [True, 2, 3, 6, 12, 15]},
        ):
            self.assertFalse(addition_chain.verify(bad, {"target": 15})[0])

        # End-to-end verify_submission for all 3 Computing Algorithms families
        with tempfile.TemporaryDirectory() as tmpdir:
            cases = [
                ("sorting-network-n8-upper", {"comparators": sn8}, 19),
                ("matmul-2x2x2-z-upper", {"factors": strassen_factors}, 7),
                ("matmul-2x2x2-f2-upper", {"factors": strassen_f2}, 7),
                ("addition-chain-127-upper", {"chain": [1, 2, 3, 6, 7, 14, 28, 31, 62, 124, 127]}, 10),
            ]
            for pid, witness, expected_score in cases:
                sub_path = os.path.join(tmpdir, f"{pid}.json")
                with open(sub_path, "w", encoding="utf-8") as f:
                    json.dump({"problem_id": pid, "handle": "advancedsuperintelligence", "witness": witness}, f)
                res = verify_submission(sub_path)
                self.assertTrue(res["ok"], f"{pid} rejected: {res}")
                self.assertEqual(res["score"], expected_score)
                self.assertTrue(res["is_record"])


if __name__ == "__main__":
    unittest.main()
