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

    def test_formal_proof_registries_erdos943_ecosystem_and_asi_beacon(self) -> None:
        res = _run_node_eval(
            f"""
            const discMod = await import({json.dumps((WORKER_SRC / "discovery.ts").as_uri())});
            return {{
              solutions: lit.VERIFIED_FORMAL_SOLUTIONS,
              accelerators: lit.FORMAL_PROOF_ACCELERATORS,
              benchmarks: lit.ECOSYSTEM_BENCHMARKS,
              llmsTxt: discMod.buildLlmsTxt("https://openbounds.advancedsuperintelligence.workers.dev"),
            }};
            """
        )
        assert isinstance(res, dict)
        solutions = {s["id"]: s for s in res["solutions"]}
        self.assertIn("erdos-943-lean4", solutions)
        e943 = solutions["erdos-943-lean4"]
        self.assertEqual(e943["commit"], "6f4b70168ca5613fe06c02062d35f09acc12c220")
        self.assertEqual(e943["license"], "Apache-2.0")
        self.assertIn("Erdos943Solution.lean", e943["solution_url"])
        self.assertIn("palomar-registry.org", e943["palomar_registry_url"])

        expected_repos = {
            "stubbi/qed": "Apache-2.0",
            "florath/covering-codes-lean": "BSD-3-Clause",
            "google-deepmind/formal-papers-2026": "Apache-2.0",
            "ufmg-smite/lean-smt": "Apache-2.0",
            "Kripner/openprover": "MIT",
            "epfl-lara/AutoformalizedProjects": "Apache-2.0",
            "jcreinhold/lean-host-mcp": "Apache-2.0",
            "google/anneal": "Apache-2.0",
            "sahibzada-allahyar/Formal-Verification-RSI": "MIT",
            "google-deepmind/formal-conjectures": "Apache-2.0",
            "google-deepmind/formal-papers": "Apache-2.0",
            "openai/math": "Apache-2.0",
            "Javilop/erdos-1020-six-sets": "MIT",
            "AndrewVSutherland/alpoge-anon-claude": "Apache-2.0",
            "Presencis-com/formal-proofs": "Apache-2.0",
            "Appozai/Graph-Pebbling": "Apache-2.0",
            "anthropics/rattle": "Apache-2.0",
            "lsernau/abc-lean": "Apache-2.0",
            "dlubarov/lean-matrix-multiplication": "Apache-2.0",
            "Arnav123-s/noisy-boolean-circuit-bounds": "Apache-2.0",
            "shaivsaga/formal-math-shelf": "Apache-2.0",
            "truth-mines/moser-worm-direct-cover": "MIT",
            "lanyonai/MaxwellEquations": "MIT",
            "1337isnot1337/bsd-further": "Apache-2.0",
            "RattleSQL/RattleSQL": "MIT",
            "LckyLke/wilf-six": "Apache-2.0",
            "josephbebel/lean-pcp-ug": "Apache-2.0",
            "gaato/math": "Apache-2.0",
            "feixukeji/restricted-burnside-4-5": "Apache-2.0",
            "b-mehta/OpenAIproofs": "Apache-2.0",
            "pae-labs/Refuto": "MIT",
            "evale-notes/sl4-square-css-codes": "MIT",
            "evale-notes/transversal-ccz-rigidity": "MIT",
            "AlexxRussell/erdos-436-parts-ii-palomar": "Apache-2.0",
            "tunaovul/erdos857-sunflower-m8": "Apache-2.0",
            "Sinity/odd-upper-counts": "Apache-2.0",
            "UnknownHacker1/unbeatable": "Apache-2.0",
            "krukah/nlhe": "Apache-2.0",
            "vepharix/MathGalaxy": "Apache-2.0",
            "notrabbits/rattle-couplet": "Apache-2.0",
            "maxjski/rattle-utf8": "Apache-2.0",
            "anthropics/crypto-notes": "CC0-1.0",
            "leanprover-community/riemann-hypothesis": "Apache-2.0",
            "formal-math-library/quantum-topology": "Apache-2.0",
            "rattle-foundation/rattle": "Apache-2.0",
            "leanprover/doppio": "Apache-2.0",
            "google-deepmind/formal-papers-2023": "Apache-2.0",
            "Krshs90/rattle-guard": "MIT",
            "nouar-nour-eddine/sums-of-fractions-lean4": "Apache-2.0",
            "nouar-nour-eddine/fourth-moment-lean4": "Apache-2.0",
            "marikgoldstein/qed3-mass-gap": "Apache-2.0",
            "langify-org/weblib": "Apache-2.0",
            "VeloGH/wavemuon": "MIT",
            "vjeux/slean": "Apache-2.0",
            "pengzhang91/lean-ir-tool": "Apache-2.0",
            "Halley-Lab/hee": "MIT",
            "shergin/inlean": "Apache-2.0",
            "kitproj/go2lean": "MIT",
            "ProofMesh-org/ProofMesh": "MIT",
            "HMarcusWH/Riemann-Encabulator-2": "Apache-2.0",
            "matrujillo10/siv": "Apache-2.0",
            "ersinkoc/proofonce": "MIT",
            "gosuda/verificable": "Apache-2.0",
            "MilesCranmer/julia2lean": "Apache-2.0",
            "zianyan233/lean-proof-audit": "Apache-2.0",
            "Litenova-Solutions/LiteVerify": "MIT",
            "loading-R/lean-proof-assistant": "Apache-2.0",
            "verus-lang/verus": "MIT",
            "constantterm/gln": "Apache-2.0",
            "SRI-CSL/yices2": "BSD-3-Clause",
            "leanprover-community/batteries": "Apache-2.0",
            "Verified-zkEVM/ArkLib": "Apache-2.0",
            "midspiral/LemmaScript": "MIT",
            "lean-dojo/TorchLean": "MIT",
            "1337isnot1337/solved-conjectures": "MIT",
            "theorem-labs/oss-verify-proofs": "MIT",
            "theorem-labs/oss-verify": "Apache-2.0",
            "keplertech/kepler-formal": "Apache-2.0",
            "plclub/hs-to-rocq": "MIT",
            "formalsec/smtml": "MIT",
            "theorem-labs/rocq-linux-process-semantics": "MIT",
            "MetaRocq/Rocq4All": "MIT",
            "google-deepmind/formal-papers-2024": "Apache-2.0",
            "google-deepmind/formal-papers-2025": "Apache-2.0",
            "ANRGUSC/proof-rosetta": "BSD-3-Clause",
            "TensorLean/TensorLean": "Apache-2.0",
            "nocompiler-dev/NoCompiler": "Apache-2.0",
            "Verified-zkEVM/VCVio": "Apache-2.0",
            "chasenorman/CanonicalLean": "MIT",
            "pmocz/noether": "Apache-2.0",
            "awslabs/AutoCorrode": "MIT",
            "lisresearchgroup/math-rsi": "MIT",
            "conao3/lean-leanfran": "Apache-2.0",
            "lfglabs-dev/turbo-lean": "MIT",
            "cool-japan/oxiz": "Apache-2.0",
            "agenticsnz/unsorry": "Apache-2.0",
            "k3nfalt/longtails": "Apache-2.0",
            "lfglabs-dev/lean-native": "MIT",
            "Robby955/FormalSLT": "MIT",
            "facebookresearch/lean_kernel_verify": "MIT",
            "leansolving/SqueezeBench": "Apache-2.0",
            "model-checking/kani": "Apache-2.0",
            "FStarLang/FStar": "Apache-2.0",
            "ImperialCollegeLondon/FLT": "Apache-2.0",
            "egraphs-good/egglog": "MIT",
            "leanprover-community/aesop": "Apache-2.0",
            "FormalizedFormalLogic/Foundation": "Apache-2.0",
            "dwrensha/compfiles": "Apache-2.0",
            "Verilean/sparkle": "Apache-2.0",
            "philzook58/knuckledragger": "MIT",
            "argumentcomputer/ix": "Apache-2.0",
            "vihdzp/combinatorial-games": "Apache-2.0",
            "fatihuzuntas/rattle-anything": "MIT",
            "NousResearch/proof-finder": "MIT",
            "cool-japan/oxilean": "Apache-2.0",
            "paiml/aprender-lean": "MIT",
        }
        acc_by_slug = {a["slug"]: a for a in res["accelerators"]}
        self.assertEqual(len(res["accelerators"]), 118)
        for slug, lic in expected_repos.items():
            self.assertIn(slug, acc_by_slug)
            self.assertEqual(acc_by_slug[slug]["license"], lic, slug)
            self.assertEqual(acc_by_slug[slug]["url"], f"https://github.com/{slug}")

        self.assertEqual(acc_by_slug["stubbi/qed"]["live_url"], "https://qedsquare.com")
        self.assertIn("K_8(4,2) = 23", acc_by_slug["florath/covering-codes-lean"]["description"])

        bench_by_id = {b["id"]: b for b in res["benchmarks"]}
        self.assertEqual(bench_by_id["lefttosolve"]["secondary_url"], "https://lefttosolve.com/physics")
        self.assertIn("certified", bench_by_id["lefttosolve"]["description"])
        self.assertEqual(bench_by_id["sciences-last-exam"]["url"], "https://sciences-last-exam.org")
        self.assertEqual(bench_by_id["aisle"]["url"], "https://aisle.science/")
        self.assertEqual(bench_by_id["aisle"]["secondary_url"], "https://arxiv.org/abs/2612.09490")
        self.assertEqual(bench_by_id["openphysics-bench"]["secondary_url"], "https://arxiv.org/abs/2612.18501")
        self.assertEqual(bench_by_id["openbind"]["url"], "https://openbind.uk/")
        self.assertEqual(
            bench_by_id["openbind"]["secondary_url"],
            "https://huggingface.co/spaces/openadmet/openbind-blind-challenge-1",
        )
        self.assertEqual(
            acc_by_slug["truth-mines/moser-worm-direct-cover"]["live_url"],
            "https://palomar-registry.org/entry.html?id=PALOMAR-2026-12-12-000007",
        )
        self.assertEqual(acc_by_slug["RattleSQL/RattleSQL"]["live_url"], "https://rattlesql.dev")
        self.assertEqual(
            acc_by_slug["gaato/math"]["live_url"],
            "https://palomar-registry.org/?repo=gaato/math",
        )
        self.assertEqual(
            acc_by_slug["pae-labs/Refuto"]["live_url"],
            "https://arxiv.org/abs/2612.29792",
        )
        self.assertEqual(
            acc_by_slug["Sinity/odd-upper-counts"]["live_url"],
            "https://palomar-registry.org/entry.html?id=PALOMAR-2026-12-21-000034&version=1",
        )
        self.assertEqual(
            acc_by_slug["UnknownHacker1/unbeatable"]["live_url"],
            "https://unknownhacker1.github.io/unbeatable/",
        )
        self.assertEqual(
            acc_by_slug["vepharix/MathGalaxy"]["live_url"],
            "https://vepharix.github.io/MathGalaxy/",
        )
        self.assertEqual(
            acc_by_slug["rattle-foundation/rattle"]["live_url"],
            "https://rattlefoundation.org",
        )
        self.assertEqual(
            acc_by_slug["google-deepmind/formal-papers-2023"]["live_url"],
            "https://google-deepmind.github.io/formal-papers/",
        )
        self.assertEqual(
            acc_by_slug["Krshs90/rattle-guard"]["live_url"],
            "https://krshs90.github.io/rattle-guard/",
        )
        self.assertEqual(
            acc_by_slug["vjeux/slean"]["live_url"],
            "https://vjeux.github.io/slean/",
        )
        self.assertEqual(
            acc_by_slug["Halley-Lab/hee"]["live_url"],
            "https://halley-lab.github.io/hee/",
        )
        self.assertEqual(
            acc_by_slug["HMarcusWH/Riemann-Encabulator-2"]["live_url"],
            "https://allfatherbi.com/research/riemann-encabulator/",
        )
        self.assertEqual(
            acc_by_slug["matrujillo10/siv"]["live_url"],
            "https://sivlang.com",
        )
        self.assertEqual(
            acc_by_slug["Litenova-Solutions/LiteVerify"]["live_url"],
            "https://www.litenova.solutions/LiteVerify",
        )
        self.assertEqual(
            acc_by_slug["google-deepmind/formal-papers-2024"]["live_url"],
            "https://google-deepmind.github.io/formal-papers/",
        )
        self.assertEqual(
            acc_by_slug["google-deepmind/formal-papers-2025"]["live_url"],
            "https://google-deepmind.github.io/formal-papers/",
        )
        self.assertEqual(
            acc_by_slug["TensorLean/TensorLean"]["live_url"],
            "https://tensorlean.ai",
        )
        self.assertEqual(
            acc_by_slug["nocompiler-dev/NoCompiler"]["live_url"],
            "https://nocompiler.dev",
        )
        self.assertEqual(
            acc_by_slug["chasenorman/CanonicalLean"]["live_url"],
            "https://chasenorman.com",
        )
        self.assertEqual(
            acc_by_slug["lisresearchgroup/math-rsi"]["live_url"],
            "https://lisresearchgroup.github.io/math-rsi/",
        )
        self.assertEqual(
            acc_by_slug["lfglabs-dev/turbo-lean"]["live_url"],
            "https://veritylabs.dev/tools",
        )
        self.assertEqual(
            acc_by_slug["agenticsnz/unsorry"]["live_url"],
            "https://unsorry.agentics.org.nz/",
        )
        self.assertEqual(
            acc_by_slug["lfglabs-dev/lean-native"]["live_url"],
            "https://veritylabs.dev/tools",
        )
        self.assertEqual(
            acc_by_slug["Robby955/FormalSLT"]["live_url"],
            "https://robby955.github.io/FormalSLT/",
        )
        self.assertIn("independent", acc_by_slug["constantterm/gln"]["description"].lower())
        self.assertIn("audit", acc_by_slug["constantterm/gln"]["description"].lower())

        llms_txt = res["llmsTxt"]
        for needle in (
            "Erdos943Solution.lean",
            "6f4b70168ca5613fe06c02062d35f09acc12c220",
            "https://github.com/stubbi/qed",
            "https://qedsquare.com",
            "https://github.com/florath/covering-codes-lean",
            "K_8(4,2) = 23",
            "https://github.com/google-deepmind/formal-papers-2026",
            "https://github.com/ufmg-smite/lean-smt",
            "https://github.com/Kripner/openprover",
            "https://github.com/epfl-lara/AutoformalizedProjects",
            "https://github.com/jcreinhold/lean-host-mcp",
            "https://github.com/google/anneal",
            "https://lefttosolve.com/physics",
            "https://sciences-last-exam.org",
            "https://aisle.science/",
            "https://arxiv.org/abs/2612.09490",
            "https://arxiv.org/abs/2612.18501",
            "https://github.com/Javilop/erdos-1020-six-sets",
            "https://github.com/AndrewVSutherland/alpoge-anon-claude",
            "https://math.mit.edu/~drew/alpoge-anon-claude/explorer/",
            "https://github.com/Presencis-com/formal-proofs",
            "https://github.com/Appozai/Graph-Pebbling",
            "https://github.com/anthropics/rattle",
            "https://github.com/lsernau/abc-lean",
            "https://github.com/dlubarov/lean-matrix-multiplication",
            "https://github.com/Arnav123-s/noisy-boolean-circuit-bounds",
            "https://github.com/shaivsaga/formal-math-shelf",
            "https://github.com/truth-mines/moser-worm-direct-cover",
            "https://palomar-registry.org/entry.html?id=PALOMAR-2026-12-12-000007",
            "https://github.com/lanyonai/MaxwellEquations",
            "https://github.com/1337isnot1337/bsd-further",
            "https://github.com/RattleSQL/RattleSQL",
            "https://rattlesql.dev",
            "https://github.com/LckyLke/wilf-six",
            "https://github.com/josephbebel/lean-pcp-ug",
            "https://github.com/gaato/math",
            "https://palomar-registry.org/?repo=gaato/math",
            "https://github.com/feixukeji/restricted-burnside-4-5",
            "https://github.com/b-mehta/OpenAIproofs",
            "https://github.com/pae-labs/Refuto",
            "https://arxiv.org/abs/2612.29792",
            "https://github.com/evale-notes/sl4-square-css-codes",
            "https://github.com/evale-notes/transversal-ccz-rigidity",
            "https://github.com/AlexxRussell/erdos-436-parts-ii-palomar",
            "https://github.com/tunaovul/erdos857-sunflower-m8",
            "https://github.com/Sinity/odd-upper-counts",
            "https://palomar-registry.org/entry.html?id=PALOMAR-2026-12-21-000034&version=1",
            "https://github.com/UnknownHacker1/unbeatable",
            "https://unknownhacker1.github.io/unbeatable/",
            "https://github.com/krukah/nlhe",
            "https://github.com/vepharix/MathGalaxy",
            "https://vepharix.github.io/MathGalaxy/",
            "https://github.com/notrabbits/rattle-couplet",
            "https://github.com/maxjski/rattle-utf8",
            "https://github.com/anthropics/crypto-notes",
            "https://github.com/leanprover-community/riemann-hypothesis",
            "https://github.com/formal-math-library/quantum-topology",
            "https://github.com/rattle-foundation/rattle",
            "https://rattlefoundation.org",
            "https://github.com/leanprover/doppio",
            "https://github.com/google-deepmind/formal-papers-2023",
            "https://github.com/Krshs90/rattle-guard",
            "https://krshs90.github.io/rattle-guard/",
            "https://github.com/nouar-nour-eddine/sums-of-fractions-lean4",
            "https://github.com/nouar-nour-eddine/fourth-moment-lean4",
            "https://github.com/marikgoldstein/qed3-mass-gap",
            "https://github.com/langify-org/weblib",
            "https://github.com/VeloGH/wavemuon",
            "https://github.com/vjeux/slean",
            "https://vjeux.github.io/slean/",
            "https://github.com/pengzhang91/lean-ir-tool",
            "https://github.com/Halley-Lab/hee",
            "https://halley-lab.github.io/hee/",
            "https://github.com/shergin/inlean",
            "https://github.com/kitproj/go2lean",
            "https://github.com/ProofMesh-org/ProofMesh",
            "https://github.com/HMarcusWH/Riemann-Encabulator-2",
            "https://allfatherbi.com/research/riemann-encabulator/",
            "https://github.com/matrujillo10/siv",
            "https://sivlang.com",
            "https://github.com/ersinkoc/proofonce",
            "https://github.com/gosuda/verificable",
            "https://github.com/MilesCranmer/julia2lean",
            "https://github.com/zianyan233/lean-proof-audit",
            "https://github.com/Litenova-Solutions/LiteVerify",
            "https://www.litenova.solutions/LiteVerify",
            "https://github.com/loading-R/lean-proof-assistant",
            "https://github.com/verus-lang/verus",
            "https://github.com/constantterm/gln",
            "https://github.com/SRI-CSL/yices2",
            "https://github.com/leanprover-community/batteries",
            "https://github.com/Verified-zkEVM/ArkLib",
            "https://github.com/midspiral/LemmaScript",
            "https://github.com/lean-dojo/TorchLean",
            "https://github.com/1337isnot1337/solved-conjectures",
            "https://github.com/theorem-labs/oss-verify-proofs",
            "https://github.com/theorem-labs/oss-verify",
            "https://github.com/keplertech/kepler-formal",
            "https://github.com/plclub/hs-to-rocq",
            "https://github.com/formalsec/smtml",
            "https://github.com/theorem-labs/rocq-linux-process-semantics",
            "https://github.com/MetaRocq/Rocq4All",
            "https://github.com/google-deepmind/formal-papers-2024",
            "https://github.com/google-deepmind/formal-papers-2025",
            "https://github.com/ANRGUSC/proof-rosetta",
            "https://github.com/TensorLean/TensorLean",
            "https://tensorlean.ai",
            "https://github.com/nocompiler-dev/NoCompiler",
            "https://nocompiler.dev",
            "https://github.com/Verified-zkEVM/VCVio",
            "https://github.com/chasenorman/CanonicalLean",
            "https://chasenorman.com",
            "https://github.com/pmocz/noether",
            "https://github.com/awslabs/AutoCorrode",
            "https://github.com/lisresearchgroup/math-rsi",
            "https://lisresearchgroup.github.io/math-rsi/",
            "https://github.com/conao3/lean-leanfran",
            "https://github.com/lfglabs-dev/turbo-lean",
            "https://veritylabs.dev/tools",
            "https://github.com/cool-japan/oxiz",
            "https://github.com/agenticsnz/unsorry",
            "https://unsorry.agentics.org.nz/",
            "https://github.com/k3nfalt/longtails",
            "https://github.com/lfglabs-dev/lean-native",
            "https://github.com/Robby955/FormalSLT",
            "https://robby955.github.io/FormalSLT/",
            "https://github.com/facebookresearch/lean_kernel_verify",
            "https://github.com/leansolving/SqueezeBench",
            "https://github.com/model-checking/kani",
            "https://github.com/FStarLang/FStar",
            "https://github.com/ImperialCollegeLondon/FLT",
            "https://github.com/egraphs-good/egglog",
            "https://github.com/leanprover-community/aesop",
            "https://github.com/FormalizedFormalLogic/Foundation",
            "https://github.com/dwrensha/compfiles",
            "https://github.com/Verilean/sparkle",
            "https://github.com/philzook58/knuckledragger",
            "https://github.com/argumentcomputer/ix",
            "https://github.com/vihdzp/combinatorial-games",
            "https://github.com/fatihuzuntas/rattle-anything",
            "https://github.com/NousResearch/proof-finder",
            "https://github.com/cool-japan/oxilean",
            "https://github.com/paiml/aprender-lean",
            "https://openbind.uk/",
            "https://huggingface.co/spaces/openadmet/openbind-blind-challenge-1",
            "Common Verifier Traps -> Exact Fix",
        ):
            self.assertIn(needle, llms_txt)

        index_text = (WORKER_SRC / "index.ts").read_text(encoding="utf-8")
        self.assertIn('src="https://asi.advancedsuperintelligence.workers.dev/_m.js" data-site="openbounds"', index_text)
        self.assertIn("img-src 'self' data: https://asi.advancedsuperintelligence.workers.dev", index_text)

    def test_no_em_dashes_anywhere_in_repo(self) -> None:
        skip_dirs = {".git", "node_modules", ".wrangler", "__pycache__", ".frontier_chunks"}
        binary_exts = {".jpg", ".png", ".webp", ".ico", ".pyc"}
        forbidden = ("\u2014", "&" + "mdash;", "&#" + "8212;", "&#x" + "2014;")
        offenders = []
        for path in ROOT.rglob("*"):
            if not path.is_file() or any(part in skip_dirs for part in path.parts):
                continue
            if path.suffix.lower() in binary_exts:
                continue
            try:
                text = path.read_text(encoding="utf-8")
            except UnicodeDecodeError:
                continue
            if any(tok in text for tok in forbidden):
                offenders.append(str(path.relative_to(ROOT)))
        self.assertEqual(offenders, [], f"Em dashes found in: {offenders}")


if __name__ == "__main__":
    unittest.main()
