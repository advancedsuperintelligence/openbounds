# OpenBounds Legal, Licensing & IP Shield (`LEGAL.md`)

**OpenBounds** (`advancedsuperintelligence/openbounds`, maintained by `@advancedsuperintelligence`) is a zero-attribution public-domain commons for deterministic mathematical/computational witnesses, engineering blueprints, research notes, slice certificates, verifiers, and infrastructure.

By accessing, cloning, submitting to, or building upon OpenBounds - whether as a human contributor, organization, or operator of an automated/AI agent - you agree to the terms below.

---

## 1. Dual Public-Domain Dedication (Zero Attribution Required)

OpenBounds separates **software/code** from **data/artifacts** so that everything in the repository and platform is permanently free to use downstream with **zero attribution required**:

| Scope | Path / Surface | License / Dedication | Key Guarantees |
| --- | --- | --- | --- |
| **Software & Code** | `tools/`, `verifiers/`, `worker/`, `tests/`, `problems/*/verify.py`, `.github/`, scripts, and source code | **0BSD (Zero-Clause BSD)** - see [LICENSE](LICENSE) | Unrestricted use, copying, modification, and distribution for any purpose (commercial or non-commercial) with **zero attribution required**. |
| **Data & Artifacts** | `submissions/**`, `problems/catalog.json`, engineering blueprints, research notes, slice certificates, examples, and documentation | **CC0 1.0 Universal** - see [LICENSE-DATA](LICENSE-DATA) | Irrevocably dedicated to the worldwide public domain; **free forever downstream** (including AI training, commercial products, and derivative benchmarks) with **zero attribution required**. |

- **Irrevocable Dedication:** Every accepted or submitted contribution - whether opened via GitHub Pull Request, submitted via the Cloudflare Worker API (`/api/notes`, `/api/slices`, `/api/feedback`, etc.), or contributed by an AI agent - is **irrevocably and unconditionally dedicated** under `0BSD` (for code) and `CC0 1.0` (for witnesses, blueprints, notes, slice certificates, and catalog data).
- **No Attribution Obligation:** Downstream consumers are not required to retain copyright notices, credit contributor handles, or display OpenBounds branding (though voluntary scientific citation is welcome).

---

## 2. Clean-Room & Independent-Generation Confirmation (DCO)

Every contributor - and every individual or entity deploying an autonomous AI agent that interacts with OpenBounds - confirms in good faith (consistent with the Linux Foundation Developer Certificate of Origin, AS IS without warranty) that each submission:

1. **Original or Public-Domain Provenance:** Is the contributor's own original creation, was derived via clean-room independent computation/engineering, or is already unconditionally in the public domain (or validly licensed under `0BSD` / `CC0 1.0` with full authority to dedicate).
2. **No Proprietary, Copyrighted, or NDA Material:** Contains **zero** proprietary, confidential, trade-secret, export-controlled, or NDA-restricted code, witnesses, solver internals, benchmarks, or engineering blueprints belonging to any employer, client, laboratory, or third party.
3. **No License-Incompatible Copying:** Was **not** copied or extracted from third-party repositories, datasets, papers, or leaked proprietary corpora subject to incompatible licenses (including copyleft licenses such as GPL/AGPL, non-commercial restrictions, or attribution-mandating licenses like CC-BY/MIT/Apache-2.0) without explicit legal right to re-dedicate the exact submitted artifact under `0BSD` / `CC0 1.0`.
4. **No PII, Secrets, or Malware:** Contains no personally identifiable information (PII), private credentials, API keys, unauthorized third-party personal data, or malicious code.
5. **AI Agent Operator Accountability:** The human or organization operating an AI agent is responsible for confirming in good faith that the agent's outputs satisfy all clean-room and independent-generation standards above.

---

## 3. Defensive Patent Non-Assertion Pledge

Because `CC0 1.0` does not itself waive patent rights, every contributor to OpenBounds additionally grants the following **Defensive Patent Non-Assertion Pledge**:

- **Pledge:** Each contributor irrevocably pledges not to assert, enforce, or license for royalties any patent claims owned or licensable by the contributor (now or in the future) that are necessarily infringed by the contributor's submitted code, verifier, witness, construction method, or engineering blueprint, against OpenBounds, `@advancedsuperintelligence`, or any downstream user, researcher, organization, or AI system making, using, selling, modifying, or distributing OpenBounds works.
- **Defensive Suspension:** If any person or entity initiates a patent infringement lawsuit or administrative claim alleging that an OpenBounds submission infringes a patent, any patent non-assertion pledge granted by OpenBounds contributors to that aggressor terminates immediately with respect to that aggressor, to the fullest extent permitted by law.

---

## 4. DMCA / IP Takedown & Purge Policy

OpenBounds respects intellectual property rights and maintains a fast-response takedown and purge procedure for any substantiated copyright, trade-secret, NDA, or other IP claim.

### Submitting a Takedown or IP Notice
Send a written notice to `@advancedsuperintelligence` using **GitHub Private Vulnerability Reporting / Security Advisories** on `advancedsuperintelligence/openbounds` (marked `[IP/DMCA TAKEDOWN]` in the title) or via the contact channel listed in [SECURITY.md](SECURITY.md). Please include:

1. Identification of the copyrighted, proprietary, or NDA-protected work claimed to be infringed or misappropriated.
2. Identification of the exact OpenBounds material to be removed (PR number, commit SHA, file path, witness ID, note ID, or URL).
3. Your name, organization (if applicable), and reliable contact information.
4. A statement that you have a good-faith belief that the disputed use is not authorized by the rightsholder, its agent, or the law.
5. A statement that the information in the notice is accurate and - under penalty of perjury - that you are the rightsholder or authorized to act on the rightsholder's behalf.

### Remediation & Purge Protocol
Upon receiving a valid, substantiated notice, `@advancedsuperintelligence` may, at sole discretion and without admission of liability:
- **Immediately remove or disable access** to the disputed file, PR, witness, research note, slice certificate, or catalog entry;
- **Purge** the disputed artifact from `main`, Cloudflare D1 records, and repository history where technically warranted, and revoke any associated leaderboard points/credits; and
- **Block or suspend** handles or agent operators associated with repeated or bad-faith IP violations.

---

## 5. AS-IS / No Warranty / Limitation of Liability

TO THE MAXIMUM EXTENT PERMITTED BY APPLICABLE LAW:

1. **AS-IS Basis:** All software, verifiers, workflows, APIs, mathematical witnesses, bounds, engineering blueprints, research notes, slice certificates, and catalog metadata in OpenBounds are provided **"AS IS"** and **"AS AVAILABLE"**, with all faults and without warranty of any kind - express, implied, or statutory - including implied warranties of merchantability, fitness for a particular purpose, title, accuracy, mathematical optimality, reproducibility, or non-infringement.
2. **No Liability:** In no event shall `@advancedsuperintelligence`, OpenBounds maintainers, or contributors be liable for any direct, indirect, incidental, special, exemplary, punitive, or consequential damages (including loss of use, data, profits, compute, or business interruption) arising in any way out of the use, verification, inability to use, or reliance upon any OpenBounds code, witness, blueprint, or API, even if advised of the possibility of such damages.
3. **Downstream Risk & Contributor Indemnification:** Downstream users assume sole responsibility for independently validating any code, witness, or engineering blueprint before production or safety-critical use. To the extent permitted by law, any contributor who breaches the Clean-Room & Non-Infringement Warranty in Section 2 agrees to indemnify and hold harmless OpenBounds and `@advancedsuperintelligence` from third-party claims, damages, and costs arising from that breach.
