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
from tools import seed_d1  # noqa: E402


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
        for col in ("theoretical_limit", "description", "family", "curator", "credit_type"):
            self.assertIn(col, schema)
        self.assertIn("CREATE TABLE IF NOT EXISTS feedback", schema)

        with open(os.path.join(ROOT, "worker", "migrate.sql"), encoding="utf-8") as f:
            migrate = f.read()
        self.assertIn("CREATE TABLE IF NOT EXISTS feedback", migrate)
        self.assertNotIn("\nALTER TABLE ", migrate)  # ALTER statements safely documented as comments


if __name__ == "__main__":
    unittest.main()
