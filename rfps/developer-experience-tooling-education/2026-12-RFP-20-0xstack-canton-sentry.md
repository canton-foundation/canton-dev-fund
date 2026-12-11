# Proposal: 0xstack Canton Sentry (RFP 20)

- **RFP Alignment:** RFP 20 — Indexers and Observability (`rfp-20:indexers-observability`)
- **SIG Alignment:** `daml-tooling` (Daml Language & Developer Tooling), `node-deployment-operations` (Node Deployment & Operations), `canton-apis` (Canton APIs)
- **Organization:** 0xstack.dev (Individual / Solo Maintainer)
- **Author / Primary Contact:** Asfandyar Bashir (`@asfandyarbashirfreelancer-ops`, `shield@0xstack.dev`)
- **Champion:** Needs Champion
- **License:** Apache-2.0
- **Total Funding Request:** 450,000 CC
- **Project Duration:** 3 months (12 weeks, 3 milestones)

---

## 1. Problem and Evidence

The Canton Foundation Q1 and Q2 DevRel Surveys ranked **Transaction Debugging & Observability** as the lowest-rated developer experience category (`2.55` in Q1, `3.26` in Q2), and flagged **transaction simulation / dry-run tooling** in both quarters as a repeated unmet request.

Developers building Daml applications lack a lightweight, node-local tool to dry-run submissions and decode Ledger API rejection states before sending live transactions. At the same time, Validator and Participant operators need straightforward health and latency metrics that do not break as Canton restricts protocol-level metadata visibility.

---

## 2. Objective, Public Good & Scope

**0xstack Canton Sentry** is an open-source (**Apache-2.0**), self-hostable TypeScript/Node.js debugging and observability toolkit built as a shared ecosystem public good—free to run locally or inside any operator VPC with no proprietary backend or paywalled core features.

### In Scope
1. **Node-Local Dry-Run & Rejection Debugger (`canton-sim`):** CLI and localhost web trace viewer connecting strictly to the operator's own Participant Node (Ledger API v2 / Interactive Submission API) to prepare/dry-run Daml commands, surface signatory/observer authorization paths, and translate common Ledger API/Daml rejection errors into readable diagnostics.
2. **Privacy-Safe Redaction Exporter:** Deterministic CLI flag in `canton-sim` that strips party IDs, contract IDs, and literal payload values from a failed trace so developers can share reproducible bug reports without exposing confidential ledger data.
3. **Node-Local Operational Canary (`canton-canary`):** Lightweight Dockerized Prometheus/OpenTelemetry exporter and Grafana dashboard templates tracking Participant/Validator gRPC health, submission latency, rejection counts by error class, and sync lag inside the operator's own environment.
4. **Public-Only Scan Liveness Feed (`0xstack.dev/radar`):** A hosted, zero-PII 15-minute canary polling strictly public Scan API endpoints for round progression and endpoint response latency.

### Out of Scope
- Scraping, archiving, or correlating private contract payloads or Mediator involved-party metadata.
- Replacing Digital Asset's Participant Query Store (PQS) for historical SQL indexing.
- Custody, key generation, or live transaction signing/broadcasting on behalf of users.

---

## 3. RFP 20 Data Classification & Privacy Architecture

### 3.1 Required Data Sources

| Data Source | Classification | Purpose | Leaves Operator Infrastructure? |
|---|---|---|---|
| Participant Ledger API v2 (`prepare` / dry-run responses, command rejection statuses, party-scoped ACS reads) | **Node-Local** | Pre-submission dry-run preview and rejection decoding | **No** — stays on localhost / operator VPC |
| Participant & Validator operational health probes (gRPC RTT, sync lag, error-class counters) | **Node-Local** | Operator alerting and SLA visibility | **No** — scraped by operator's own Prometheus/OTel collector |
| Operator-supplied Daml DAR files / package metadata | **Application-Provided** | Mapping raw rejection/template identifiers to readable Daml choice names | **No** — parsed locally in memory |
| Public Scan API endpoints (open round progression, public network status, HTTP/gRPC RTT) | **Publicly Observable** | Public liveness and latency reference feed on `0xstack.dev/radar` | **Yes (Public Only)** — zero party IDs or private transactions |

### 3.2 Continuity Without Public Involved-Party Metadata
This project **never reads or depends on Mediator involved-party metadata or unintended protocol-level metadata exposure.**
- `canton-sim` and `canton-canary` operate strictly inside the operator's trust boundary against their own Participant/Validator APIs.
- The hosted `/radar` feed polls only intentionally public Scan liveness endpoints.
- If all Mediator-exposed party metadata is removed or further encrypted, **100% of this toolkit continues operating without modification.**

### 3.3 Privacy, Access Controls & Selective Disclosure
- **Zero Outbound Telemetry:** Local CLI and Docker containers make zero external network calls by default and run cleanly in private or air-gapped VPCs.
- **Least-Privilege Auth:** `canton-sim` authenticates to the local Participant Node using operator-supplied, party-scoped JWTs (`readAs` / `actAs` as required for `prepare`) over mTLS. No private keys are stored by the tool.
- **Selective Disclosure:** Developers control whether any trace leaves their machine and can export a redacted JSON/Markdown bundle with party IDs, contract IDs, and field values replaced by deterministic placeholders.

---

## 4. Technical Approach & Architectural Alignment

- **Stack:** TypeScript / Node.js (strictly typed CLI + lightweight HTTP trace viewer + Prometheus/OTel metrics exporter), packaged with Docker Compose and pinned to tested Canton 3.x / Splice release tags.
- **Canton / Splice Alignment:** Connects via documented Participant Ledger API v2 (gRPC/JSON) and public Scan API endpoints without requiring core protocol changes or custom node forks. Exact Interactive Submission `prepare` edge cases and error-code mappings will be verified against LocalNet/DevNet and reviewed with the `daml-tooling` and `canton-apis` SIGs during Milestone 1.

---

## 5. Not a Duplicate (Ecosystem Differentiation)

- **vs. `2026-03-DA-OSS-validator-indexer-pqs.md` (PQS):** PQS solves persistent, historical SQL indexing of a Participant's active and archived contracts. `0xstack Canton Sentry` does not duplicate historical SQL storage; it focuses on **pre-submission dry-run debugging, rejection decoding, and operational canary metrics**, and can run alongside PQS.
- **vs. Network Activity & Reconciliation Indexers:** Recent RFP 20 proposals focus on financial invariants and daily public network records. This proposal targets the developer dry-run debugging gap cited in the Q1/Q2 DevRel Surveys and node-local operator liveness monitoring.

---

## 6. Security and Operational Risks

| Risk / Dependency | Operational Impact | Mitigation |
|---|---|---|
| **Ledger API v2 / Splice API changes** | Dry-run parser or health probes break on node upgrades | Pin and test against explicit Canton LocalNet/DevNet release tags in CI; isolate API adapters in a single module |
| **Sensitive JWT or payload leakage** | Local debug logs could expose tokens or contract values | Never log JWTs or authorization headers; redact payload literals by default in exported support bundles; bind web UI to `127.0.0.1` by default |
| **False-positive alerts on public `/radar`** | Regional network hiccups misreported as network outage | Require multi-probe confirmation and label public metrics explicitly as external endpoint RTT rather than consensus failure |
| **Operator resource overhead** | Sidecar impacts Validator/Participant performance | Keep polling read-only and interval-bounded (default >= 15s local, 15m public) with configurable rate caps |

---

## 7. Milestones, Deliverables & Acceptance Criteria

### Milestone 1: Node-Local Dry-Run CLI & Rejection Decoder (Month 1 / Weeks 1–4)
- **Deliverables:**
  - Public Apache-2.0 repository (`0xstack-canton-sentry`) with automated CI tests against Canton LocalNet/DevNet.
  - `canton-sim` CLI supporting dry-run preparation via Participant Ledger API v2, readable decoding for 20+ common Canton/Daml rejection categories, and deterministic redaction-bundle export.
  - Privacy-boundary verification checklist and SIG review notes (`daml-tooling` / `canton-apis`).
- **Acceptance Criteria:**
  - Reproducible LocalNet/DevNet walkthrough executing passing and failing Daml commands (missing signatory, inactive contract, malformed payload) with decoded traces and verified zero outbound network calls.
  - Automated tests verifying JWTs are never logged and redacted bundles strip all party IDs, contract IDs, and literal values.
- **Milestone Funding:** `112,500 CC` (25%)

### Milestone 2: Localhost Trace UI, Operational Canary & Public Scan Feed (Month 2 / Weeks 5–8)
- **Deliverables:**
  - Self-hosted localhost trace inspector UI bundled in a single Docker image (`127.0.0.1`-bound by default).
  - `canton-canary` Prometheus/OpenTelemetry exporter with ready-to-import Grafana dashboard JSON and Docker Compose setup for Validator/Participant operators.
  - Zero-PII public Scan API liveness canary running on `https://0xstack.dev/radar` (15-minute interval).
- **Acceptance Criteria:**
  - Single-command `docker compose up` demo against a DevNet/TestNet node showing visual dry-run trace inspection and live Prometheus/Grafana metrics.
  - Public Scan liveness feed live for at least 14 consecutive days with documented zero-PII data flow.
- **Milestone Funding:** `180,000 CC` (40%)

### Milestone 3: TestNet/MainNet Validation, Operator Adoption & `v1.0.0` (Month 3 / Weeks 9–12)
- **Deliverables:**
  - Compatibility verification against current Canton TestNet/MainNet API releases and GitHub Action wrapper for CI dry-run checks.
  - Hands-on onboarding and issue resolution with **at least 3 independent Canton application teams or Validator operators**.
  - Production `v1.0.0` release, operator runbooks, and concise demo walkthrough.
- **Acceptance Criteria (Adoption-Based):**
  - Verifiable public feedback (GitHub issues, PRs, or written operator confirmation) from **>= 3 independent Canton builders or Validator operators** who deployed `canton-sim` or `canton-canary` against DevNet/TestNet/MainNet.
  - Clean CI test suite, dependency audit with zero critical vulnerabilities, and tagged `v1.0.0` Apache-2.0 release.
- **Milestone Funding:** `157,500 CC` (35%)

---

## 8. Funding Request & Timeline Summary

| Milestone | Duration | Core Output | Funding (CC) | Share |
|---|---|---|---:|---:|
| **M1** | Weeks 1–4 | `canton-sim` CLI, rejection decoder, redaction exporter | `112,500 CC` | 25% |
| **M2** | Weeks 5–8 | Localhost trace UI, `canton-canary` OTel/Prometheus exporter, `/radar` public feed | `180,000 CC` | 40% |
| **M3** | Weeks 9–12 | >= 3 independent operator pilots, GitHub Action, `v1.0.0` | `157,500 CC` | 35% |
| **Total** | **3 Months (12 Weeks)** | **Open-Source Canton Dry-Run & Canary Suite (Apache-2.0)** | **450,000 CC** | **100%** |

---

## 9. Adoption Plan, Team Capability & Sustainability

- **Adoption Plan:** Engage `daml-tooling` and `node-deployment-operations` SIG members during M1 to validate top rejection codes and Grafana metrics; publish quickstart guides on `forum.canton.network` and `grants-discuss@lists.sync.global`; recruit >= 3 early pilot teams from the SIGs during M2–M3; ship a drop-in GitHub Action so Daml repos can add dry-run regression checks in minutes.
- **Team Capability:** Built and maintained by Asfandyar Bashir (`@asfandyarbashirfreelancer-ops`), creator of `0xstack.dev` (public repo `web3stack-dev`), operating live Web3 developer directory tooling, 15-minute canary divergence monitoring (`/radar`), and institutional failover telemetry (`https://0xstack.dev/institutional`) across TypeScript, Node.js, Astro, and Cloudflare Workers.
- **Post-Grant Sustainability:** Released under Apache-2.0 with minimal runtime dependencies so any Validator or developer team can self-host and fork indefinitely. `0xstack.dev` will maintain the repository and public Scan liveness feed on `/radar` post-grant, supported by optional commercial enterprise setup/SLA engagements without gating any open-source feature.
