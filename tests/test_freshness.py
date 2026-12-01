import contextlib
import io
import json
import sys
import unittest
import urllib.error
from pathlib import Path
from unittest.mock import patch

ROOT = Path(__file__).resolve().parent.parent
TOOLS_DIR = ROOT / "tools"
if str(TOOLS_DIR) not in sys.path:
    sys.path.insert(0, str(TOOLS_DIR))

import check_freshness as cf  # noqa: E402


LITERATURE_TS = ROOT / "worker" / "src" / "literature.ts"


class FreshnessTests(unittest.TestCase):
    def test_parse_literature_ts_reads_all_116_entries(self) -> None:
        catalog = cf.parse_literature_ts(LITERATURE_TS)
        self.assertEqual(len(catalog), 116)

        frontier_count = sum(1 for v in catalog.values() if v["catalog_status"] == "frontier")
        solved_count = sum(1 for v in catalog.values() if v["catalog_status"] == "solved")
        self.assertEqual(frontier_count, 104)
        self.assertEqual(solved_count, 12)

        self.assertEqual(catalog["ramsey-r46-lower"]["published_best"], 35)
        self.assertFalse(catalog["ramsey-r46-lower"]["proven_optimal"])
        self.assertEqual(catalog["ramsey-r3-10-lower"]["published_best"], 39)
        self.assertEqual(catalog["schur-s6-lower"]["published_best"], 538)
        self.assertEqual(catalog["schur-s5-lower"]["published_best"], 160)
        self.assertTrue(catalog["schur-s5-lower"]["proven_optimal"])
        self.assertEqual(catalog["binarycode-n17-d4-lower"]["published_best"], 3072)
        self.assertEqual(catalog["cwcode-n21-d6-w7-lower"]["published_best"], 570)
        self.assertEqual(catalog["ca-t3-k21-v2-upper"]["published_best"], 19)

    def test_leaps_stale_detection_schur_golomb_sorting_capset_and_ramsey_vertex_offset(self) -> None:
        catalog = {
            "schur-s6-lower": {"problem_id": "schur-s6-lower", "catalog_status": "frontier", "published_best": 537, "proven_optimal": False},
            "schur-s5-lower": {"problem_id": "schur-s5-lower", "catalog_status": "solved", "published_best": 160, "proven_optimal": True},
            "capset-n7-lower": {"problem_id": "capset-n7-lower", "catalog_status": "frontier", "published_best": 236, "proven_optimal": False},
            "golomb-g29-upper": {"problem_id": "golomb-g29-upper", "catalog_status": "frontier", "published_best": 623, "proven_optimal": False},
            "sorting-network-n16-upper": {"problem_id": "sorting-network-n16-upper", "catalog_status": "frontier", "published_best": 60, "proven_optimal": False},
            "ramsey-r46-lower": {"problem_id": "ramsey-r46-lower", "catalog_status": "frontier", "published_best": 35, "proven_optimal": False},
            "ramsey-r3-10-lower": {"problem_id": "ramsey-r3-10-lower", "catalog_status": "frontier", "published_best": 39, "proven_optimal": False},
        }
        tree_payload = {
            "tree": [
                # Schur: 538 > 537 -> stale; 160 == 160 -> not stale
                {"path": "certificates/schur/schur-6-lower-537.yml"},
                {"path": "certificates/schur/schur-6-lower-538.yml"},
                {"path": "certificates/schur/schur-5-lower-160.yml"},
                {"path": "certificates/schur/schur-5-upper-160.yml"},
                # Cap set: 240 > 236 -> stale
                {"path": "certificates/cap-set/cap-set-7-lower-240.yml"},
                {"path": "certificates/cap-set/cap-set-7-upper-1458.yml"},
                # Golomb: 620 < 623 -> stale
                {"path": "certificates/golomb-ruler/golomb-ruler-29-upper-620.yml"},
                {"path": "certificates/golomb-ruler/golomb-ruler-29-upper-623.yml"},
                # Sorting network: 59 < 60 -> stale
                {"path": "certificates/sorting-network-size/sorting-network-size-16-upper-59.yml"},
                # Ramsey R-1 vertex conversion:
                # R(4,6) >= 36 => v = 35 == published_best (35) -> NOT stale!
                {"path": "certificates/ramsey/ramsey-4-6-lower-36.yml"},
                {"path": "certificates/ramsey/ramsey-4-6-upper-50.yml"},
                # R(3,10) >= 41 => v = 40 > published_best (39) -> STALE!
                {"path": "certificates/ramsey/ramsey-3-10-lower-40.yml"},
                {"path": "certificates/ramsey/ramsey-3-10-lower-41.yml"},
                {"path": "certificates/ramsey/ramsey-3-10-upper-51.yml"},
            ]
        }
        leaps = cf.parse_leaps_in_bounds_tree(tree_payload)
        report = cf.evaluate_freshness(catalog, leaps_bounds=leaps)

        self.assertEqual(report["checked_count"], 7)
        self.assertEqual(report["stale_count"], 5)
        self.assertEqual(report["newly_optimal_count"], 0)
        stale_ids = {d["problem_id"]: d for d in report["diffs"]}
        self.assertEqual(
            set(stale_ids.keys()),
            {
                "schur-s6-lower",
                "capset-n7-lower",
                "golomb-g29-upper",
                "sorting-network-n16-upper",
                "ramsey-r3-10-lower",
            },
        )
        self.assertNotIn("ramsey-r46-lower", stale_ids)
        self.assertNotIn("schur-s5-lower", stale_ids)
        self.assertEqual(stale_ids["ramsey-r3-10-lower"]["upstream_best"], 40)
        self.assertTrue(stale_ids["schur-s6-lower"]["upstream_url"].endswith("schur-6-lower-538.yml"))

    def test_brouwer_binary_and_cw_stale_and_newly_optimal(self) -> None:
        catalog = {
            "binarycode-n17-d4-lower": {"problem_id": "binarycode-n17-d4-lower", "catalog_status": "frontier", "published_best": 3072, "proven_optimal": False},
            "binarycode-n17-d6-lower": {"problem_id": "binarycode-n17-d6-lower", "catalog_status": "frontier", "published_best": 260, "proven_optimal": False},
            "binarycode-n16-d4-lower": {"problem_id": "binarycode-n16-d4-lower", "catalog_status": "solved", "published_best": 2048, "proven_optimal": True},
            "cwcode-n21-d6-w7-lower": {"problem_id": "cwcode-n21-d6-w7-lower", "catalog_status": "frontier", "published_best": 570, "proven_optimal": False},
            "cwcode-n16-d6-w7-lower": {"problem_id": "cwcode-n16-d6-w7-lower", "catalog_status": "frontier", "published_best": 109, "proven_optimal": False},
        }
        binary_html = """
        <table>
          <tr><th>n</th><th>d=4</th><th>d=6</th></tr>
          <tr><td>16</td><td>2048</td><td>256</td></tr>
          <tr><td>17</td><td>3072</td><td>264-340</td></tr>
        </table>
        """
        cw_html = """
        <p>Bounds on A(n, 6, w)</p>
        <table>
          <tr><th>n\\w</th><th>6</th><th>7</th></tr>
          <tr><td>16</td><td>80-90</td><td>109s</td></tr>
          <tr><td>21</td><td>273g-350</td><td>571Mea-828</td></tr>
        </table>
        """
        b_bin = cf.parse_brouwer_binary_html(binary_html)
        b_cw = cf.parse_brouwer_cw_html(cw_html)
        report = cf.evaluate_freshness(catalog, brouwer_binary=b_bin, brouwer_cw=b_cw)

        self.assertEqual(report["checked_count"], 5)
        self.assertEqual(report["stale_count"], 2)
        self.assertEqual(report["newly_optimal_count"], 2)

        by_id = {d["problem_id"]: d for d in report["diffs"]}
        self.assertNotIn("binarycode-n16-d4-lower", by_id)  # already proven_optimal
        self.assertTrue(by_id["binarycode-n17-d4-lower"]["is_newly_optimal"])
        self.assertFalse(by_id["binarycode-n17-d4-lower"]["is_stale"])
        self.assertTrue(by_id["binarycode-n17-d6-lower"]["is_stale"])
        self.assertFalse(by_id["binarycode-n17-d6-lower"]["is_newly_optimal"])
        self.assertTrue(by_id["cwcode-n21-d6-w7-lower"]["is_stale"])
        self.assertTrue(by_id["cwcode-n16-d6-w7-lower"]["is_newly_optimal"])

    def test_covering_array_stale_and_newly_optimal(self) -> None:
        catalog = {
            "ca-t3-k21-v2-upper": {"problem_id": "ca-t3-k21-v2-upper", "catalog_status": "frontier", "published_best": 19, "proven_optimal": False},
            "ca-t3-k25-v2-upper": {"problem_id": "ca-t3-k25-v2-upper", "catalog_status": "frontier", "published_best": 20, "proven_optimal": False},
        }
        ca_html = """
        <table>
          <tr><th>k</th><th>best N</th><th>lower bound</th><th>gap</th><th>status</th><th>source</th></tr>
          <tr><td>21</td><td>18</td><td>18c</td><td>0</td><td>optimal</td><td>Test 2026</td></tr>
          <tr><td>22 to 26</td><td>20</td><td>18c</td><td>2</td><td>verified</td><td>Test 2025</td></tr>
        </table>
        """
        ca_bounds = cf.parse_covering_array_html(ca_html, t=3, v=2, needed_ks={21, 25})
        report = cf.evaluate_freshness(catalog, ca_bounds=ca_bounds)
        self.assertEqual(report["checked_count"], 2)
        self.assertEqual(report["stale_count"], 1)
        self.assertEqual(report["newly_optimal_count"], 1)
        self.assertEqual(len(report["diffs"]), 1)
        diff = report["diffs"][0]
        self.assertEqual(diff["problem_id"], "ca-t3-k21-v2-upper")
        self.assertTrue(diff["is_stale"])
        self.assertTrue(diff["is_newly_optimal"])
        self.assertEqual(diff["upstream_best"], 18)

    def test_unreachable_host_produces_warning_without_crashing(self) -> None:
        def flaky_fetcher(url: str) -> str:
            if "api.github.com" in url:
                raise urllib.error.URLError("temporary DNS failure")
            if "binary-1.html" in url:
                return "<table><tr><th>n</th><th>d=4</th></tr><tr><td>17</td><td>3072-3276</td></tr></table>"
            if "Andw.html" in url:
                return "<p>Bounds on A(n, 6, w)</p><table><tr><th>n\\w</th><th>7</th></tr><tr><td>21</td><td>570-828</td></tr></table>"
            return "<table><tr><th>k</th><th>best N</th><th>lb</th><th>gap</th><th>status</th></tr></table>"

        report = cf.collect_and_check_freshness(LITERATURE_TS, fetcher=flaky_fetcher)
        self.assertEqual(len(report["warnings"]), 1)
        self.assertIn("leaps-in-bounds", report["warnings"][0])
        self.assertEqual(report["stale_count"], 0)
        self.assertGreater(report["checked_count"], 0)

    def test_cli_flags_json_markdown_and_fail_on_stale(self) -> None:
        clean_report = {
            "checked_count": 10,
            "stale_count": 0,
            "newly_optimal_count": 0,
            "warnings": [],
            "diffs": [],
        }
        stale_report = {
            "checked_count": 10,
            "stale_count": 1,
            "newly_optimal_count": 0,
            "warnings": [],
            "diffs": [
                {
                    "problem_id": "cwcode-n21-d6-w7-lower",
                    "source": "Brouwer Andw.html",
                    "objective": "maximize",
                    "published_best": 570,
                    "upstream_best": 571,
                    "upstream_range": "571..828",
                    "is_stale": True,
                    "is_newly_optimal": False,
                    "upstream_url": cf.BROUWER_CW_URL,
                }
            ],
        }

        with patch.object(cf, "collect_and_check_freshness", return_value=clean_report):
            buf = io.StringIO()
            with contextlib.redirect_stdout(buf):
                rc = cf.main(["--json", "--fail-on-stale"])
            self.assertEqual(rc, 0)
            self.assertEqual(json.loads(buf.getvalue())["stale_count"], 0)

        with patch.object(cf, "collect_and_check_freshness", return_value=stale_report):
            buf = io.StringIO()
            with contextlib.redirect_stdout(buf):
                rc = cf.main(["--markdown", "--fail-on-stale"])
            self.assertEqual(rc, 1)
            out = buf.getvalue()
            self.assertIn("cwcode-n21-d6-w7-lower", out)
            self.assertIn("STALE", out)
            self.assertIn(cf.BROUWER_CW_URL, out)


if __name__ == "__main__":
    unittest.main()
