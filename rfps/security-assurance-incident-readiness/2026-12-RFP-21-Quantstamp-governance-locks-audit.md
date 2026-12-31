## Development Fund Proposal

| Field | Details |
|---|---|
| **Author** | Jonathan Mevs |
| **Organization** | Quantstamp |
| **RFP** | RFP-21 |
| **Champion** | Wayne Collier, Digital Asset |
| **Total Funding Request** | 227,500 CC |
| **Project Duration** | 2 weeks |
| **Status** | Draft |
| **PR** | |
| **Created** | 2026-12-29 |
| **Approved** | |
| **Label** | `onchain-governance` |

---

## Abstract

Quantstamp will audit the governance locks that [CIP-0127](https://github.com/canton-foundation/cips/blob/main/cip-0127/cip-0127.md) added to Splice, as released in [Splice 0.10.0](https://github.com/canton-network/splice/releases/tag/0.10.0). Super Validators and Featured Apps use these locks to meet their Canton Coin locking requirements.

The audit focuses on the safeguards that protect locked Canton Coin and how they can be independently verified. We will deliver a public audit report and, based on the audit results, a public write-up intended for custodians and their risk and compliance teams.

---

## Specification

### 1. Objective

**Problem:** In compatibility mode, a lock is a pending transfer offer to a fixed lock manager party. The [Canton documentation](https://docs.canton.network/overview/reference/governance-locks) states that this party's fingerprint does not correspond to any private key, and that the party cannot perform or accept transfers. Anyone relying on the locks needs a way to verify this independently. Quantstamp will review these safeguards and provide an assessment that they can check themselves.

**Intended outcome:** Super Validators, Featured Apps and their custodians have a public, independent assessment of how locked Canton Coin is protected, which they can use in their own risk reviews.

### 2. Implementation Mechanics

**In scope**, at Splice 0.10.0, commit [`4dc85cc`](https://github.com/canton-network/splice/commit/4dc85cc2eb9b3451f5c38d992fa30ada958e80e8):

- `GovernanceLock.daml`
- `GovernanceLock/Request.daml`
- `GovernanceLock/Substitution.daml`
- `GovernanceLock/Transfer.daml`
- The governance lock parts of `AmuletConfig.daml`, `DsoRules.daml` and `ExternalPartyAmuletRules.daml`

**Questions the audit will answer:**

1. **Lock manager key:** Can anyone generate or register a key for the lock manager party, become active as that party and accept the transfer offers?
2. **Lock manager authority:** If someone could act as the lock manager party, does any path in the Daml code let them move the locked funds?
3. **Other parties:** Can anyone other than the lock owner move funds that are locked through a transfer offer to the lock manager?
4. **Changes to the rules:** Can any entity or group change or impair the lock manager's allowed actions without a Daml or Splice upgrade voted in by the Super Validators?
5. **Inadvertent loss:** Can creating or managing a lock through a transfer to the lock manager lead to an inadvertent loss of funds, and which user mistakes does the code not protect against?

**Method:** Our auditors will manually review the in-scope code against CIP-0127. They will trace each lock action from the transfer request through locking, unlocking, vesting, withdrawal, substitution and transfer of a lock. For the lock manager key, they will also review how Canton derives party fingerprints and registers keys, as far as needed to answer questions 1 and 2. They will also test the safeguards already in place: the lock manager's fixed fingerprint, the separate code path for transfers to the lock manager, and the checks on transfer memos and Featured App parties.

**Write-up:** In addition to the audit report, we will include a short write-up intended for custodians. Based on the audit results, it will answer the following questions:

- What cryptographic and protocol safeguards prevent unauthorized control of the lock manager or acceptance of the transfers?
- How can a custodian verify those safeguards independently?
- What residual risks or additional security considerations remain?

We will share a draft of the write-up with the Security Subcommittee and address one round of comments before we publish it.

**Out of scope:**

- Code added after Splice 0.10.0, including later CIP-0127 increments
- Scala automation, wallets and custodian integrations
- Protection against mistyped Super Validator names, which depends on [separate work](https://github.com/canton-foundation/cips/pull/273) to record Super Validator rights owners on-ledger. The audit will note this as a known user risk.
- A full review of Canton's topology management and cryptography, beyond what questions 1 and 2 need

### 3. Architectural Alignment

- **[CIP-0127](https://github.com/canton-foundation/cips/blob/main/cip-0127/cip-0127.md)** is the specification that we will review the code against. It implements the locking requirements of [CIP-0105](https://github.com/canton-foundation/cips/blob/main/cip-0105/cip-0105.md) for Super Validators and [CIP-0116](https://github.com/canton-foundation/cips/blob/main/cip-0116/cip-0116.md) for Featured Apps.
- **[#968](https://github.com/canton-foundation/canton-dev-fund/pull/968)** funded the implementation of CIP-0127. This proposal adds an independent audit of its first milestone, [Compatibility Mode](https://github.com/canton-foundation/canton-dev-fund/issues/1128).
- **[RFP 21](https://github.com/canton-foundation/canton-dev-fund/blob/main/2026-2028-strategic-roadmap.md#requests-for-proposals)** asks for independent security assessments, including targeted assessments of high-risk components. It points to [#410](https://github.com/canton-foundation/canton-dev-fund/pull/410), which funds reviews of 11 core Canton components. The governance locks are not one of them, so this proposal does not overlap with that program.

### 4. Backward Compatibility

*No backward compatibility impact.* The audit does not change any code. Digital Asset and the Splice maintainers decide on any fixes.

---

## Milestones and Deliverables

### Milestone 1: Governance Locks Audit and Write-up

- **Committed Date:** January 8, 2027 for the audit report and write-up, and January 15, 2027 for the final report, based on a January 4, 2027 start
- **Focus:** An independent audit of the governance locks in Splice 0.10.0, centered on the security of the lock manager party
- **Deliverables / Value Metrics:**
  - An audit report with a severity and a recommended fix for each finding
  - A write-up intended for custodians that answers the three questions in Section 2
  - One fix review, completed within 5 business days after we receive the fixes, and a final report with the status of each finding

---

## Acceptance Criteria

The Tech & Ops Committee will evaluate completion based on:

- The audit report answers each of the five questions in this proposal, with the reasoning and evidence for each answer
- The write-up explains the lock manager safeguards in a form that the Foundation can share with any custodian
- The write-up includes steps that a custodian can follow to verify the safeguards without relying on Quantstamp or Digital Asset
- We deliver both documents to the Foundation for public release, so that any Super Validator, Featured App or custodian can use them

---

## Funding

**Total Funding Request:** 227,500 CC

### Payment Breakdown by Milestone

- Milestone 1 _(Governance Locks Audit and Write-up)_: 227,500 CC upon committee acceptance

The request covers the audit, the write-up and one fix review.

### Volatility Stipulation

The project duration is under 9 months. Should the project timeline extend beyond 9 months due to Committee-requested scope changes, any remaining milestones must be renegotiated to account for significant USD/CC price volatility.

---

## Co-Marketing

Upon release, Quantstamp will collaborate with the Foundation on:

- Announcement coordination
- Sharing the write-up with custodians, Super Validators and Featured Apps

---

## Motivation

CIP-0105 ties Super Validator weight to locked Canton Coin, and CIP-0127 moves those locks on-chain. Super Validators that hold their Canton Coin with a custodian need that custodian to support the locks. An independent assessment gives custodians a shared basis for their own risk reviews.

The [MainNet configuration](https://github.com/canton-foundation/configs/blob/main/configs/MainNet/approved-sv-id-values.yaml) currently names 61 Super Validator rights owners. Until custom controllers are available, any of them that lock Canton Coin on-chain must use compatibility mode, and so must Featured App providers. The result is relevant to all of them and to the custodians that hold their Canton Coin. One public assessment also saves each custodian from having to commission its own.

---

## Rationale

**Why an independent audit:** The Canton documentation already explains that the lock manager has no private key. An independent audit adds assurance from a party that did not build the system, along with a way to verify the claim.

**Alternatives considered:** Custodians could rely on the existing documentation, but it comes from the teams behind the system. Adding the locks to the #410 program would mean extending its approved list of components. A separate, targeted audit covers the locks directly and builds on the existing CIP-0127 specification and documentation.

**Why Quantstamp:** We audited Canton Coin in [2025](https://certificate.quantstamp.com/full/canton-coin-an-implementation-of-splice-amulet/d95ae8a5-34b5-4245-8afc-bfd5435e4632/index.html) and [2026](https://certificate.quantstamp.com/full/canton-coin-2026-audit/7719ab33-0012-4bb6-bf6c-ce3c0335a93d/index.html), so we already know the Splice code that the locks build on. The governance locks were added after the commit that we reviewed in 2026, so neither audit covered them.

We have also audited several other projects in the Canton ecosystem. Quantstamp has been a leading web3 security provider since 2017, with more than 1,400 audits completed.

**Risks and dependencies:** The audit has no operational impact on the network. If it leads to fixes, the date of the final report depends on when we receive them.

**Reuse and maintenance:** The report and write-up will be public, and anyone can share them. The deliverables are documents, so there is no software to operate after the grant. The report applies to the commit above, and later changes to the locks would need their own review.
