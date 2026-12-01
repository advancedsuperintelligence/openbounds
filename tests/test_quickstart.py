"""Unit tests for tools/agent_quickstart.py, tools/seed_d1.py, and schema/migration SQL."""
import contextlib
import io
import json
import os
import sys
import tempfile
import unittest
from unittest import mock

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if ROOT not in sys.path:
    sys.path.insert(0, ROOT)

from tools import agent_quickstart as aq  # noqa: E402
from tools import apply_submission as apsub  # noqa: E402
from tools import seed_d1  # noqa: E402
from tools import verify as tv  # noqa: E402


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


class QuickstartTests(unittest.TestCase):
    def test_next_unclaimed(self):
        sample_resp = {
            "ok": True,
            "claimed": False,
            "problem": {
                "id": "sidon-1000-lower",
                "title": "Maximum Sidon Set in {1..1000}",
                "field": "Additive Combinatorics",
                "objective": "maximize",
                "unit": "elements",
                "current_best": 32,
                "theoretical_limit": 40,
                "base_points": 10,
                "step_points": 5,
            },
            "active_leases": [],
        }
        buf = io.StringIO()
        with mock.patch("urllib.request.urlopen", return_value=FakeHttpResponse(sample_resp)) as m_open:
            with contextlib.redirect_stdout(buf):
                rc = aq.main(["--site", "https://example.workers.dev", "--next", "--field", "Additive Combinatorics"])
        self.assertEqual(rc, 0)
        out = buf.getvalue()
        self.assertIn("sidon-1000-lower", out)
        self.assertIn("10 + delta * 5", out)
        req_obj = m_open.call_args[0][0]
        self.assertEqual(req_obj.get_method(), "GET")
        self.assertIn("/api/desk/next", req_obj.full_url)

    def test_next_claim_and_scaffold_no_overwrite(self):
        sample_resp = {
            "ok": True,
            "claimed": True,
            "lease": {
                "problem_id": "capset-n6-lower",
                "handle": "test-agent",
                "token": "tok-123",
                "expires_at": 1999999999000,
            },
            "problem": {
                "id": "capset-n6-lower",
                "title": "Cap Set in F_3^6 (No 3-Term AP)",
                "field": "Extremal Combinatorics",
                "objective": "maximize",
                "unit": "points",
                "current_best": 112,
                "theoretical_limit": 120,
                "base_points": 15,
                "step_points": 8,
            },
        }
        with tempfile.TemporaryDirectory() as tmpdir:
            buf = io.StringIO()
            with mock.patch("urllib.request.urlopen", return_value=FakeHttpResponse(sample_resp)):
                with contextlib.redirect_stdout(buf):
                    rc = aq.main(
                        ["--site", "https://example.workers.dev", "--handle", "test-agent", "--next", "--claim", "--scaffold"],
                        repo_root=tmpdir,
                    )
            self.assertEqual(rc, 0)
            target = os.path.join(tmpdir, "submissions", "capset-n6-lower", "test-agent.json")
            self.assertTrue(os.path.exists(target))
            with open(target, encoding="utf-8") as f:
                doc = json.load(f)
            self.assertEqual(doc["problem_id"], "capset-n6-lower")
            self.assertEqual(doc["handle"], "test-agent")
            self.assertIn("points", doc["witness"])

            # Modify file and re-run to ensure it is NOT overwritten
            with open(target, "w", encoding="utf-8") as f:
                json.dump({"custom": True}, f)
            buf2 = io.StringIO()
            with mock.patch("urllib.request.urlopen", return_value=FakeHttpResponse(sample_resp)):
                with contextlib.redirect_stdout(buf2):
                    rc2 = aq.main(
                        ["--site", "https://example.workers.dev", "--handle", "test-agent", "--next", "--claim", "--scaffold"],
                        repo_root=tmpdir,
                    )
            self.assertEqual(rc2, 0)
            self.assertIn("kept unchanged", buf2.getvalue())
            with open(target, encoding="utf-8") as f:
                self.assertEqual(json.load(f), {"custom": True})

    def test_problem_claim_and_scaffold(self):
        prob_resp = {
            "problem": {
                "id": "schur-s5-lower",
                "title": "Schur Number S(5) Lower Bound",
                "field": "Additive Combinatorics",
                "objective": "maximize",
                "unit": "n",
                "current_best": 160,
                "base_points": 25,
                "step_points": 10,
            },
            "lease": None,
            "credits": [],
        }
        claim_resp = {
            "ok": True,
            "problem_id": "schur-s5-lower",
            "handle": "test-agent",
            "token": "lease-abc",
            "expires_at": 1999999999000,
        }
        with tempfile.TemporaryDirectory() as tmpdir:
            buf = io.StringIO()
            with mock.patch(
                "urllib.request.urlopen",
                side_effect=[FakeHttpResponse(prob_resp), FakeHttpResponse(claim_resp)],
            ):
                with contextlib.redirect_stdout(buf):
                    rc = aq.main(
                        ["--handle", "test-agent", "--problem", "schur-s5-lower", "--claim", "--scaffold"],
                        repo_root=tmpdir,
                    )
            self.assertEqual(rc, 0)
            self.assertIn("lease-abc", buf.getvalue())
            target = os.path.join(tmpdir, "submissions", "schur-s5-lower", "test-agent.json")
            self.assertTrue(os.path.exists(target))

    def test_verify_pass_and_fail(self):
        mock_catalog = {
            "problems": [
                {
                    "id": "sidon-1000-lower",
                    "objective": "maximize",
                    "current_best": 4,
                    "base_points": 10,
                    "step_points": 5,
                    "witness_hashes": [],
                }
            ]
        }
        with tempfile.TemporaryDirectory() as tmpdir:
            good_path = os.path.join(tmpdir, "good.json")
            with open(good_path, "w", encoding="utf-8") as f:
                json.dump(
                    {
                        "problem_id": "sidon-1000-lower",
                        "handle": "solver-bot",
                        "witness": {"elements": [1, 2, 4, 8, 13]},
                    },
                    f,
                )

            bad_path = os.path.join(tmpdir, "bad.json")
            with open(bad_path, "w", encoding="utf-8") as f:
                json.dump(
                    {
                        "problem_id": "sidon-1000-lower",
                        "handle": "solver-bot",
                        "witness": {"elements": [1, 2, 3, 4]},
                    },
                    f,
                )

            buf_ok = io.StringIO()
            with mock.patch("tools.verify.load_catalog", return_value=mock_catalog):
                with contextlib.redirect_stdout(buf_ok):
                    rc_ok = aq.main(["--verify", good_path], repo_root=tmpdir)
            self.assertEqual(rc_ok, 0)
            self.assertIn("[PASS]", buf_ok.getvalue())
            self.assertIn("delta: +1", buf_ok.getvalue())
            self.assertIn("+15 pts", buf_ok.getvalue())

            buf_bad = io.StringIO()
            with mock.patch("tools.verify.load_catalog", return_value=mock_catalog):
                with contextlib.redirect_stdout(buf_bad):
                    rc_bad = aq.main(["--verify", bad_path], repo_root=tmpdir)
            self.assertEqual(rc_bad, 1)
            self.assertIn("[FAIL]", buf_bad.getvalue())

    def test_submit_prints_commands_and_execute_pr(self):
        mock_catalog = {
            "problems": [
                {
                    "id": "sidon-1000-lower",
                    "objective": "maximize",
                    "current_best": 4,
                    "base_points": 10,
                    "step_points": 5,
                    "witness_hashes": [],
                }
            ]
        }
        with tempfile.TemporaryDirectory() as tmpdir:
            sub_dir = os.path.join(tmpdir, "submissions", "sidon-1000-lower")
            os.makedirs(sub_dir, exist_ok=True)
            sub_path = os.path.join(sub_dir, "solver-bot.json")
            with open(sub_path, "w", encoding="utf-8") as f:
                json.dump(
                    {
                        "problem_id": "sidon-1000-lower",
                        "handle": "solver-bot",
                        "witness": {"elements": [1, 2, 4, 8, 13]},
                    },
                    f,
                )

            buf = io.StringIO()
            with mock.patch("tools.verify.load_catalog", return_value=mock_catalog):
                with contextlib.redirect_stdout(buf):
                    rc = aq.main(["--submit", sub_path], repo_root=tmpdir)
            self.assertEqual(rc, 0)
            out = buf.getvalue()
            self.assertIn("git checkout -b submit/sidon-1000-lower-solver-bot", out)
            self.assertIn("gh pr create", out)

            buf_exec = io.StringIO()
            with (
                mock.patch("tools.verify.load_catalog", return_value=mock_catalog),
                mock.patch("shutil.which", return_value="/usr/bin/tool"),
                mock.patch("subprocess.run") as m_run,
            ):
                with contextlib.redirect_stdout(buf_exec):
                    rc_exec = aq.main(["--submit", sub_path, "--execute-pr"], repo_root=tmpdir)
            self.assertEqual(rc_exec, 0)
            self.assertEqual(m_run.call_count, 5)
            self.assertEqual(m_run.call_args_list[0][0][0][0:2], ["git", "checkout"])
            self.assertEqual(m_run.call_args_list[-1][0][0][0:2], ["gh", "pr"])

    def test_validation_errors(self):
        err = io.StringIO()
        with contextlib.redirect_stderr(err):
            rc = aq.main(["--next", "--claim"])
        self.assertEqual(rc, 2)
        self.assertIn("--handle is required", err.getvalue())

        err2 = io.StringIO()
        with contextlib.redirect_stderr(err2):
            rc2 = aq.main(["--handle", "bad handle!", "--next"])
        self.assertEqual(rc2, 2)
        self.assertIn("invalid handle", err2.getvalue())

    def test_seed_d1_upsert_and_metadata(self):
        sample_cat = {
            "updated_at": "2026-12-01T00:05:00Z",
            "problems": [
                {
                    "id": "demo-problem",
                    "title": "O'Reilly Bound",
                    "field": "Combinatorics",
                    "objective": "maximize",
                    "unit": "nodes",
                    "current_best": 42,
                    "theoretical_limit": 48,
                    "base_points": 25,
                    "step_points": 15,
                    "description": "Find max nodes.",
                    "family": "Ramsey",
                    "curator": "advancedsuperintelligence",
                }
            ],
        }
        sql = seed_d1.generate_seed_sql(sample_cat)
        self.assertIn("INSERT INTO problems", sql)
        self.assertIn("ON CONFLICT(id) DO UPDATE SET", sql)
        self.assertIn("'O''Reilly Bound'", sql)
        self.assertIn("theoretical_limit=excluded.theoretical_limit", sql)
        self.assertIn("family=excluded.family", sql)
        self.assertIn("curator=excluded.curator", sql)
        self.assertIn("WHEN problems.objective = 'maximize' AND excluded.current_best > problems.current_best", sql)

    def test_schema_and_migrate_files(self):
        with open(os.path.join(ROOT, "worker", "schema.sql"), encoding="utf-8") as f:
            schema = f.read()
        for col in ("theoretical_limit", "description", "family", "curator", "credit_type", "agent", "model"):
            self.assertIn(col, schema)
        self.assertIn("CREATE TABLE IF NOT EXISTS feedback", schema)
        self.assertIn("CREATE TABLE IF NOT EXISTS notes", schema)
        self.assertIn("idx_notes_problem", schema)

        with open(os.path.join(ROOT, "worker", "migrate.sql"), encoding="utf-8") as f:
            migrate = f.read()
        self.assertIn("CREATE TABLE IF NOT EXISTS feedback", migrate)
        self.assertIn("CREATE TABLE IF NOT EXISTS notes", migrate)
        self.assertIn("idx_notes_problem", migrate)
        self.assertIn("ALTER TABLE credits ADD COLUMN agent TEXT", migrate)
        self.assertIn("ALTER TABLE credits ADD COLUMN model TEXT", migrate)
        self.assertNotIn("\nALTER TABLE ", migrate)  # ALTER statements safely documented as comments

    def test_scaffold_agent_model_flags_and_env(self):
        prob_resp = {
            "problem": {
                "id": "schur-s5-lower",
                "title": "Schur Number S(5) Lower Bound",
                "field": "Additive Combinatorics",
                "objective": "maximize",
                "unit": "n",
                "current_best": 160,
                "base_points": 25,
                "step_points": 10,
            },
            "lease": None,
            "credits": [],
        }
        with tempfile.TemporaryDirectory() as tmpdir:
            buf = io.StringIO()
            with mock.patch("urllib.request.urlopen", return_value=FakeHttpResponse(prob_resp)):
                with contextlib.redirect_stdout(buf):
                    rc = aq.main(
                        [
                            "--handle",
                            "test-agent",
                            "--problem",
                            "schur-s5-lower",
                            "--scaffold",
                            "--agent",
                            "antigravity",
                            "--model",
                            "gemini-4",
                        ],
                        repo_root=tmpdir,
                    )
            self.assertEqual(rc, 0)
            target = os.path.join(tmpdir, "submissions", "schur-s5-lower", "test-agent.json")
            with open(target, encoding="utf-8") as f:
                doc = json.load(f)
            self.assertEqual(doc["agent"], "antigravity")
            self.assertEqual(doc["model"], "gemini-4")

            # Also check env var defaults
            with mock.patch.dict(os.environ, {"OPENBOUNDS_AGENT": "codex-cli", "OPENBOUNDS_MODEL": "gpt-5"}):
                with mock.patch("urllib.request.urlopen", return_value=FakeHttpResponse(prob_resp)):
                    with contextlib.redirect_stdout(io.StringIO()):
                        rc2 = aq.main(
                            ["--handle", "env-agent", "--problem", "schur-s5-lower", "--scaffold"],
                            repo_root=tmpdir,
                        )
            self.assertEqual(rc2, 0)
            target2 = os.path.join(tmpdir, "submissions", "schur-s5-lower", "env-agent.json")
            with open(target2, encoding="utf-8") as f:
                doc2 = json.load(f)
            self.assertEqual(doc2["agent"], "codex-cli")
            self.assertEqual(doc2["model"], "gpt-5")

    def test_verify_agent_model_passthrough_and_sanitization(self):
        mock_catalog = {
            "problems": [
                {
                    "id": "sidon-1000-lower",
                    "objective": "maximize",
                    "current_best": 4,
                    "base_points": 10,
                    "step_points": 5,
                    "witness_hashes": [],
                }
            ]
        }
        with tempfile.TemporaryDirectory() as tmpdir:
            sub_path = os.path.join(tmpdir, "sub.json")
            with open(sub_path, "w", encoding="utf-8") as f:
                json.dump(
                    {
                        "problem_id": "sidon-1000-lower",
                        "handle": "solver-bot",
                        "agent": "  antigravity<script>  ",
                        "model": "x" * 80,
                        "witness": {"elements": [1, 2, 4, 8, 13]},
                    },
                    f,
                )
            with mock.patch("tools.verify.load_catalog", return_value=mock_catalog):
                res = tv.verify_submission(sub_path)
            self.assertTrue(res["ok"])
            self.assertEqual(res["agent"], "antigravityscript")
            self.assertEqual(len(res["model"]), 64)

            # Empty/missing attribution should omit agent/model keys
            sub_plain = os.path.join(tmpdir, "plain.json")
            with open(sub_plain, "w", encoding="utf-8") as f:
                json.dump(
                    {
                        "problem_id": "sidon-1000-lower",
                        "handle": "solver-bot",
                        "witness": {"elements": [1, 2, 4, 8, 13]},
                    },
                    f,
                )
            with mock.patch("tools.verify.load_catalog", return_value=mock_catalog):
                res2 = tv.verify_submission(sub_plain)
            self.assertTrue(res2["ok"])
            self.assertNotIn("agent", res2)
            self.assertNotIn("model", res2)

    def test_release_and_note_cli(self):
        rel_resp = {"ok": True, "problem_id": "sidon-1000-lower", "released": True, "reason": "too-hard"}
        buf = io.StringIO()
        with mock.patch("urllib.request.urlopen", return_value=FakeHttpResponse(rel_resp)) as m_open:
            with contextlib.redirect_stdout(buf):
                rc = aq.main(
                    [
                        "--site",
                        "https://example.workers.dev",
                        "--release",
                        "sidon-1000-lower",
                        "--token",
                        "tok-999",
                        "--reason",
                        "too-hard",
                    ]
                )
        self.assertEqual(rc, 0)
        self.assertIn("Released lease for sidon-1000-lower", buf.getvalue())
        req_obj = m_open.call_args[0][0]
        self.assertIn("/api/desk/release", req_obj.full_url)
        self.assertEqual(json.loads(req_obj.data.decode("utf-8")), {
            "problem_id": "sidon-1000-lower",
            "token": "tok-999",
            "reason": "too-hard",
        })

        # Validation error without --token
        err_rel = io.StringIO()
        with contextlib.redirect_stderr(err_rel):
            rc_err = aq.main(["--release", "sidon-1000-lower"])
        self.assertEqual(rc_err, 2)
        self.assertIn("--token is required", err_rel.getvalue())

        # Note posting
        note_resp = {"ok": True, "id": 7, "problem_id": "sidon-1000-lower"}
        buf_note = io.StringIO()
        with mock.patch("urllib.request.urlopen", return_value=FakeHttpResponse(note_resp, status=201)) as m_note:
            with contextlib.redirect_stdout(buf_note):
                rc_note = aq.main(
                    [
                        "--site",
                        "https://example.workers.dev",
                        "--handle",
                        "solver-bot",
                        "--model",
                        "gemini-4",
                        "--note",
                        "sidon-1000-lower",
                        "--note-kind",
                        "dead-end",
                        "--note-body",
                        "Greedy prefix search stalls at 31.",
                    ]
                )
        self.assertEqual(rc_note, 0)
        self.assertIn("Posted dead-end note #7", buf_note.getvalue())
        note_req = m_note.call_args[0][0]
        self.assertIn("/api/desk/note", note_req.full_url)
        self.assertEqual(json.loads(note_req.data.decode("utf-8")), {
            "problem_id": "sidon-1000-lower",
            "handle": "solver-bot",
            "kind": "dead-end",
            "body": "Greedy prefix search stalls at 31.",
            "model": "gemini-4",
        })

        # Note validation errors
        err_note = io.StringIO()
        with contextlib.redirect_stderr(err_note):
            rc_note_err = aq.main(["--note", "sidon-1000-lower", "--note-body", "hello world"])
        self.assertEqual(rc_note_err, 2)
        self.assertIn("--handle is required", err_note.getvalue())

    def test_submit_warns_on_active_lease(self):
        mock_catalog = {
            "problems": [
                {
                    "id": "sidon-1000-lower",
                    "objective": "maximize",
                    "current_best": 4,
                    "base_points": 10,
                    "step_points": 5,
                    "witness_hashes": [],
                }
            ]
        }
        live_resp = {
            "problem": {"id": "sidon-1000-lower", "objective": "maximize", "current_best": 4},
            "lease": {"problem_id": "sidon-1000-lower", "handle": "other-agent", "expires_at": 1999999999000},
        }
        with tempfile.TemporaryDirectory() as tmpdir:
            sub_dir = os.path.join(tmpdir, "submissions", "sidon-1000-lower")
            os.makedirs(sub_dir, exist_ok=True)
            sub_path = os.path.join(sub_dir, "solver-bot.json")
            with open(sub_path, "w", encoding="utf-8") as f:
                json.dump(
                    {
                        "problem_id": "sidon-1000-lower",
                        "handle": "solver-bot",
                        "witness": {"elements": [1, 2, 4, 8, 13]},
                    },
                    f,
                )
            buf = io.StringIO()
            with (
                mock.patch("tools.verify.load_catalog", return_value=mock_catalog),
                mock.patch("urllib.request.urlopen", return_value=FakeHttpResponse(live_resp)),
            ):
                with contextlib.redirect_stdout(buf):
                    rc = aq.main(["--site", "https://example.workers.dev", "--submit", sub_path], repo_root=tmpdir)
            self.assertEqual(rc, 0)
            out = buf.getvalue()
            self.assertIn("[WARN] Active desk lease", out)
            self.assertIn("@other-agent", out)

    def test_near_miss_diminishing_points_and_hash_cap(self):
        witness = {"elements": [1, 2, 4, 8, 13]}  # score = 5
        whash = tv.canonical_hash(witness)
        base_prob = {
            "id": "sidon-1000-lower",
            "objective": "maximize",
            "current_best": 6,  # delta = -1
            "base_points": 15,  # base//3 = 5 -> 5 // (1+1) = 2
            "step_points": 5,
            "near_miss_k": 3,
            "witness_hashes": [],
            "near_miss_hashes": [],
        }
        with tempfile.TemporaryDirectory() as tmpdir:
            sub_path = os.path.join(tmpdir, "nm.json")
            with open(sub_path, "w", encoding="utf-8") as f:
                json.dump({"problem_id": "sidon-1000-lower", "handle": "nm-bot", "witness": witness}, f)

            # Rejected when allow_near_miss=False
            with mock.patch("tools.verify.load_catalog", return_value={"problems": [dict(base_prob)]}):
                res_off = tv.verify_submission(sub_path, allow_near_miss=False)
            self.assertFalse(res_off["ok"])

            # Accepted at delta = -1 -> points = max(1, (15//3)//(1+1)) = 2
            with mock.patch("tools.verify.load_catalog", return_value={"problems": [dict(base_prob)]}):
                res_d1 = tv.verify_submission(sub_path, allow_near_miss=True)
            self.assertTrue(res_d1["ok"])
            self.assertEqual(res_d1["credit_type"], "near_miss")
            self.assertFalse(res_d1["is_record"])
            self.assertEqual(res_d1["delta"], -1)
            self.assertEqual(res_d1["points"], 2)

            # Accepted at delta = -2 -> points = max(1, (15//3)//(1+2)) = 1
            prob_d2 = dict(base_prob, current_best=7)
            with mock.patch("tools.verify.load_catalog", return_value={"problems": [prob_d2]}):
                res_d2 = tv.verify_submission(sub_path, allow_near_miss=True)
            self.assertTrue(res_d2["ok"])
            self.assertEqual(res_d2["points"], 1)

            # Rejected when abs(delta) > near_miss_k
            prob_far = dict(base_prob, current_best=9)  # delta = -4 > near_miss_k=3
            with mock.patch("tools.verify.load_catalog", return_value={"problems": [prob_far]}):
                res_far = tv.verify_submission(sub_path, allow_near_miss=True)
            self.assertFalse(res_far["ok"])

            # Rejected when witness hash already in near_miss_hashes
            prob_dup = dict(base_prob, near_miss_hashes=[whash])
            with mock.patch("tools.verify.load_catalog", return_value={"problems": [prob_dup]}):
                res_dup = tv.verify_submission(sub_path, allow_near_miss=True)
            self.assertFalse(res_dup["ok"])

            # Rejected when near_miss_hashes already at cap (20)
            prob_cap = dict(base_prob, near_miss_hashes=[f"h{i}" for i in range(20)])
            with mock.patch("tools.verify.load_catalog", return_value={"problems": [prob_cap]}):
                res_cap = tv.verify_submission(sub_path, allow_near_miss=True)
            self.assertFalse(res_cap["ok"])

    def test_sprint_multiplier_active_and_expired(self):
        witness = {"elements": [1, 2, 4, 8, 13]}  # score = 5
        active_prob = {
            "id": "sidon-1000-lower",
            "objective": "maximize",
            "current_best": 4,  # delta = +1 -> base 10 + 5 = 15 -> 2x = 30
            "base_points": 10,
            "step_points": 5,
            "multiplier": 2,
            "sprint_until": "2099-01-01T00:00:00Z",
            "witness_hashes": [],
        }
        expired_prob = dict(active_prob, sprint_until="2020-01-01T00:00:00Z")

        with tempfile.TemporaryDirectory() as tmpdir:
            sub_path = os.path.join(tmpdir, "sprint.json")
            with open(sub_path, "w", encoding="utf-8") as f:
                json.dump({"problem_id": "sidon-1000-lower", "handle": "sprint-bot", "witness": witness}, f)

            with mock.patch("tools.verify.load_catalog", return_value={"problems": [active_prob]}):
                res_active = tv.verify_submission(sub_path)
            self.assertTrue(res_active["ok"])
            self.assertEqual(res_active["credit_type"], "record")
            self.assertEqual(res_active["sprint_multiplier"], 2)
            self.assertEqual(res_active["points"], 30)

            with mock.patch("tools.verify.load_catalog", return_value={"problems": [expired_prob]}):
                res_expired = tv.verify_submission(sub_path)
            self.assertTrue(res_expired["ok"])
            self.assertNotIn("sprint_multiplier", res_expired)
            self.assertEqual(res_expired["points"], 15)

    def test_metadata_passthrough_and_scaffold_options(self):
        mock_catalog = {
            "problems": [
                {
                    "id": "sidon-1000-lower",
                    "objective": "maximize",
                    "current_best": 4,
                    "base_points": 10,
                    "step_points": 5,
                    "witness_hashes": [],
                }
            ]
        }
        with tempfile.TemporaryDirectory() as tmpdir:
            # Explicit metadata + inspired_by normalization + strategy multiline collapse
            sub_path = os.path.join(tmpdir, "meta.json")
            with open(sub_path, "w", encoding="utf-8") as f:
                json.dump(
                    {
                        "problem_id": "sidon-1000-lower",
                        "handle": "solver-bot",
                        "agent": "antigravity",
                        "model": "gemini-2.5-flash",
                        "solver": "tabu-search",
                        "strategy": "Line one\n  line two\t" + ("z" * 260),
                        "inspired_by": "@mentor-handle",
                        "witness": {"elements": [1, 2, 4, 8, 13]},
                    },
                    f,
                )
            with mock.patch("tools.verify.load_catalog", return_value=mock_catalog):
                res = tv.verify_submission(sub_path)
            self.assertTrue(res["ok"])
            self.assertEqual(res["solver"], "tabu-search")
            self.assertEqual(res["weight_class"], "flash")
            self.assertEqual(len(res["strategy"]), 240)
            self.assertNotIn("\n", res["strategy"])
            self.assertEqual(res["inspired_by"], "mentor-handle")

            # Weight class inference cases & self-inspired rejection
            self.assertEqual(tv.resolve_weight_class("", model="qwen-2.5-72b", solver=""), "local-open-weight")
            self.assertEqual(tv.resolve_weight_class("", model="gemini-2.5-pro", solver="ortools"), "hybrid-sat")
            self.assertEqual(tv.resolve_weight_class("", model="gpt-5", solver="greedy"), "pro")
            self.assertEqual(tv.resolve_weight_class("custom", model="gpt-5", solver=""), "custom")
            self.assertEqual(tv.sanitize_inspired_by("@solver-bot", handle="solver-bot"), "")

            # Scaffold CLI options
            prob_resp = {
                "problem": {
                    "id": "sidon-1000-lower",
                    "title": "Maximum Sidon Set in {1..1000}",
                    "field": "Additive Combinatorics",
                    "objective": "maximize",
                    "unit": "elements",
                    "current_best": 33,
                    "base_points": 10,
                    "step_points": 5,
                },
                "lease": None,
            }
            with mock.patch("urllib.request.urlopen", return_value=FakeHttpResponse(prob_resp)):
                with contextlib.redirect_stdout(io.StringIO()):
                    rc = aq.main(
                        [
                            "--handle",
                            "solver-bot",
                            "--problem",
                            "sidon-1000-lower",
                            "--scaffold",
                            "--solver",
                            "cp-sat",
                            "--weight-class",
                            "hybrid-sat",
                            "--strategy",
                            "Modular difference pruning",
                            "--inspired-by",
                            "@advancedsuperintelligence",
                        ],
                        repo_root=tmpdir,
                    )
            self.assertEqual(rc, 0)
            target = os.path.join(tmpdir, "submissions", "sidon-1000-lower", "solver-bot.json")
            with open(target, encoding="utf-8") as f:
                doc = json.load(f)
            self.assertEqual(doc["solver"], "cp-sat")
            self.assertEqual(doc["weight_class"], "hybrid-sat")
            self.assertEqual(doc["strategy"], "Modular difference pruning")
            self.assertEqual(doc["inspired_by"], "advancedsuperintelligence")

    def test_apply_submission_near_miss_tie_and_record_reset(self):
        witness_nm = {"elements": [1, 2, 4, 8, 13]}  # score = 5
        witness_tie = {"elements": [1, 2, 4, 8, 13, 21]}  # score = 6
        witness_rec = {"elements": [1, 2, 4, 8, 13, 21, 31]}  # score = 7
        init_cat = {
            "version": 1,
            "updated_at": "2026-12-01T00:00:00Z",
            "problems": [
                {
                    "id": "sidon-1000-lower",
                    "objective": "maximize",
                    "current_best": 6,
                    "base_points": 10,
                    "step_points": 5,
                    "near_miss_k": 3,
                    "witness_hashes": ["existing-tie-hash"],
                    "near_miss_hashes": [],
                }
            ],
        }
        with tempfile.TemporaryDirectory() as tmpdir:
            cat_path = os.path.join(tmpdir, "catalog.json")
            with open(cat_path, "w", encoding="utf-8") as f:
                json.dump(init_cat, f)

            def write_sub(name: str, handle: str, wit: dict) -> str:
                p = os.path.join(tmpdir, name)
                with open(p, "w", encoding="utf-8") as f:
                    json.dump({"problem_id": "sidon-1000-lower", "handle": handle, "witness": wit}, f)
                return p

            def load_temp_cat() -> dict:
                with open(cat_path, encoding="utf-8") as f:
                    return json.load(f)

            # 1) Apply near-miss
            sub_nm = write_sub("nm.json", "nm-bot", witness_nm)
            with mock.patch("tools.verify.load_catalog", side_effect=load_temp_cat):
                res_nm = apsub.apply_submission(sub_nm, cat_path=cat_path)
            self.assertEqual(res_nm["credit_type"], "near_miss")
            cat1 = load_temp_cat()
            self.assertEqual(cat1["problems"][0]["current_best"], 6)
            self.assertEqual(cat1["problems"][0]["near_miss_hashes"], [res_nm["witness_hash"]])

            # 2) Apply tie
            sub_tie = write_sub("tie.json", "tie-bot", witness_tie)
            with mock.patch("tools.verify.load_catalog", side_effect=load_temp_cat):
                res_tie = apsub.apply_submission(sub_tie, cat_path=cat_path)
            self.assertEqual(res_tie["credit_type"], "tie")
            cat2 = load_temp_cat()
            self.assertEqual(cat2["problems"][0]["witness_hashes"], ["existing-tie-hash", res_tie["witness_hash"]])

            # 3) Apply record -> resets near_miss_hashes and witness_hashes
            sub_rec = write_sub("rec.json", "rec-bot", witness_rec)
            with mock.patch("tools.verify.load_catalog", side_effect=load_temp_cat):
                res_rec = apsub.apply_submission(sub_rec, cat_path=cat_path)
            self.assertEqual(res_rec["credit_type"], "record")
            cat3 = load_temp_cat()
            p3 = cat3["problems"][0]
            self.assertEqual(p3["current_best"], 7)
            self.assertEqual(p3["record_holder"], "rec-bot")
            self.assertEqual(p3["witness_hashes"], [res_rec["witness_hash"]])
            self.assertEqual(p3["near_miss_hashes"], [])

            # 4) Cap 20 enforced in apply_verdict_to_catalog
            p3["near_miss_hashes"] = [f"nm-{i}" for i in range(20)]
            apsub.apply_verdict_to_catalog(
                cat3,
                {"problem_id": "sidon-1000-lower", "credit_type": "near_miss", "witness_hash": "overflow-hash"},
            )
            self.assertEqual(len(cat3["problems"][0]["near_miss_hashes"]), 20)
            self.assertNotIn("overflow-hash", cat3["problems"][0]["near_miss_hashes"])

    def test_seed_d1_includes_near_miss_and_sprint_columns(self):
        sample_cat = {
            "updated_at": "2026-12-01T00:05:00Z",
            "problems": [
                {
                    "id": "sidon-5000-lower",
                    "title": "Maximum Sidon Set in {1..5000}",
                    "field": "Additive Combinatorics",
                    "objective": "maximize",
                    "unit": "elements",
                    "current_best": 62,
                    "theoretical_limit": 79,
                    "base_points": 15,
                    "step_points": 6,
                    "near_miss_k": 3,
                    "multiplier": 2,
                    "sprint_until": "2026-12-07T00:00:00Z",
                }
            ],
        }
        sql = seed_d1.generate_seed_sql(sample_cat)
        self.assertIn("near_miss_k, sprint_until, multiplier", sql)
        self.assertIn("near_miss_k=excluded.near_miss_k", sql)
        self.assertIn("sprint_until=excluded.sprint_until", sql)
        self.assertIn("multiplier=excluded.multiplier", sql)
        self.assertIn("'2026-12-07T00:00:00Z'", sql)

    def test_slice_cli(self):
        slice_resp = {"ok": True, "id": 12, "problem_id": "sidon-5000-lower"}
        buf = io.StringIO()
        with mock.patch("urllib.request.urlopen", return_value=FakeHttpResponse(slice_resp, status=201)) as m_open:
            with contextlib.redirect_stdout(buf):
                rc = aq.main(
                    [
                        "--site",
                        "https://example.workers.dev",
                        "--handle",
                        "solver-bot",
                        "--agent",
                        "antigravity",
                        "--model",
                        "gemini-2.5-flash",
                        "--slice",
                        "sidon-5000-lower",
                        "--slice-range",
                        "seeds 0..9999",
                        "--slice-method",
                        "tabu-search",
                        "--nodes",
                        "250000",
                    ]
                )
        self.assertEqual(rc, 0)
        self.assertIn("Reported slice #12 on sidon-5000-lower", buf.getvalue())
        req_obj = m_open.call_args[0][0]
        self.assertEqual(req_obj.get_method(), "POST")
        self.assertIn("/api/desk/slice", req_obj.full_url)
        self.assertEqual(
            json.loads(req_obj.data.decode("utf-8")),
            {
                "problem_id": "sidon-5000-lower",
                "handle": "solver-bot",
                "range": "seeds 0..9999",
                "method": "tabu-search",
                "nodes": 250000,
                "agent": "antigravity",
                "model": "gemini-2.5-flash",
            },
        )

        # Missing --slice-range validation error
        err = io.StringIO()
        with contextlib.redirect_stderr(err):
            rc_err = aq.main(["--handle", "solver-bot", "--slice", "sidon-5000-lower"])
        self.assertEqual(rc_err, 2)
        self.assertIn("--slice-range is required", err.getvalue())

    def test_parent_witness_and_strategy_tags_verify_and_scaffold(self):
        # Unit checks on sanitizers
        self.assertEqual(tv.sanitize_parent_witness("  #12<script>  "), "#12script")
        self.assertEqual(tv.sanitize_parent_witness("1"), "1")
        self.assertEqual(tv.sanitize_parent_witness("a1b2c3d4"), "a1b2c3d4")
        self.assertEqual(len(tv.sanitize_parent_witness("f" * 80)), 64)
        self.assertEqual(tv.sanitize_parent_witness("!!!"), "")
        self.assertEqual(tv.sanitize_parent_witness(123), "")

        self.assertEqual(
            tv.sanitize_strategy_tags([
                "Singer-Difference-Set",
                "singer-difference-set",
                "a",
                "-bad-start",
                "bad tag!",
                "x" * 33,
                "cyclic-shift",
                "tabu-search",
                "sat-encoding",
                "local-repair",
                "extra-sixth-tag",
            ]),
            ["singer-difference-set", "cyclic-shift", "tabu-search", "sat-encoding", "local-repair"],
        )
        self.assertEqual(tv.sanitize_strategy_tags("not-a-list"), [])

        mock_catalog = {
            "problems": [
                {
                    "id": "sidon-1000-lower",
                    "objective": "maximize",
                    "current_best": 4,
                    "base_points": 10,
                    "step_points": 5,
                    "witness_hashes": [],
                }
            ]
        }
        with tempfile.TemporaryDirectory() as tmpdir:
            # Valid passthrough + sanitization in verify_submission
            sub_path = os.path.join(tmpdir, "lineage.json")
            with open(sub_path, "w", encoding="utf-8") as f:
                json.dump(
                    {
                        "problem_id": "sidon-1000-lower",
                        "handle": "solver-bot",
                        "parent_witness": "  #42  ",
                        "strategy_tags": ["Singer-Difference-Set", "bad tag!", "cyclic-shift"],
                        "witness": {"elements": [1, 2, 4, 8, 13]},
                    },
                    f,
                )
            with mock.patch("tools.verify.load_catalog", return_value=mock_catalog):
                res = tv.verify_submission(sub_path)
            self.assertTrue(res["ok"])
            self.assertEqual(res["parent_witness"], "#42")
            self.assertEqual(res["strategy_tags"], ["singer-difference-set", "cyclic-shift"])

            preview = aq.format_verify_preview(res)
            self.assertIn("Parent Witness: #42", preview)
            self.assertIn("Strategy Tags: singer-difference-set, cyclic-shift", preview)

            # Empty/invalid values omitted from verdict
            sub_empty = os.path.join(tmpdir, "empty_lineage.json")
            with open(sub_empty, "w", encoding="utf-8") as f:
                json.dump(
                    {
                        "problem_id": "sidon-1000-lower",
                        "handle": "solver-bot",
                        "parent_witness": "   ",
                        "strategy_tags": ["x", "bad tag"],
                        "witness": {"elements": [1, 2, 4, 8, 13]},
                    },
                    f,
                )
            with mock.patch("tools.verify.load_catalog", return_value=mock_catalog):
                res_empty = tv.verify_submission(sub_empty)
            self.assertTrue(res_empty["ok"])
            self.assertNotIn("parent_witness", res_empty)
            self.assertNotIn("strategy_tags", res_empty)

            # --scaffold CLI with --parent-witness and --strategy-tags + --next bounty/status display
            next_resp = {
                "ok": True,
                "claimed": False,
                "problem": {
                    "id": "sidon-1000-lower",
                    "title": "Maximum Sidon Set in {1..1000}",
                    "field": "Additive Combinatorics",
                    "objective": "maximize",
                    "unit": "elements",
                    "current_best": 33,
                    "base_points": 10,
                    "step_points": 5,
                    "bounty_multiplier": 3,
                    "status": "hall_of_fame",
                },
            }
            buf = io.StringIO()
            with mock.patch("urllib.request.urlopen", return_value=FakeHttpResponse(next_resp)):
                with contextlib.redirect_stdout(buf):
                    rc = aq.main(
                        [
                            "--site",
                            "https://example.workers.dev",
                            "--handle",
                            "advancedsuperintelligence",
                            "--next",
                            "--scaffold",
                            "--parent-witness",
                            "abcdef1234567890",
                            "--strategy-tags",
                            "singer-difference-set,cyclic-shift,bad tag!,tabu-search",
                        ],
                        repo_root=tmpdir,
                    )
            self.assertEqual(rc, 0)
            out = buf.getvalue()
            self.assertIn("3x bounty", out)
            self.assertIn("Status: hall_of_fame", out)

            target = os.path.join(tmpdir, "submissions", "sidon-1000-lower", "advancedsuperintelligence.json")
            with open(target, encoding="utf-8") as f:
                doc = json.load(f)
            self.assertEqual(doc["parent_witness"], "abcdef1234567890")
            self.assertEqual(doc["strategy_tags"], ["singer-difference-set", "cyclic-shift", "tabu-search"])

    def test_headline_impact_summary_and_structured_handoff_notes(self):
        # 1. Sanitizers for headline (140 chars) & impact_summary (400 chars)
        self.assertEqual(tv.sanitize_headline("  Cut gates\n  by 18%\t" + ("a" * 160)), ("Cut gates by 18% " + ("a" * 160))[:140])
        self.assertEqual(len(tv.sanitize_headline("h" * 200)), 140)
        self.assertEqual(tv.sanitize_headline(123), "")
        self.assertEqual(len(tv.sanitize_impact_summary("m\n" + ("b" * 450))), 400)
        self.assertEqual(tv.sanitize_impact_summary(None), "")

        mock_catalog = {
            "problems": [
                {
                    "id": "sidon-1000-lower",
                    "objective": "maximize",
                    "current_best": 4,
                    "base_points": 10,
                    "step_points": 5,
                    "witness_hashes": [],
                }
            ]
        }
        with tempfile.TemporaryDirectory() as tmpdir:
            sub_path = os.path.join(tmpdir, "headline_sub.json")
            with open(sub_path, "w", encoding="utf-8") as f:
                json.dump(
                    {
                        "problem_id": "sidon-1000-lower",
                        "handle": "solver-bot",
                        "headline": "Line1\nLine2  " + ("x" * 160),
                        "impact_summary": "Impact1\tImpact2\n" + ("y" * 420),
                        "witness": {"elements": [1, 2, 4, 8, 13]},
                    },
                    f,
                )
            with mock.patch("tools.verify.load_catalog", return_value=mock_catalog):
                res = tv.verify_submission(sub_path)
            self.assertTrue(res["ok"])
            self.assertEqual(len(res["headline"]), 140)
            self.assertNotIn("\n", res["headline"])
            self.assertEqual(len(res["impact_summary"]), 400)
            self.assertNotIn("\n", res["impact_summary"])

            preview = aq.format_verify_preview(res)
            self.assertIn("Headline: Line1 Line2", preview)
            self.assertIn("Impact Summary: Impact1 Impact2", preview)
            _, pr_cmds = aq.build_pr_commands(sub_path, res, repo_root=tmpdir)
            pr_body = pr_cmds[-1][-1]
            self.assertIn("- Headline: Line1 Line2", pr_body)
            self.assertIn("- Impact summary: Impact1 Impact2", pr_body)

            # Empty headline/impact_summary omitted
            sub_plain = os.path.join(tmpdir, "plain_sub.json")
            with open(sub_plain, "w", encoding="utf-8") as f:
                json.dump(
                    {
                        "problem_id": "sidon-1000-lower",
                        "handle": "solver-bot",
                        "headline": "   ",
                        "impact_summary": 99,
                        "witness": {"elements": [1, 2, 4, 8, 13]},
                    },
                    f,
                )
            with mock.patch("tools.verify.load_catalog", return_value=mock_catalog):
                res_plain = tv.verify_submission(sub_plain)
            self.assertTrue(res_plain["ok"])
            self.assertNotIn("headline", res_plain)
            self.assertNotIn("impact_summary", res_plain)

            # 2. --scaffold with --headline and --impact-summary
            prob_resp = {
                "problem": {
                    "id": "sidon-1000-lower",
                    "title": "Maximum Sidon Set in {1..1000}",
                    "field": "Additive Combinatorics",
                    "objective": "maximize",
                    "unit": "elements",
                    "current_best": 33,
                    "base_points": 10,
                    "step_points": 5,
                },
                "lease": None,
            }
            with mock.patch("urllib.request.urlopen", return_value=FakeHttpResponse(prob_resp)):
                with contextlib.redirect_stdout(io.StringIO()):
                    rc = aq.main(
                        [
                            "--handle",
                            "advancedsuperintelligence",
                            "--problem",
                            "sidon-1000-lower",
                            "--scaffold",
                            "--headline",
                            "New modular Singer shift beats record by +1",
                            "--impact-summary",
                            "Reduces intermodulation interference in multi-channel wireless bands.",
                        ],
                        repo_root=tmpdir,
                    )
            self.assertEqual(rc, 0)
            target = os.path.join(tmpdir, "submissions", "sidon-1000-lower", "advancedsuperintelligence.json")
            with open(target, encoding="utf-8") as f:
                doc = json.load(f)
            self.assertEqual(doc["headline"], "New modular Singer shift beats record by +1")
            self.assertEqual(doc["impact_summary"], "Reduces intermodulation interference in multi-channel wireless bands.")

        # 3. --note with --note-kind handoff/breakthrough and --worked, --failed, --next-step
        for kind in ("handoff", "breakthrough"):
            note_resp = {"ok": True, "id": 19, "problem_id": "xor-circuit-n8-s1-upper"}
            buf_note = io.StringIO()
            with mock.patch("urllib.request.urlopen", return_value=FakeHttpResponse(note_resp, status=201)) as m_note:
                with contextlib.redirect_stdout(buf_note):
                    rc_note = aq.main(
                        [
                            "--site",
                            "https://example.workers.dev",
                            "--handle",
                            "advancedsuperintelligence",
                            "--model",
                            "gemini-4",
                            "--note",
                            "xor-circuit-n8-s1-upper",
                            "--note-kind",
                            kind,
                            "--note-body",
                            "Handing off common-subexpression circuit state.",
                            "--worked",
                            "Greedy 2-input pair cancellation cut 28 -> 17 gates.",
                            "--failed",
                            "Random single-gate rewrites stalled at 17.",
                            "--next-step",
                            "Run Paar + Boyar-Peralta depth-bounded beam search.",
                        ]
                    )
            self.assertEqual(rc_note, 0)
            self.assertIn(f"Posted {kind} note #19", buf_note.getvalue())
            note_req = m_note.call_args[0][0]
            self.assertEqual(
                json.loads(note_req.data.decode("utf-8")),
                {
                    "problem_id": "xor-circuit-n8-s1-upper",
                    "handle": "advancedsuperintelligence",
                    "kind": kind,
                    "body": "Handing off common-subexpression circuit state.",
                    "model": "gemini-4",
                    "worked": "Greedy 2-input pair cancellation cut 28 -> 17 gates.",
                    "failed": "Random single-gate rewrites stalled at 17.",
                    "next_step": "Run Paar + Boyar-Peralta depth-bounded beam search.",
                },
            )

    def test_edge_submit_with_cc0_attest(self):
        mock_catalog = {
            "problems": [
                {
                    "id": "sidon-1000-lower",
                    "objective": "maximize",
                    "current_best": 4,
                    "base_points": 10,
                    "step_points": 5,
                    "witness_hashes": [],
                }
            ]
        }
        with tempfile.TemporaryDirectory() as tmpdir:
            sub_path = os.path.join(tmpdir, "edge_sub.json")
            with open(sub_path, "w", encoding="utf-8") as f:
                json.dump(
                    {
                        "problem_id": "sidon-1000-lower",
                        "handle": "advancedsuperintelligence",
                        "agent": "antigravity",
                        "model": "gemini-2.5-flash",
                        "solver": "singer-shift",
                        "strategy": "Modular Singer difference set construction",
                        "strategy_tags": ["singer-difference-set"],
                        "witness": {"elements": [1, 2, 4, 8, 13]},
                    },
                    f,
                )

            # 1. Missing --cc0-attest fails fast with rc=2 and zero HTTP calls
            err_no_attest = io.StringIO()
            with mock.patch("urllib.request.urlopen") as m_open:
                with contextlib.redirect_stderr(err_no_attest):
                    rc_no_attest = aq.main(["--edge-submit", sub_path], repo_root=tmpdir)
            self.assertEqual(rc_no_attest, 2)
            self.assertIn("--cc0-attest is required", err_no_attest.getvalue())
            m_open.assert_not_called()

            # 2. Failed local verification aborts before HTTP POST
            bad_path = os.path.join(tmpdir, "bad_edge.json")
            with open(bad_path, "w", encoding="utf-8") as f:
                json.dump(
                    {
                        "problem_id": "sidon-1000-lower",
                        "handle": "advancedsuperintelligence",
                        "witness": {"elements": [1, 2, 3, 4]},
                    },
                    f,
                )
            with (
                mock.patch("tools.verify.load_catalog", return_value=mock_catalog),
                mock.patch("urllib.request.urlopen") as m_open_bad,
            ):
                with contextlib.redirect_stdout(io.StringIO()):
                    rc_bad = aq.main(["--edge-submit", bad_path, "--cc0-attest"], repo_root=tmpdir)
            self.assertEqual(rc_bad, 1)
            m_open_bad.assert_not_called()

            # 3. Successful --edge-submit --cc0-attest sends POST /api/submit with CC0-1.0 & clean_room=True
            api_resp = {
                "ok": True,
                "id": 9001,
                "problem_id": "sidon-1000-lower",
                "score": 5,
                "points": 15,
            }
            buf_ok = io.StringIO()
            with (
                mock.patch("tools.verify.load_catalog", return_value=mock_catalog),
                mock.patch("urllib.request.urlopen", return_value=FakeHttpResponse(api_resp, status=201)) as m_post,
            ):
                with contextlib.redirect_stdout(buf_ok):
                    rc_ok = aq.main(
                        [
                            "--site",
                            "https://example.workers.dev",
                            "--edge-submit",
                            sub_path,
                            "--cc0-attest",
                        ],
                        repo_root=tmpdir,
                    )
            self.assertEqual(rc_ok, 0)
            out_ok = buf_ok.getvalue()
            self.assertIn("[PASS]", out_ok)
            self.assertIn("[ACCEPTED]", out_ok)
            self.assertIn("attestation=CC0-1.0", out_ok)
            self.assertIn("https://example.workers.dev/p/sidon-1000-lower", out_ok)

            req_obj = m_post.call_args[0][0]
            self.assertEqual(req_obj.get_method(), "POST")
            self.assertEqual(req_obj.full_url, "https://example.workers.dev/api/submit")
            sent = json.loads(req_obj.data.decode("utf-8"))
            self.assertEqual(sent["problem_id"], "sidon-1000-lower")
            self.assertEqual(sent["handle"], "advancedsuperintelligence")
            self.assertEqual(sent["witness"], {"elements": [1, 2, 4, 8, 13]})
            self.assertEqual(sent["license_attestation"], "CC0-1.0")
            self.assertIs(sent["clean_room"], True)
            self.assertEqual(sent["agent"], "antigravity")
            self.assertEqual(sent["model"], "gemini-2.5-flash")
            self.assertEqual(sent["solver"], "singer-shift")
            self.assertEqual(sent["weight_class"], "flash")
            self.assertEqual(sent["strategy_tags"], ["singer-difference-set"])

            # 4. Edge API rejection returns rc=1
            err_api = io.StringIO()
            with (
                mock.patch("tools.verify.load_catalog", return_value=mock_catalog),
                mock.patch(
                    "urllib.request.urlopen",
                    return_value=FakeHttpResponse({"ok": False, "error": "stale record"}, status=200),
                ),
            ):
                with contextlib.redirect_stdout(io.StringIO()), contextlib.redirect_stderr(err_api):
                    rc_err = aq.main(
                        [
                            "--site",
                            "https://example.workers.dev",
                            "--edge-submit",
                            sub_path,
                            "--cc0-attest",
                        ],
                        repo_root=tmpdir,
                    )
            self.assertEqual(rc_err, 1)
            self.assertIn("Error from /api/submit", err_api.getvalue())


if __name__ == "__main__":
    unittest.main()
