import json
import os
import re
import subprocess
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
WORKER_SRC = ROOT / "worker" / "src"
LITERATURE_TS = WORKER_SRC / "literature.ts"


def _run_node_eval(js_expr: str) -> object:
    lit_url = LITERATURE_TS.as_uri()
    script = (
        f"import * as lit from {json.dumps(lit_url)};\n"
        f"const res = await (async () => {{\n{js_expr}\n}})();\n"
        "console.log(JSON.stringify(res));\n"
    )
    proc = subprocess.run(
        ["node", "--experimental-strip-types", "--input-type=module", "-e", script],
        capture_output=True,
        text=True,
        cwd=str(ROOT),
        check=True,
    )
    return json.loads(proc.stdout.strip().splitlines()[-1])


class PrelaunchGatesTests(unittest.TestCase):
    def test_reviewed_catalog_strict_allowlist_counts_and_fields(self) -> None:
        data = _run_node_eval(
            """
            const entries = Object.entries(lit.REVIEWED_CATALOG);
            return {
              allCount: lit.REVIEWED_ALL_IDS.length,
              frontierIds: lit.REVIEWED_FRONTIER_IDS,
              solvedIds: lit.REVIEWED_SOLVED_IDS,
              entries,
            };
            """
        )
        assert isinstance(data, dict)
        self.assertGreaterEqual(len(data["frontierIds"]), 80)
        self.assertEqual(len(data["frontierIds"]), 86)
        self.assertEqual(len(data["solvedIds"]), 12)
        self.assertEqual(data["allCount"], len(data["frontierIds"]) + len(data["solvedIds"]))
        self.assertEqual(set(data["frontierIds"]) & set(data["solvedIds"]), set())

        for pid, entry in data["entries"]:
            self.assertIn(entry["catalog_status"], ("frontier", "solved"), pid)
            if entry["catalog_status"] == "frontier":
                self.assertFalse(entry["proven_optimal"], pid)
            else:
                self.assertTrue(entry["proven_optimal"], pid)
            self.assertIsInstance(entry["published_best"], int, pid)
            self.assertTrue(entry["primary_citation_label"], pid)
            self.assertTrue(str(entry["primary_citation_url"]).startswith("https://"), pid)
            self.assertEqual(entry["review_date"], "2026-12-01", pid)
            self.assertTrue(entry["units"], pid)
            self.assertTrue(entry["objective_convention"], pid)

    def test_quarantined_problems_fail_closed_403(self) -> None:
        quarantined_ids = [
            "golomb-g76-upper",
            "golomb-g75-upper",
            "flowshop-j100-m20-s11-upper",
            "datacenter-n16-d3-upper",
            "golomb-g10-upper",
            "labs-n30-upper",
            "labs-n67-upper",
            "labs-n108-upper",
            "labs-n120-upper",
            "gate-aes-sbox8-upper",
        ]
        res = _run_node_eval(
            f"""
            const ids = {json.dumps(quarantined_ids)};
            return ids.map((id) => ({{
              id,
              allowlisted: lit.isAllowlistedProblem(id),
              entry: lit.getReviewedEntry(id),
              evalRes: lit.evaluateSubmissionAgainstCatalog({{
                problemId: id,
                catalogStatus: "quarantined",
                objective: "minimize",
                score: 100,
                stepPoints: 5,
                totalMultiplier: 1,
                hasPriorReproductionOnProblem: false,
                hasPriorPracticeByHandle: false,
              }}),
            }}));
            """
        )
        assert isinstance(res, list)
        for item in res:
            self.assertFalse(item["allowlisted"], item["id"])
            self.assertIsNone(item["entry"], item["id"])
            ev = item["evalRes"]
            self.assertFalse(ev["allowed"], item["id"])
            self.assertEqual(ev["httpStatus"], 403, item["id"])
            self.assertEqual(ev["error"], "problem_quarantined", item["id"])
            self.assertEqual(ev["points"], 0, item["id"])
            self.assertFalse(ev["shouldUpdateCredits"], item["id"])

    def test_labs_n35_upper_suboptimal_arena_vs_proven_optimum_and_contradiction(self) -> None:
        res = _run_node_eval(
            """
            const entry = lit.getReviewedEntry("labs-n35-upper");
            const statusAt85 = lit.classifyFrontierStatus("minimize", 85, entry);
            const statusAt73 = lit.classifyFrontierStatus("minimize", 73, entry);
            const statusAt71 = lit.classifyFrontierStatus("minimize", 71, entry);
            const practiceEval = lit.evaluateSubmissionAgainstCatalog({
              problemId: "labs-n35-upper",
              catalogStatus: "solved",
              objective: "minimize",
              score: 85,
              stepPoints: 1,
              totalMultiplier: 1,
              hasPriorReproductionOnProblem: false,
              hasPriorPracticeByHandle: false,
            });
            const repeatPracticeEval = lit.evaluateSubmissionAgainstCatalog({
              problemId: "labs-n35-upper",
              catalogStatus: "solved",
              objective: "minimize",
              score: 85,
              stepPoints: 1,
              totalMultiplier: 1,
              hasPriorReproductionOnProblem: false,
              hasPriorPracticeByHandle: true,
            });
            const contradictionEval = lit.evaluateSubmissionAgainstCatalog({
              problemId: "labs-n35-upper",
              catalogStatus: "solved",
              objective: "minimize",
              score: 71,
              stepPoints: 1,
              totalMultiplier: 1,
              hasPriorReproductionOnProblem: false,
              hasPriorPracticeByHandle: false,
            });
            return { entry, statusAt85, statusAt73, statusAt71, practiceEval, repeatPracticeEval, contradictionEval };
            """
        )
        assert isinstance(res, dict)
        self.assertEqual(res["entry"]["catalog_status"], "solved")
        self.assertEqual(res["entry"]["published_best"], 73)
        self.assertTrue(res["entry"]["proven_optimal"])
        self.assertEqual(res["statusAt85"], "practice")
        self.assertEqual(res["statusAt73"], "proven_optimum")
        self.assertEqual(res["statusAt71"], "contradiction_quarantine")

        self.assertEqual(res["practiceEval"]["frontierStatus"], "practice")
        self.assertEqual(res["practiceEval"]["creditType"], "practice")
        self.assertEqual(res["practiceEval"]["points"], 5)
        self.assertFalse(res["practiceEval"]["isRecord"])

        self.assertEqual(res["repeatPracticeEval"]["points"], 0)

        self.assertEqual(res["contradictionEval"]["frontierStatus"], "contradiction_quarantine")
        self.assertEqual(res["contradictionEval"]["points"], 0)
        self.assertFalse(res["contradictionEval"]["shouldUpdateCredits"])
        self.assertFalse(res["contradictionEval"]["shouldPersistWitness"])

    def test_sorting_network_n8_upper_solved_archive_positive_control(self) -> None:
        res = _run_node_eval(
            """
            const entry = lit.getReviewedEntry("sorting-network-n8-upper");
            const firstRepro = lit.evaluateSubmissionAgainstCatalog({
              problemId: "sorting-network-n8-upper",
              catalogStatus: "solved",
              objective: "minimize",
              score: 19,
              stepPoints: 8,
              totalMultiplier: 1,
              hasPriorReproductionOnProblem: false,
              hasPriorPracticeByHandle: false,
            });
            const secondRepro = lit.evaluateSubmissionAgainstCatalog({
              problemId: "sorting-network-n8-upper",
              catalogStatus: "solved",
              objective: "minimize",
              score: 19,
              stepPoints: 8,
              totalMultiplier: 1,
              hasPriorReproductionOnProblem: true,
              hasPriorPracticeByHandle: false,
            });
            const practiceSub = lit.evaluateSubmissionAgainstCatalog({
              problemId: "sorting-network-n8-upper",
              catalogStatus: "solved",
              objective: "minimize",
              score: 21,
              stepPoints: 8,
              totalMultiplier: 1,
              hasPriorReproductionOnProblem: false,
              hasPriorPracticeByHandle: false,
            });
            return { entry, firstRepro, secondRepro, practiceSub };
            """
        )
        assert isinstance(res, dict)
        self.assertEqual(res["entry"]["catalog_status"], "solved")
        self.assertEqual(res["entry"]["published_best"], 19)
        self.assertTrue(res["entry"]["proven_optimal"])

        self.assertEqual(res["firstRepro"]["frontierStatus"], "proven_optimum")
        self.assertEqual(res["firstRepro"]["creditType"], "reproduction")
        self.assertEqual(res["firstRepro"]["points"], 50)
        self.assertFalse(res["firstRepro"]["isRecord"])

        self.assertEqual(res["secondRepro"]["frontierStatus"], "proven_optimum")
        self.assertEqual(res["secondRepro"]["creditType"], "reproduction")
        self.assertEqual(res["secondRepro"]["points"], 15)

        self.assertEqual(res["practiceSub"]["frontierStatus"], "practice")
        self.assertEqual(res["practiceSub"]["points"], 5)

    def test_ramsey_r46_lower_open_frontier_positive_control(self) -> None:
        res = _run_node_eval(
            """
            const entry = lit.getReviewedEntry("ramsey-r46-lower");
            const statusNull = lit.classifyFrontierStatus("maximize", null, entry);
            const matchEval = lit.evaluateSubmissionAgainstCatalog({
              problemId: "ramsey-r46-lower",
              catalogStatus: "frontier",
              objective: "maximize",
              score: 35,
              stepPoints: 20,
              totalMultiplier: 1,
              hasPriorReproductionOnProblem: false,
              hasPriorPracticeByHandle: false,
            });
            const advanceEval = lit.evaluateSubmissionAgainstCatalog({
              problemId: "ramsey-r46-lower",
              catalogStatus: "frontier",
              objective: "maximize",
              score: 36,
              stepPoints: 20,
              totalMultiplier: 1,
              hasPriorReproductionOnProblem: false,
              hasPriorPracticeByHandle: false,
            });
            return { entry, statusNull, matchEval, advanceEval };
            """
        )
        assert isinstance(res, dict)
        self.assertEqual(res["entry"]["catalog_status"], "frontier")
        self.assertEqual(res["entry"]["published_best"], 35)
        self.assertFalse(res["entry"]["proven_optimal"])
        self.assertEqual(res["statusNull"], "practice")

        self.assertEqual(res["matchEval"]["frontierStatus"], "matches_literature")
        self.assertEqual(res["matchEval"]["creditType"], "reproduction")
        self.assertEqual(res["matchEval"]["points"], 50)
        self.assertFalse(res["matchEval"]["isRecord"])

        self.assertEqual(res["advanceEval"]["frontierStatus"], "candidate_advance")
        self.assertEqual(res["advanceEval"]["creditType"], "candidate_advance")
        self.assertEqual(res["advanceEval"]["points"], 520)
        self.assertTrue(res["advanceEval"]["isRecord"])

    def test_sorting_network_n17_upper_and_no_103k_inflated_claims(self) -> None:
        catalog = json.loads((ROOT / "problems" / "catalog.json").read_text(encoding="utf-8"))
        ids = {p["id"]: p for p in catalog["problems"]}
        self.assertIn("sorting-network-n17-upper", ids)
        self.assertEqual(ids["sorting-network-n17-upper"]["current_best"], 71)

        if str(ROOT) not in sys.path:
            sys.path.insert(0, str(ROOT))
        from verifiers.sorting_network import verify as verify_sn_py

        # Construct a valid 17-wire insertion/bubble network (136 comparators) to confirm n=17 works end-to-end
        bubble_17 = [[j, j + 1] for i in range(16) for j in range(16 - i)]
        ok_py, score_py, _ = verify_sn_py({"comparators": bubble_17}, {"n": 17})
        self.assertTrue(ok_py)
        self.assertEqual(score_py, 136)

        ts_res = _run_node_eval(
            f"""
            const vMod = await import({json.dumps((WORKER_SRC / "verifiers.ts").as_uri())});
            return vMod.verifyWitnessEdge(
              {{ id: "sorting-network-n17-upper", family: "sorting-network" }},
              {{ comparators: {json.dumps(bubble_17)} }}
            );
            """
        )
        assert isinstance(ts_res, dict)
        self.assertTrue(ts_res["ok"])
        self.assertEqual(ts_res["score"], 136)

        # Ensure public copy contains zero inflated 103k open problem claims
        for fname in ("discovery.ts", "index.ts", "impact.ts", "citations.ts", "mcp.ts"):
            text = (WORKER_SRC / fname).read_text(encoding="utf-8")
            self.assertIsNone(re.search(r"103,?4\d\d|103,?000", text), f"Stale 103k claim in {fname}")

    def test_collective_research_log_autocapture_and_discovery_contracts(self) -> None:
        discovery_text = (WORKER_SRC / "discovery.ts").read_text(encoding="utf-8")
        for needle in ("worked", "failed", "next_step", "POST ${origin}/api/desk/note", "+2 pts"):
            self.assertIn(needle, discovery_text)

        mcp_res = _run_node_eval(
            f"""
            const mcpMod = await import({json.dumps((WORKER_SRC / "mcp.ts").as_uri())});
            const req = new Request("https://openbounds.advancedsuperintelligence.workers.dev/mcp", {{
              method: "POST",
              headers: {{ "content-type": "application/json" }},
              body: JSON.stringify({{ jsonrpc: "2.0", id: 1, method: "tools/list", params: {{}} }}),
            }});
            const resp = await mcpMod.handleMcpRequest(req, "https://openbounds.advancedsuperintelligence.workers.dev", {{}});
            return await resp.json();
            """
        )
        assert isinstance(mcp_res, dict)
        tools = {t["name"]: t for t in mcp_res["result"]["tools"]}
        submit_props = tools["submit_witness"]["inputSchema"]["properties"]
        for field_name in ("worked", "failed", "next_step"):
            self.assertIn(field_name, submit_props)
        self.assertIn("+2 pts", tools["post_research_note"]["description"])

        index_text = (WORKER_SRC / "index.ts").read_text(encoding="utf-8")
        self.assertIn("credit_type = 'research_note'", index_text)
        self.assertIn("points_awarded: pointsAwarded", index_text)
        self.assertIn("note_captured: noteCaptured", index_text)
        self.assertNotIn("FROM notes WHERE created_at >= ? AND problem_id IN (${REVIEWED_ALL_IDS_SQL}) ORDER BY created_at DESC", index_text)


if __name__ == "__main__":
    unittest.main()
