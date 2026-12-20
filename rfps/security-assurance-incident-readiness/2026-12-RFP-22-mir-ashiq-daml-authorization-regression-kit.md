# Daml Authorization Regression Kit

## Development Fund Proposal

### Proposal Information

| Field | Details |
|---|---|
| **Author** | Ashiq Hussain Mir (@mir-ashiq) |
| **Organization** | Individual (independent developer, India) |
| **Proposal Type** | RFP-aligned |
| **RFP** | 22 — Daml Security Standards and Secure Development |
| **Champion** | Needs Champion |
| **Total Funding Request** | 100,000 CC |
| **Project Duration** | 3 months from approval |
| **Status** | Proposed / Needs Champion |
| **PR** | This submission |
| **Created** | 2026-12-21 |
| **Approved** | Pending |
| **Label** | `daml-tooling` |

## Abstract

Build a small, open-source regression-testing toolkit for Daml app teams to prove that intended actions succeed and unintended party actions fail. It will ship executable Daml Script fixtures, a reusable CI workflow and practical authorization review guidance. The toolkit complements static analysis rather than introducing another analyzer. Scope, SDK targets, and acceptance criteria will be agreed with a Champion before work begins.

## Specification

### 1. Objective

Prevent common authorization design mistakes from reaching deployment by making negative authorization tests straightforward to write, run, and interpret. Daml's own authorization enforcement is not being redesigned. The focus is testing application-level policies, including excessive or incorrectly assigned permissions, using synthetic contracts and local test environments. Existing Daml Script facilities support expected-failure exercises; the gap this proposal seeks to address is reusable, security-oriented test recipes and CI adoption. Actual demand and overlap with existing work must be validated with maintainers during proposal review; no users or pilots are claimed today.

### 2. Implementation Mechanics

1. Pin a supported Daml SDK and Canton local test runtime in consultation with reviewers. Build three synthetic applications (asset transfer, delegated workflow, approval workflow), with no real assets or production data.
2. Document a party/action authorization matrix; write paired allowed and denied scenarios using Daml Script, including submitMustFail where appropriate. Distinguish intended ledger authorization failures from unrelated failures where supported; use positive controls and explicit test assertions. Cover signatory/controller assignment, delegation boundaries, unauthorized exercises, consuming choices, and multi-party approval rules.
3. Provide at least 30 regression cases and six intentionally weakened synthetic variants; demonstrate that the suite rejects each targeted weakened variant. Document limitations of mutation testing and avoid claiming completeness.
4. Package a small command-line runner around official tooling with nonzero exit on failure, a machine-readable report, documented local commands, a reproducible GitHub Actions workflow, and a template for adding project-specific policies. No live network, wallet, keys, or funded account is necessary to reproduce tests.
5. Publish an Apache-2.0 repository (pending compatibility review of any reused code), secure-development checklist, threat model, and integration tutorial. Obtain feedback from independent Daml developers, targeting two trials and at least one independently reproduced integration. No pilot commitments have been secured.

### 3. Architectural Alignment

Use supported SDK interfaces and Daml Script; do not modify language semantics, ledger authorization, protocol, validators or public APIs. Keep fixtures separate from production contracts and pin supported SDK versions. Existing applications can opt in through ordinary CI. Maintain a documented compatibility matrix; a second SDK version is stretch scope only if it adds value and remains supported. This aligns with RFP 22 and complements existing static-analysis work, including Certora and Hacken efforts, by emphasizing executable application-specific regression tests.

### 4. Backward Compatibility

No backward compatibility impact. The toolkit is opt-in and does not modify existing application or protocol interfaces.

## Milestones and Deliverables

Dates below assume approval by 1 February 2027 and will be shifted with committee agreement if approval takes longer. No grant-funded development begins before written approval. Amounts are requested in CC; no dollar value is guaranteed.

| Date | Focus | Deliverables and value metrics | CC |
|---|---|---|---:|
| 28 Feb 2027 | Design and first working fixtures | Reviewer-agreed threat model and authorization matrix; pinned local runtime; first 10 paired cases across at least two workflows; documented reproducibility; comparison with existing tools | 25,000 |
| 31 Mar 2027 | Complete functional kit | Three synthetic workflows; 30 regression cases; six weakened variants detected by designated targeted tests; CLI and CI; report format and failure troubleshooting | 45,000 |
| 30 Apr 2027 | Release and adoption validation | Versioned public release, docs and checklist, clean-environment reproduction, evidence of outreach to at least two independent Daml teams, target one independent reproduced integration; feedback and disposition log | 30,000 |
| | Total | | 100,000 |

## Acceptance Criteria

- Published source and reproducible instructions execute the documented test suite against the agreed supported environment.
- At least 30 named scenarios cover positive and negative authorization behavior, with explicit expected outcomes. All six seeded policy weaknesses are detected by their target regressions, with clean counterparts passing.
- CI fails on an introduced policy regression and passes on a corrected fixture; both outcomes are reproducible and evidenced.
- Documentation explains how to add a new application's authorization policy without changing the runner, covers known limitations, and includes a security checklist.
- The target of one independently reproduced integration and two independent trial requests is reviewed with the Champion; if reviewers require committed external pilots before approval, recruit them before proceeding. Do not misrepresent outreach as adoption.

## Funding

100,000 CC across three acceptance-based milestones. Indicative effort split: 25% design and SDK research, 45% implementation and testing, 30% release, documentation and ecosystem validation. Development will be performed by the applicant as an independent contributor. No subcontractors or external reviewers are assumed to be funded by this request. Final milestone dates, CC amounts, licensing and local payment eligibility are subject to agreement prior to commencement. No prior funding received for this project.

Payment breakdown: 25,000 CC on acceptance of milestone 1; 45,000 CC on acceptance of milestone 2; 30,000 CC on final release and acceptance. If Committee-requested scope changes extend the timeline sufficiently to trigger the Fund’s volatility rule, remaining milestones will be renegotiated in line with that rule.

## Co-Marketing

If accepted and agreed with the Foundation, publish a release announcement, demo of passing and failing synthetic tests, and an integration tutorial through appropriate ecosystem channels. Do not imply partner endorsement or use Foundation branding without permission.

## Motivation

The applicant has experience in security-oriented tooling and open-source full-stack development, including Canvix, and is seeking to apply automated regression-testing experience to the Canton ecosystem. Daml-specific expertise is not asserted; the first milestone explicitly includes SDK evaluation and reviewer feedback. This deliberately narrow scope reduces execution risk for an independent contributor. It is not a protocol security audit and makes no claims about existing live vulnerabilities.

## Rationale

Extend existing Daml Script and SDK facilities rather than competing with static analysis or replacing the official testing stack. Local, synthetic tests avoid live ledger access, production data, and funded accounts. The intended users are Daml application teams; the actual number and level of interest are not yet established. The applicant will seek independent trials through the Daml developer tooling SIG, with maintenance arrangements and SDK support commitments to be agreed with the Champion.

## References

- Canton Development Fund and submission instructions: https://github.com/canton-foundation/canton-dev-fund
- Roadmap (RFP 22): https://github.com/canton-foundation/canton-dev-fund/blob/main/2026-2028-strategic-roadmap.md
- Onboarding and grant review/payment guide: https://guide.canton.foundation/
- Daml documentation: https://docs.digitalasset.com/
- Contributor AI rules: https://github.com/canton-foundation/canton-dev-fund/blob/main/AI_POLICY.md
