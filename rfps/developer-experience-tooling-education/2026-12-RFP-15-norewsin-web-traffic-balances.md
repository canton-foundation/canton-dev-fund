# Which traffic balance blocked my submission?

## Proposal Information

| Field | Details |
|---|---|
| **Author** | [@norewsin-web](https://github.com/norewsin-web) · contact via this pull request |
| **Organization** | Individual |
| **RFP** | RFP-15 · Canton 3.x Training and Documentation |
| **Champion** | Needs Champion |
| **Total Funding Request** | 12,000 CC |
| **Project Duration** | 4 weeks from an agreed start after approval |
| **Status** | Proposed |
| **Created** | 2026-12-19 |
| **Label** | node-deployment-operations |

## Abstract

Alice and Bob share a validator. Both hold 25 CC and the node has ample traffic. Why does only Alice fail at `prepare`? This short exercise teaches wallet integrators and new operators to identify which balance to inspect before attempting a top-up. A [two-question preview with answers in English and Simplified Chinese](https://github.com/norewsin-web/canton-dev-fund/tree/36d75fb887876bcfd7a8c84fc8d73c8bbe12fccd/traffic-exercise) is available now. Review it directly in Markdown or open the standalone HTML file offline.

## Objective and evidence

A [Canton forum troubleshooting post](https://forum.canton.network/t/i-dont-have-any-traffic-left-on-my-canton-network-validator/8044) documents traffic exhaustion during a top-up attempt. The later [rollout of local traffic management](https://forum.canton.network/t/local-traffic-management-now-live-on-mainnet/9225) introduced another place where a submission can stop. The first report concerns the shared balance. It predates local enforcement. The exercise asks learners to distinguish the two using observable evidence.

The target is a first-time operator who can select the next read-only check and explain the choice on a fresh case without coaching. The pilot will measure that outcome in a small group. Demand for the Chinese edition remains an open question.

## Implementation mechanics

The preview keeps both wallets, the node and the cost estimate fixed. Each submission has one non-admin `actAs` party. At an estimated cost of 1,200 traffic units, Alice's local balance of 0 fails the enforced check and Bob's 3,000 covers it. Switching only the simulated enforcement flag changes the answer. Passing this check cannot guarantee settlement.

The funded work adds three contrasting cases to the preview, with synthetic inputs and a bilingual answer key.

| Evidence in the case | Decision the learner must justify |
|---|---|
| Shared base and extra traffic both exhausted, local enforcement off | Inspect the participant's traffic state before drawing conclusions from a wallet balance. |
| Estimate covered at prepare. A separate completed submission reduces the local balance below the exact cost by execute. | Identify the stage and the submitting party's local account. |
| A timeout and a wallet balance, with no traffic state or enforcement settings | Withhold a diagnosis. Request the failure stage, accounting settings and traffic snapshot. |

Each case includes a misleading clue, an explanation of each answer and a reference to the relevant operator documentation. The HTML and printable Markdown versions use the same values. An answer key maps each case to its expected decision in both languages.

## Architectural alignment

The exercise extends the [Synchronizer Traffic](https://docs.canton.network/global-synchronizer/deployment/synchronizer-traffic) and [Local Traffic Management](https://docs.canton.network/global-synchronizer/production-operations/local-traffic-management) guides. The shared allowance is tracked per participant. Optional local accounting can run without enforcement. When enforcement is active, an eligible submission can fail locally before it reaches the synchronizer. The exercise distinguishes CC from traffic units and explains the rights needed to read an account.

[User-paid traffic accounting](https://github.com/canton-foundation/canton-dev-fund/pull/527) provides the underlying capability. The approved [traffic purchase app proposal](https://github.com/canton-foundation/canton-dev-fund/pull/855) covers purchases. This pilot teaches the prior diagnostic decision. It adds no payment path, estimator, dashboard or live node integration.

### Backward compatibility

No backward compatibility impact. The materials record the documentation date and feature assumptions for each case.

## Milestones and deliverables

### Milestone 1 — Test the diagnostic cases · end of week 2

Publish the three additional cases, a bilingual glossary and the answer key. Two independent developers or operators will each try the cases and identify their next read-only check. Record first attempts, time and where help was needed. Publish anonymized observations and a revision log.

### Milestone 2 — Test transfer to a new incident · end of week 4

Prepare a new case with changed balances and a scoring rubric before the sessions. Three additional learners will try the revised exercise and then the unseen case individually, without the answer key. After all sessions, release the offline and printable exercise, facilitator sheet, assessment, rubric and results, including unsuccessful attempts. Offer a short linking note to the documentation maintainers.

## Acceptance criteria and adoption

- **M1** requires two completed external walkthroughs, including at least one in Simplified Chinese. Reviewers can match the reported misunderstandings or confirmations to the relevant case and revision decision.
- **M2** requires three new participants, both language editions represented, and at least two of the three correctly identifying both the limiting layer and a safe next check on the unseen case without hints within ten minutes. Report all attempts and assistance separately. An unmet target will be reported as such.
- Recruit through the Canton developer forum and the Node Deployment & Operations SIG, subject to channel access. No participants, endorsements or adoption are claimed in advance. If recruitment falls short, request a schedule review before claiming the milestone.

## Funding

The request is **12,000 CC** for an estimated 24 hours at 500 CC per hour. The preview is already available at no charge. No hosting, token purchase or participant incentives are budgeted.

| Milestone | Estimated work | Amount (CC) | Payment trigger |
|---|---|---:|---|
| M1 | 8 hours for cases, translation and initial walkthroughs | 4,000 | Committee acceptance of M1 |
| M2 | 16 hours for revision, learner sessions, testing and publication | 8,000 | Committee acceptance of M2 |

### Volatility stipulation

The four-week request is fixed in CC. If committee-requested changes extend the project beyond nine months, remaining milestones must be renegotiated for material USD/CC volatility.

## Capability, maintenance and reuse

The linked prototype demonstrates the applicant's approach. Browser checks in Chrome covered language switching, feedback and reset, with visual checks at desktop and mobile widths. These are browser checks only. The planned learner sessions provide separate evidence of use.

After release, @norewsin-web will keep the versioned materials on GitHub and review reported corrections on a best-effort basis. The text and fixtures will be available under CC0-1.0 and code under Apache-2.0. Maintainers can reuse the files independently. The project needs no server.

### Security and operations

Use fabricated examples only. The exercise collects no logs, keys, addresses or telemetry and sends no ledger requests. Volunteers provide feedback separately with consent. Publish aggregate scores and anonymous observations without production data or personal identifiers.

## Motivation and rationale

An operator can repeat the same decision with one variable changed without access to a node or a funded wallet. Five pilot participants are enough to spot unclear instructions, but too few to estimate network-wide demand.

## Co-marketing

Offer the Foundation a short bilingual walkthrough and a link to the public results for its developer channels.
