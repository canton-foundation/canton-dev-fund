# Development Fund Proposal Submission

Proposal file: `rfps/security-assurance-incident-readiness/2026-12-RFP-22-dogevoyager-daml-contract-safety-checker.md`

## Applicant

- Organization: Individual contributor (no organization)
- Author / Primary Contact: Jo1192 (GitHub), endrasetiyadu09@gmail.com
- Champion: Needs Champion — external contributor requesting a Tech & Ops Committee champion; no champion is claimed until one agrees.

## Proposal Classification

- Proposal Type: RFP-aligned proposal
- RFP / Roadmap Area: RFP 22 — Daml security standards and secure development (also relevant to RFP 16 Daml/developer usability gaps and RFP 14 Wallet and dApp integration tooling)
- SIG Alignment: Daml Language & Developer Tooling SIG; security review welcome from the Security Subcommittee
- Label: Needs Champion

## Funding & Timeline

- Total Funding Request: 240,000 CC
- Project Duration: 4 months
- Milestones: M1 80,000 CC, M2 93,000 CC, M3 67,000 CC (sum = 240,000 CC; approximately $18,000 USD-equivalent at proposal drafting, final CC terms subject to Champion/Committee approval and quarterly budget)
- Maximum Amount / Maximum Duration: to be confirmed against the RFP 22 roadmap text before merge; if the RFP maximum is lower, scope will be reduced to fit rather than exceeding it, starting with Milestone 1 as a standalone phase.

## Summary

Canton builders lack a lightweight, CI-friendly way to catch common Daml authorization and payment-safety pitfalls before deployment. This proposal builds an open-source Daml contract safety checker with unsafe/safe test fixtures, plus a reusable payment-guardrails reference implementation (spend caps, recipient allowlists, expiry, audit log) in Daml templates with tests. The expected value is a shared, reusable secure-development tool that reduces preventable contract-safety mistakes across Canton applications.

## Objective and scope

Build an open-source, reusable safety checker for Daml contracts plus a reference implementation for payment guardrails that Canton builders can run in CI before deployment.

Scope:
1. Static checks over Daml source/templates for common safety pitfalls: overly broad signatory/observer choices, missing authorization checks on consuming choices, unbounded list/party inputs, and payment flows without amount/recipient caps.
2. A small, documented reference implementation of payment guardrails (per-party spend caps, recipient allowlists, expiry, audit log events) expressed as reusable Daml templates with tests.
3. CI integration example (GitHub Actions) and documentation so other teams can adopt the checker without bespoke setup.

Out of scope: proprietary application logic, custody of funds, mainnet deployment on behalf of others, and any closed-source component. All deliverables are public and reusable as a common good.

Differentiation: this is not an upgrade-compatibility linter, a correctness-gate corpus, or a party-aware upgrade/vetting planner. It focuses on pre-deployment authorization/payment-safety rules for application contracts and on executable guardrail templates builders can copy into payment workflows.

## Technical approach

- Checker implemented as a standalone open-source tool (Apache-2.0) that reads Daml project sources and emits machine-readable findings (JSON) plus a human-readable report, with rule IDs, severity, file/line, and remediation guidance.
- Rule pack versioned separately from the engine so SIG reviewers can propose new rules without forking the tool.
- Reference guardrail templates written in Daml with unit tests covering cap enforcement, allowlist rejection, expiry, and audit-event emission.
- Test fixtures: intentionally unsafe example contracts that must trigger each rule, and safe counterparts that must pass, so acceptance is objectively verifiable.
- No network calls, telemetry, or wallet interaction in the checker; it runs offline in CI.

## Architectural alignment

- Aligns with Development Fund scope: developer tools, security work, and reference implementations that are a shared benefit to the Canton ecosystem.
- Aligns with RFP 22 by turning secure-development guidance into executable checks; supports RFP 16 by reducing Daml safety/usability gaps, and RFP 14 by giving wallet/dApp teams reusable payment-guardrail patterns.
- Maintenance: public repository, tagged releases, issue tracker, rule-pack contributions via pull request; author maintains for at least 12 months after final milestone, with handover documentation if maintenance moves to a SIG/community maintainer.
- Adoption plan: CI example, adoption guide, worked example report, and a SIG feedback round incorporated or explicitly answered; success is measured by external builders being able to run the checker from documentation alone and by rule/fixture coverage, not by proprietary usage claims.

## Milestones and deliverables

### Milestone 1 — Checker core and rule pack v1 (approval + 6 weeks) — 80,000 CC
- Open-source repository with checker CLI, JSON/human reports, and at least 8 documented safety rules.
- Unsafe/safe test fixtures for every rule; automated test suite passing in CI.
- README with installation, usage, and rule catalogue.

### Milestone 2 — Payment guardrails reference implementation (approval + 12 weeks) — 93,000 CC
- Reusable Daml guardrail templates (spend caps, recipient allowlists, expiry, audit log) with unit tests.
- Example integration showing guardrails applied to a sample payment workflow.
- Checker rules updated to detect payment flows missing these guardrails.

### Milestone 3 — CI integration, docs, and adoption package (approval + 16 weeks) — 67,000 CC
- GitHub Actions example workflow, configuration reference, and adoption guide.
- Worked example report on the sample project; changelog and v1.0 release.
- SIG feedback incorporated or explicitly answered in the repository/PR.

Total: 240,000 CC, paid per milestone only after acceptance.

## Acceptance criteria

- M1: public repo builds and tests pass from a clean checkout using documented commands; each of the 8+ rules fires on its unsafe fixture and does not fire on its safe counterpart; JSON report schema documented.
- M2: guardrail templates compile; unit tests demonstrate cap/allowlist/expiry enforcement and audit events; sample payment workflow runs end-to-end in tests; checker flags the unguarded variant.
- M3: CI example runs green on the sample project; docs allow a new builder to install, run, and interpret findings without author assistance; v1.0 release tagged with changelog.
- Ecosystem-value criteria: all code Apache-2.0, proposal CC0, reusable by any Canton builder, no proprietary lock-in; no milestone claimed before its criteria are demonstrably met.

## Submission Checklist

- [x] PR title format: `Proposal: Daml Contract Safety Checker and Payment Guardrails Reference Implementation`
- [x] Proposal file under `/rfps/security-assurance-incident-readiness/`
- [x] Applicant/contact stated (individual contributor, Jo1192)
- [x] Champion status stated honestly: Needs Champion
- [x] RFP/roadmap area stated (RFP 22)
- [x] SIG alignment stated (Daml Language & Developer Tooling)
- [x] Total funding and duration stated (240,000 CC, 4 months)
- [ ] Within RFP maximum amount/duration — to be confirmed against RFP 22 roadmap text; scope will be reduced to fit if required
- [x] Milestone funding sums to total (80,000 + 93,000 + 67,000 = 240,000 CC)
- [x] Acceptance criteria based on ecosystem value
- [x] Architectural alignment stated

## Readiness Self-Check

- Problem and evidence: common Daml authorization/payment pitfalls are preventable pre-deployment; no fabricated usage statistics are claimed, and SIG feedback is sought to validate rule priorities.
- Public good: open-source checker, fixtures, templates, and docs reusable by all builders.
- Scope: bounded to checker + guardrail templates + CI/docs; exclusions stated.
- Technical approach: offline static checker, versioned rule pack, Daml templates with tests.
- Measurable milestones: rule count, fixtures, passing tests, CI example, v1.0 release.
- Adoption-based acceptance criteria: clean-checkout build, documentation-only adoption, worked example.
- Sustainability: 12-month maintenance commitment and handover documentation.
- Open source / reuse: Apache-2.0 code, CC0 proposal.
- Team capability: individual contributor; scope sized for one developer over 4 months, Milestone 1 independently useful.
- Timeline and budget: 4 months, 240,000 CC split by milestone.
- Security and operations: no custody, no wallet interaction, no telemetry, no network calls in checker.
- Adoption plan: CI example, guide, SIG feedback round.
- Not a duplicate: checked open/closed PRs for author and key phrases on 29 Dec 2026; differentiation from upgrade-compatibility/vetting proposals stated above.

## AI Disclosure

AI assistance materially contributed to drafting this proposal: an AI assistant (Muse) was used for drafting, structuring, and editing the proposal text based on the official template, RFP index, and fund guidance. The applicant reviewed the text, removed unsupported claims, and is fully responsible for accuracy, scope, budget, milestones, and delivery commitments. No team members, partnerships, usage statistics, or prior results are claimed.
