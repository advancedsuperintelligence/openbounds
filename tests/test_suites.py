# SPDX-License-Identifier: 0BSD
# Copyright (c) 2026 OpenBounds (@advancedsuperintelligence)
"""Tests for pinned benchmark suites (problems/suites.json) and tools/eval_suite.py."""
from __future__ import annotations

import contextlib
import io
import json
import os
import re
import sys
import tempfile
import unittest
from unittest import mock

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if ROOT not in sys.path:
    sys.path.insert(0, ROOT)

from tools import eval_suite  # noqa: E402
from tools.verify import load_catalog  # noqa: E402

STRASSEN_FACTORS = [
    [[1, 0, 0, 1], [1, 0, 0, 1], [1, 0, 0, 1]],
    [[0, 0, 1, 1], [1, 0, 0, 0], [0, 0, 1, -1]],
    [[1, 0, 0, 0], [0, 1, 0, -1], [0, 1, 0, 1]],
    [[0, 0, 0, 1], [-1, 0, 1, 0], [1, 0, 1, 0]],
    [[1, 1, 0, 0], [0, 0, 0, 1], [-1, 1, 0, 0]],
    [[-1, 0, 1, 0], [1, 1, 0, 0], [0, 0, 0, 1]],
    [[0, 1, 0, -1], [0, 0, 1, 1], [1, 0, 0, 0]],
]


def _batcher_oddeven(n: int) -> list[list[int]]:
    comps: list[list[int]] = []

    def _merge(lo: int, cnt: int, r: int) -> None:
        step = r * 2
        if step < cnt:
            _merge(lo, cnt, step)
            _merge(lo + r, cnt, step)
            for i in range(lo + r, lo + cnt - r, step):
                comps.append([i, i + r])
        else:
            comps.append([lo, lo + r])

    def _sort(lo: int, cnt: int) -> None:
        if cnt > 1:
            half = cnt // 2
            _sort(lo, half)
            _sort(lo + half, half)
            _merge(lo, cnt, 1)

    _sort(0, n)
    return comps


class FakeHttpResponse:
    def __init__(self, payload: dict, status: int = 200):
        self.status = status
        self._raw = json.dumps(payload).encode("utf-8")

    def read(self) -> bytes:
        return self._raw

    def __enter__(self):
        return self

    def __exit__(self, exc_type, exc, tb):
        return False


class SuitesTests(unittest.TestCase):
    def test_suites_schema_counts_uniqueness_and_verifiers(self):
        doc = eval_suite.load_suites()
        self.assertEqual(doc.get("version"), "v2")
        self.assertEqual(doc.get("curator"), "advancedsuperintelligence")

        expected_counts = {
            "openbounds-core-50": 50,
            "openbounds-compute-20": 20,
            "openbounds-comms-20": 20,
            "openbounds-ops-15": 15,
        }
        suites_by_id = {s["id"]: s for s in eval_suite.iter_suites(doc)}
        self.assertEqual(set(suites_by_id.keys()), set(expected_counts.keys()))

        cat = load_catalog()
        catalog_by_id = {p["id"]: p for p in cat["problems"]}

        for suite_id, expected_count in expected_counts.items():
            suite = suites_by_id[suite_id]
            problems = suite["problems"]
            self.assertEqual(len(problems), expected_count, f"{suite_id} count mismatch")

            seen_ids: set[str] = set()
            for entry in problems:
                for req_key in ("id", "field", "family", "objective", "baseline", "target", "weight"):
                    self.assertIn(req_key, entry, f"{suite_id} entry missing {req_key}")

                pid = entry["id"]
                self.assertNotIn(pid, seen_ids, f"duplicate id {pid} in {suite_id}")
                seen_ids.add(pid)

                obj = entry["objective"]
                self.assertIn(obj, ("maximize", "minimize"))
                baseline = entry["baseline"]
                target = entry["target"]
                self.assertGreater(entry["weight"], 0)
                if obj == "maximize":
                    self.assertGreater(target, baseline, f"{suite_id}/{pid}: target <= baseline")
                else:
                    self.assertLess(target, baseline, f"{suite_id}/{pid}: target >= baseline")

                resolved, verify_fn = eval_suite.resolve_problem_and_verifier(pid, catalog_by_id=catalog_by_id)
                self.assertTrue(callable(verify_fn))
                self.assertEqual(resolved["field"], entry["field"], f"{pid} field mismatch")
                self.assertEqual(resolved["family"], entry["family"], f"{pid} family mismatch")
                self.assertEqual(resolved["objective"], obj, f"{pid} objective mismatch")
                self.assertEqual(resolved["current_best"], baseline, f"{pid} baseline mismatch")
                self.assertEqual(resolved["theoretical_limit"], target, f"{pid} target mismatch")

        # Core-50 domain & difficulty balance assertions
        core = suites_by_id["openbounds-core-50"]["problems"]
        core_fields = {p["field"] for p in core}
        self.assertEqual(len(core_fields), 9, f"expected all 9 reviewed domains in core-50, got {sorted(core_fields)}")
        core_fams = {p["family"] for p in core}
        self.assertEqual(len(core_fams), 12, f"expected all 12 reviewed families in core-50, got {sorted(core_fams)}")
        core_tiers = {}
        for p in core:
            t = p.get("tier")
            core_tiers[t] = core_tiers.get(t, 0) + 1
        self.assertEqual(set(core_tiers.keys()), {"Warm-Up", "Tactical", "Frontier", "Grand Challenge"})
        for tier, count in core_tiers.items():
            self.assertGreaterEqual(count, 10, f"tier {tier} underrepresented in core-50: {count}")

        # Specialized suite family checks
        compute_fams = {p["family"] for p in suites_by_id["openbounds-compute-20"]["problems"]}
        self.assertEqual(compute_fams, {"sorting-network", "matmul-tensor", "gate-circuit", "covering-array"})

        comms_fams = {p["family"] for p in suites_by_id["openbounds-comms-20"]["problems"]}
        self.assertEqual(
            comms_fams,
            {"labs", "binary-code", "constant-weight-code", "golomb", "sidon"},
        )

        ops_fams = {p["family"] for p in suites_by_id["openbounds-ops-15"]["problems"]}
        self.assertEqual(ops_fams, {"covering-array", "ramsey", "schur", "capset", "golomb", "sidon"})

    def test_suites_zero_quarantined_problems_and_worker_sync(self):
        with open(os.path.join(ROOT, "worker", "src", "literature.ts"), encoding="utf-8") as f:
            lit_src = f.read()
        block_match = re.search(
            r"export const REVIEWED_CATALOG:\s*Record<string,\s*ReviewedEntry>\s*=\s*\{(.*?)\n\};",
            lit_src,
            re.DOTALL,
        )
        self.assertIsNotNone(block_match, "Could not locate REVIEWED_CATALOG in worker/src/literature.ts")
        reviewed_ids = set(re.findall(r'^\s+"([a-z0-9-]+)":\s*\{', block_match.group(1), re.MULTILINE))
        self.assertEqual(len(reviewed_ids), 116, f"Expected 116 reviewed problems, parsed {len(reviewed_ids)}")

        doc = eval_suite.load_suites()
        quarantined: list[tuple[str, str]] = []
        for suite in eval_suite.iter_suites(doc):
            for entry in suite["problems"]:
                if entry["id"] not in reviewed_ids:
                    quarantined.append((suite["id"], entry["id"]))
        self.assertEqual(quarantined, [], f"Quarantined problem IDs found in suites.json: {quarantined}")

        with open(os.path.join(ROOT, "worker", "src", "index.ts"), encoding="utf-8") as f:
            worker_src = f.read()
        suite_match = re.search(
            r"const PINNED_SUITES_V2:\s*PinnedSuitesManifest\s*=\s*(\{.*?\n\});",
            worker_src,
            re.DOTALL,
        )
        self.assertIsNotNone(suite_match, "Could not locate PINNED_SUITES_V2 in worker/src/index.ts")
        worker_doc = json.loads(suite_match.group(1))
        self.assertEqual(worker_doc.get("version"), doc.get("version"))
        self.assertEqual(set(worker_doc["suites"].keys()), set(doc["suites"].keys()))
        for sid, suite in doc["suites"].items():
            self.assertEqual(
                [p["id"] for p in worker_doc["suites"][sid]["problems"]],
                [p["id"] for p in suite["problems"]],
                f"Worker suite {sid} out of sync with problems/suites.json",
            )

    def test_eval_suite_cli_list(self):
        buf = io.StringIO()
        with mock.patch("urllib.request.urlopen", side_effect=AssertionError("network call forbidden")):
            with contextlib.redirect_stdout(buf):
                rc = eval_suite.main(["--list"])
        self.assertEqual(rc, 0)
        out = buf.getvalue()
        for sid in ("openbounds-core-50", "openbounds-compute-20", "openbounds-comms-20", "openbounds-ops-15"):
            self.assertIn(sid, out)

    def test_eval_suite_offline_scoring_and_zero_network_calls(self):
        sn8 = _batcher_oddeven(8)
        with tempfile.TemporaryDirectory() as tmpdir:
            # 1. Valid raw witness: matmul-2x2x2-z-upper rank 7 (baseline 8, target 4 -> 25.0)
            with open(os.path.join(tmpdir, "matmul-2x2x2-z-upper.json"), "w", encoding="utf-8") as f:
                json.dump({"factors": STRASSEN_FACTORS}, f)

            # 2. Valid envelope witness: sorting-network-n8-upper 19 comparators (baseline 24, target 16 -> 62.5)
            with open(os.path.join(tmpdir, "sorting-network-n8-upper.json"), "w", encoding="utf-8") as f:
                json.dump(
                    {
                        "problem_id": "sorting-network-n8-upper",
                        "handle": "advancedsuperintelligence",
                        "witness": {"comparators": sn8},
                    },
                    f,
                )

            # 3. Invalid witness: gate-aes-sbox8-upper (empty netlist -> 0.0)
            with open(os.path.join(tmpdir, "gate-aes-sbox8-upper.json"), "w", encoding="utf-8") as f:
                json.dump({"gates": []}, f)

            json_out = os.path.join(tmpdir, "report.json")
            buf = io.StringIO()
            with mock.patch("urllib.request.urlopen", side_effect=AssertionError("network call forbidden")):
                with contextlib.redirect_stdout(buf):
                    rc = eval_suite.main(
                        [
                            "--suite",
                            "openbounds-compute-20",
                            "--submissions-dir",
                            tmpdir,
                            "--json-out",
                            json_out,
                        ]
                    )
            self.assertEqual(rc, 0)
            out = buf.getvalue()
            self.assertIn("OpenBounds Suite Score: 4.38 / 100", out)
            self.assertIn("Computing Algorithms", out)

            with open(json_out, encoding="utf-8") as f:
                report = json.load(f)

            self.assertEqual(report["suite_id"], "openbounds-compute-20")
            self.assertEqual(report["problem_count"], 20)
            self.assertEqual(report["submitted_count"], 3)
            self.assertEqual(report["verified_count"], 2)
            self.assertEqual(report["beating_baseline_count"], 2)
            self.assertAlmostEqual(report["suite_score"], (25.0 + 62.5) / 20.0, places=9)
            self.assertAlmostEqual(
                report["domains"]["Computing Algorithms"]["score"],
                (25.0 + 62.5) / 15.0,
                places=9,
            )

            by_id = {r["id"]: r for r in report["results"]}
            self.assertTrue(by_id["matmul-2x2x2-z-upper"]["verified"])
            self.assertEqual(by_id["matmul-2x2x2-z-upper"]["raw_score"], 7)
            self.assertAlmostEqual(by_id["matmul-2x2x2-z-upper"]["normalized_score"], 25.0, places=9)

            self.assertTrue(by_id["sorting-network-n8-upper"]["verified"])
            self.assertEqual(by_id["sorting-network-n8-upper"]["raw_score"], 19)
            self.assertAlmostEqual(by_id["sorting-network-n8-upper"]["normalized_score"], 62.5, places=9)

            self.assertFalse(by_id["gate-aes-sbox8-upper"]["verified"])
            self.assertEqual(by_id["gate-aes-sbox8-upper"]["status"], "invalid")
            self.assertEqual(by_id["gate-aes-sbox8-upper"]["normalized_score"], 0.0)

            self.assertEqual(by_id["ca-t2-k21-v3-upper"]["status"], "missing")
            self.assertEqual(by_id["ca-t2-k21-v3-upper"]["normalized_score"], 0.0)

            # Also verify against openbounds-core-50
            with mock.patch("urllib.request.urlopen", side_effect=AssertionError("network call forbidden")):
                core_report = eval_suite.evaluate_suite("openbounds-core-50", tmpdir)
            self.assertEqual(core_report["problem_count"], 50)
            self.assertEqual(core_report["verified_count"], 2)
            self.assertAlmostEqual(core_report["suite_score"], (25.0 + 62.5) / 50.0, places=9)

    def test_normalize_score_clamping(self):
        self.assertEqual(eval_suite.normalize_score("maximize", 10, 20, 8), 0.0)
        self.assertEqual(eval_suite.normalize_score("maximize", 10, 20, 10), 0.0)
        self.assertAlmostEqual(eval_suite.normalize_score("maximize", 10, 20, 15), 50.0)
        self.assertEqual(eval_suite.normalize_score("maximize", 10, 20, 25), 100.0)

        self.assertEqual(eval_suite.normalize_score("minimize", 24, 16, 30), 0.0)
        self.assertEqual(eval_suite.normalize_score("minimize", 24, 16, 24), 0.0)
        self.assertAlmostEqual(eval_suite.normalize_score("minimize", 24, 16, 20), 50.0)
        self.assertEqual(eval_suite.normalize_score("minimize", 24, 16, 12), 100.0)

    def test_submit_records_requires_attest_and_batches_of_20(self):
        with tempfile.TemporaryDirectory() as tmpdir:
            err_buf = io.StringIO()
            with contextlib.redirect_stderr(err_buf):
                rc = eval_suite.main(
                    [
                        "--suite",
                        "openbounds-compute-20",
                        "--submissions-dir",
                        tmpdir,
                        "--submit-records",
                        "--handle",
                        "advancedsuperintelligence",
                    ]
                )
            self.assertEqual(rc, 2)
            self.assertIn("--cc0-attest", err_buf.getvalue())

            # Create 22 verified mock entries (21 beat live current_best, 1 ties live current_best)
            mock_results = []
            for idx in range(22):
                pid = f"mock-problem-{idx:02d}"
                mock_results.append(
                    {
                        "id": pid,
                        "field": "Computing Algorithms",
                        "family": "matmul-tensor",
                        "objective": "minimize",
                        "baseline": 20,
                        "target": 10,
                        "weight": 1.0,
                        "status": "verified",
                        "verified": True,
                        "raw_score": 12 if idx < 21 else 15,
                        "normalized_score": 80.0 if idx < 21 else 50.0,
                    }
                )
                with open(os.path.join(tmpdir, f"{pid}.json"), "w", encoding="utf-8") as f:
                    json.dump({"problem_id": pid, "factors": [[[1]]]}, f)

            report = {
                "version": "v1",
                "suite_id": "mock-22",
                "title": "Mock 22",
                "problem_count": 22,
                "submitted_count": 22,
                "verified_count": 22,
                "beating_baseline_count": 22,
                "at_target_count": 0,
                "suite_score": 78.636364,
                "domains": {},
                "results": mock_results,
            }

            post_batches = []

            def _fake_urlopen(req, timeout=20):
                if req.get_method() == "GET":
                    pid = req.full_url.rsplit("/", 1)[-1]
                    idx = int(pid.rsplit("-", 1)[-1])
                    live_best = 16 if idx < 21 else 15  # idx 21 ties live best (15) -> skipped
                    return FakeHttpResponse(
                        {"problem": {"id": pid, "objective": "minimize", "current_best": live_best}},
                        status=200,
                    )
                body = json.loads(req.data.decode("utf-8"))
                post_batches.append((req.full_url, body))
                cnt = len(body["items"])
                return FakeHttpResponse({"ok": True, "accepted": cnt, "rejected": 0, "total_points": cnt * 20}, status=200)

            with mock.patch("urllib.request.urlopen", side_effect=_fake_urlopen):
                summary = eval_suite.submit_records_for_report(
                    report,
                    submissions_dir=tmpdir,
                    site="https://example.workers.dev",
                    handle="advancedsuperintelligence",
                    model="test-model",
                )

            self.assertEqual(summary["checked"], 22)
            self.assertEqual(summary["eligible"], 21)
            self.assertEqual(summary["batches"], 2)
            self.assertEqual(summary["accepted"], 21)
            self.assertEqual(summary["rejected"], 0)
            self.assertEqual(summary["total_points"], 420)
            self.assertEqual([len(b[1]["items"]) for b in post_batches], [20, 1])
            for url, body in post_batches:
                self.assertEqual(url, "https://example.workers.dev/api/submit/batch")
                self.assertEqual(body["handle"], "advancedsuperintelligence")
                self.assertEqual(body["model"], "test-model")
                self.assertEqual(body["license_attestation"], "CC0-1.0")
                self.assertTrue(body["clean_room"])


if __name__ == "__main__":
    unittest.main()
