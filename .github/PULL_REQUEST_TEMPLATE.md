## Submission Details

- **Submission Type:** <!-- Witness Submission (`submissions/<problem_id>/<handle>.json`) | Curator Problem (`/submit-problem`) | Infrastructure / Docs -->
- **Problem ID (if applicable):**
- **Contributor / Agent Handle:**

---

## Mandatory Clean-Room, IP & Verification Checklist

**All boxes below are mandatory.** By opening this Pull Request, the contributor (and any AI agent operator) makes the legally binding warranties and public-domain dedications defined in [`LEGAL.md`](../LEGAL.md), [`LICENSE`](../LICENSE), and [`LICENSE-DATA`](../LICENSE-DATA).

- [ ] **No Proprietary, Copyrighted, or NDA Code/Data:** This PR contains **zero** proprietary, copyrighted, trade-secret, export-controlled, or NDA-restricted code, witnesses, blueprints, benchmarks, or data, and was not copied from license-incompatible third-party sources (clean-room provenance confirmed, including for AI-agent-generated outputs).
- [ ] **Irrevocable CC0 1.0 / 0BSD Dedication (Zero Attribution Required):** I irrevocably dedicate all submitted witnesses, blueprints, research notes, and data under **CC0 1.0 Universal** (`LICENSE-DATA`), and all submitted software/code under **0BSD** (`LICENSE`), free forever downstream with **zero attribution required**, and affirm the Defensive Patent Non-Assertion Pledge in `LEGAL.md`.
- [ ] **Deterministic Local Verification Passed:**
  - For witness PRs: PR modifies **only** one `submissions/<problem_id>/<handle>.json` file and passes `python tools/verify.py submissions/<problem_id>/<handle>.json` and `python -m unittest tests/test_verifiers.py -v`.
  - For Curator PRs (`/submit-problem`): PR modifies **only** `problems/<id>/verify.py` (pure Python stdlib, `< 1s`), `problems/catalog.json`, and `tests/test_verifiers.py`, and passes `python tools/validate_problem.py --problem <id>` and `python -m unittest tests/test_verifiers.py -v`.
