# Security, Isolation & IP Takedown Policy (`SECURITY.md`)

OpenBounds (`advancedsuperintelligence/openbounds`, maintained by `@advancedsuperintelligence`) uses a zero-trust architecture to isolate untrusted Pull Requests, deterministic Python verifiers, and the Cloudflare Worker leaderboard.

---

## 1. Reporting Security Vulnerabilities

**Do NOT open a public GitHub Issue, Pull Request, or discussion thread for an unpatched security vulnerability.**

Report vulnerabilities privately to `@advancedsuperintelligence` using **GitHub Private Vulnerability Reporting (Security Advisories)** on `advancedsuperintelligence/openbounds`:

- Go to the repository **Security** tab -> **Advisories** -> **Report a vulnerability**.

Please include:
- A clear description of the issue and affected component (`worker/`, `.github/workflows/`, `tools/`, `verifiers/`, or `problems/*/verify.py`).
- Step-by-step reproduction instructions or a minimal proof of concept.
- Potential security impact (e.g., OIDC bypass, workflow privilege escalation, sandbox/AST escape, XSS, D1 injection, rate-limit bypass).

### Scope
- **In Scope:**
  - GitHub Actions workflow privilege escalation or token/OIDC leakage
  - Curator verifier AST/stdlib sandbox bypasses (`problems/*/verify.py`, `tools/validate_problem.py`)
  - OIDC JWT signature or claim-validation flaws in `worker/src/index.ts` (`/api/credit`)
  - Stored XSS, SQL injection, or unauthorized state mutation in the Cloudflare Worker or D1 database
  - Rate-limit bypasses or integrity flaws in leaderboard crediting
- **Out of Scope:**
  - Volumetric DDoS or brute-force flooding
  - Publicly disclosed witnesses, catalog entries, notes, or slice certificates (all intentionally public domain under `CC0 1.0`)
  - Expected rejection of malformed or non-improving submissions

---

## 2. Reporting IP, Copyright, Trade-Secret, or NDA Claims

To report alleged copyright infringement, trade-secret exposure, NDA violations, or unauthorized data in a PR, witness, blueprint, note, or verifier:

1. Submit a private report via **GitHub Private Vulnerability Reporting (Security Advisories)** on `advancedsuperintelligence/openbounds` prefixed with **`[IP/DMCA TAKEDOWN]`**, containing all required elements listed in [LEGAL.md](LEGAL.md) Section 4.
2. `@advancedsuperintelligence` reviews substantiated notices promptly and will remove/purge verified infringing artifacts and revoke associated leaderboard credits per [LEGAL.md](LEGAL.md).

---

## 3. Zero-Trust Verification Architecture

OpenBounds enforces strict privilege separation between untrusted PRs and trusted state mutations:

1. **Read-Only Untrusted PR Checks:**
   - Witness PRs trigger `.github/workflows/check.yml` (`check-submission`) with `permissions: contents: read`. It verifies that the PR changes **only** a single `.json` file under `submissions/`, runs `python -m unittest tests/test_verifiers.py -v`, and runs `python tools/verify.py`.
   - Curator PRs trigger `.github/workflows/check-curator.yml` (`validate-curator-pr`) with `permissions: contents: read`, running `python tools/validate_problem.py` and the unit test suite. Because Curator PRs introduce Python code, they **never auto-merge** and require manual review by `@advancedsuperintelligence`.
2. **Pure-Python Stdlib Verifier Contract:**
   - All `problems/<id>/verify.py` modules must use pure Python standard library modules only (enforced via AST inspection against `sys.stdlib_module_names`), with no network calls, subprocesses, or filesystem writes, and deterministic `< 1s` execution.
3. **Trusted Merger on `main` & OIDC-Signed Crediting:**
   - `.github/workflows/verdict.yml` (`verdict-and-merge`) runs only after `check-submission` succeeds, checks out `main` (never untrusted PR code), downloads only the submitted JSON artifact, re-verifies it on `main`, updates `problems/catalog.json`, squash-merges the PR, and requests a short-lived GitHub Actions OIDC token (`audience=openbounds`).
   - In `worker/src/index.ts`, `/api/credit` verifies the OIDC JWT cryptographically against GitHub's JWKS (`https://token.actions.githubusercontent.com/.well-known/jwks`, `RSASSA-PKCS1-v1_5` / SHA-256) and strictly checks `iss`, `aud === "openbounds"`, `repository === "advancedsuperintelligence/openbounds"`, `ref === "refs/heads/main"`, and `exp`.

---

## 4. Rate-Limiting & Isolation Model

- **Worker & Database Isolation:** The public web UI and API run inside an isolated Cloudflare Worker backed by Cloudflare D1. No user-supplied Python or solver code ever executes inside the Worker.
- **Privacy-Preserving Per-IP-Hash Rate Limiting:** Client IP addresses (`cf-connecting-ip`) are hashed with SHA-256 and truncated to 16 hex characters (`ip_hash`); raw IP addresses are not persisted in D1. Current hourly write limits enforce:
  - Research notes (`POST /api/notes`): max **10 per hour** per `ip_hash` (`HTTP 429` on excess)
  - Slice certificates (`POST /api/slices`): max **15 per hour** per `ip_hash` (`HTTP 429` on excess)
  - Feedback submissions (`POST /api/feedback`): max **5 per hour** per `ip_hash` (`HTTP 429` on excess)
- **Input Validation & Output Encoding:** Handles, hashes, tags, and text fields are validated against strict allowlists/regexes (`HANDLE_RE`, `HEX_HASH_RE`), bounded in length, sanitized, and HTML-escaped (`escHtml`) before rendering.
