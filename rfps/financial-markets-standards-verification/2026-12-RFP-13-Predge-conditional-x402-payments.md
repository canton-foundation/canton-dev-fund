## Development Fund Proposal

### Proposal Information

| Field | Details |
|---|---|
| **Author** | Amir Latypov, hello@predge.io, GitHub @predge-ai |
| **Organization** | Predge (not incorporated yet, applying as an individual) |
| **RFP** | RFP 13, Payments and DeFi |
| **Champion** | Needs Champion |
| **Total Funding Request** | 600,000 CC |
| **Project Duration** | 7 months: 16 weeks of building, then a 3-month adoption window |
| **Status** | Submitted |
| **PR** | |
| **Created** | 2026-12-21 |
| **Approved** | |
| **Label** | `financial-workflows-composability` |

---

## Abstract

An x402 payment on Canton is final when it is made. If the paid work never arrives, the payer can only ask for a refund. That is fine for a very small API call. It is a problem for a dataset, a GPU rental or a job done by an AI agent.

We propose an open Daml module that makes such a payment conditional. The payer locks the amount with a committed allocation from Token Standard V2 (CIP-0112). A verifier that both sides chose in advance checks the delivery against terms fixed before the work started, and signs a verdict. The contract then pays the provider, refunds the payer or splits the amount. If no verdict arrives by the deadline, the payer takes the money back alone.

Everything is Apache-2.0. The verifier is a setting in each payment, so nobody has to use Predge.

---

## Specification

### 1. Objective

One objective: let any Canton application that takes x402 payments say "pay only if the delivery meets these terms", without writing its own escrow.

**Who has this problem.** Applications that sell work which can fail after payment: data deliveries, compute, multi-step agent jobs. Our evidence so far comes from outside Canton, where five businesses pay Predge. On Canton we have opened the discussion (https://forum.canton.network/t/9489) but we don't have a committed application yet. That is why 40% of this budget is paid only for adoption.

**In scope:** the conditional payment contract, its connection to an x402 facilitator, the verdict format, a command-line checker, a small TypeScript library, and a record for an auditor.

**Out of scope:** a new facilitator or payment rail, a new token or holding type, agent reputation, a dispute court.

### 2. Implementation Mechanics

**Flow**

1. Payer and provider agree on terms, for example "HTTP 200, valid JSON, these fields are not empty". The terms are hashed.
2. Both sign a `ConditionalPayment` contract that names the verifier, the auditor, the amount, the terms hash and the deadline.
3. The payer creates a committed allocation for the amount, with `settlementDeadline` set to the same deadline.
4. The provider delivers. The verifier checks the delivery and signs a verdict with the amount owed and the amount refunded.
5. The verifier exercises `Settle` on the contract. The allocation is settled exactly as the verdict says.
6. If there is no verdict in time, the allocation can no longer be settled and the payer withdraws it.

**Why a committed allocation.** CIP-0112 already defines what we need: once committed, funds stay locked until the executors settle or cancel, the settlement deadline passes, or the asset admin expires the allocation. After the deadline the payer can withdraw. So we don't build our own lock.

**Who can move the money.** The planned executors are the payer and the provider, both signatories of `ConditionalPayment`. The verifier controls only the `Settle` choice, and that choice checks that:

- the payment is still open and the deadline has not passed;
- the verdict names this payment and the same terms hash;
- owed plus refunded equals the locked amount.

The verifier can't send funds to anyone else, and neither side can settle alone. A partial payment uses the transfer legs that CIP-0112 lets executors add at settlement.

This is a design from reading the standard. We have not built it on V2 yet. We will review the executor set-up with the Token Standards SIG before writing the contract, and Milestone 1 includes a written answer to that review.

**The verdict** is an Ed25519 signature over canonical JSON. It covers the payment id, the terms hash, a digest of the delivery, the amounts and the issue time. Anyone can check it offline. The signature is stored with the settlement. The authority on the ledger comes from the verifier's party.

**The record for an auditor.** Settlement creates a contract with the auditor as a stakeholder. It holds the verdict and hashes, never the delivered data. We tested what this protects against on a local Canton 3.6.1 network. After the operator pruned its node, the auditor's own node still had all 20 records. A party that had only been a plain observer of the contract had none, because it never received the non-consuming exercises. Rume Dominic (#860) published this result first. We repeated it with our own contract.

**x402.** We use the existing facilitators and don't fork them. The seller offers the conditional option next to the normal one. Whether this is an extension inside a facilitator or an adapter in front of it will be agreed with FTP, the authors of #78.

### 3. Architectural Alignment

- **CIP-0112 / CIP-0056:** funds are locked and settled only through the token standard, so the module works with any asset whose registry supports committed allocations.
- **#78 (x402 on Canton):** we add the step after payment that #78 does not cover.
- **Privacy:** the contract is visible to the payer, provider, verifier and auditor. The delivered data stays off the ledger.
- **SIGs:** Financial Workflows and Composability first, then Token Standards and dApp Integration.

### 4. Backward Compatibility

No backward compatibility impact. Conditional payment is optional and normal x402 payments don't change. It needs an asset with V2 support.

---

## Milestones and Deliverables

### Milestone 1: Working module on DevNet
- **Committed Date:** 6 weeks after approval
- **Focus:** the full flow with a test asset, reviewed by people who know the standard
- **Deliverables / Value Metrics:**
  - The contracts, with tests, in a public repository.
  - Full payment, partial refund, full refund and withdrawal after the deadline, each shown on DevNet.
  - Three failure cases shown and refused: a retry that would charge twice, a verdict after the deadline, and a verdict signed for different terms.
  - A written summary of the design review, with every comment answered.

### Milestone 2: MainNet and a second verifier
- **Committed Date:** 11 weeks after approval
- **Focus:** proof that it works in production and doesn't depend on Predge
- **Deliverables / Value Metrics:**
  - The contracts on MainNet, with an x402 facilitator connected.
  - At least one MainNet payment settled by a verifier that Predge does not control.
  - A security review of the contracts by someone outside Predge, published with our answers. If the committee wants a full external audit, we would scope it separately.

### Milestone 3: Adoption
- **Committed Date:** library and guides 16 weeks after approval, adoption window closes 3 months later
- **Focus:** independent use
- **Deliverables / Value Metrics:**
  - TypeScript library, a guide for applications and a guide for running a verifier. These are not paid for separately. They must be accepted before the first tranche.
  - Five tranches of 48,000 CC, one for each independent organization that settles at least 20 conditional payments on MainNet for its own users or its own purchases.

---

## Acceptance Criteria

The Tech & Ops Committee will evaluate completion based on:

- Deliverables completed as specified for each milestone
- Demonstrated functionality or operational readiness
- Documentation and knowledge transfer provided
- Alignment with stated value metrics

For this project:

- **Milestone 1:** a committee member can run the four outcomes and three failure cases on DevNet from our instructions.
- **Milestone 2:** MainNet references for the payments, including one settled by a verifier that isn't Predge.
- **Milestone 3:** each organization confirms its use in public or to the committee. Our own traffic, traffic we pay for and wallets we fund do not count. A tranche that nobody earns is not paid.

---

## Funding

**Total Funding Request:** 600,000 CC

### Payment Breakdown by Milestone

| Milestone | Amount (CC) | When it is paid |
|---|---|---|
| Milestone 1: Working module on DevNet | 180,000 | Upon committee acceptance |
| Milestone 2: MainNet and a second verifier | 180,000 | Upon committee acceptance |
| Milestone 3: Adoption | 240,000 | In five tranches of 48,000 CC, one for each independent organization that qualifies |

### Volatility Stipulation
The project duration is under 9 months. Should the project timeline extend beyond 9 months due to Committee-requested scope changes, any remaining milestones must be renegotiated to account for significant USD/CC price volatility.

---

## Co-Marketing
Upon release, the implementing entity will collaborate with the Foundation on:

- Announcement coordination for the first conditional payment on MainNet
- A technical article on committed allocations for payment on delivery
- A public example that other teams can copy

---

## Motivation

x402 makes it easy for software to pay for something. It says nothing about whether the thing arrived. Each team that needs that answer has to build an escrow and decide who judges the delivery. One shared module avoids the repeated work and gives Canton an open, working example of committed allocations outside trading.

The part of the ecosystem that benefits is applications that charge for work which can fail after payment. We don't have a reliable count of these on Canton and would rather not invent a percentage. The adoption tranches are our test of it.

## Rationale

- **Extend what exists.** The lock comes from CIP-0112 and the payment from the x402 facilitators. What is new is the contract that connects them to a verdict.
- **The verdict is made off the ledger.** Checking a delivery means looking at data that is often large or private.
- **One contract, one outcome.** Settlement archives the contract and stops working at the deadline, so a late verdict and a withdrawal can't both succeed.
- **Alternatives.** Manual refunds leave the payer without a guarantee. An allocation the payer can withdraw at any time leaves the provider without one. A single built-in verifier puts one company in the middle.

**Related proposals.** #78 funded the payment itself. #859 (Payvol) covers payment intents and reconciliation, up to the point where the payment settles. #860 records actions an agent was refused. We record whether paid work was delivered.

**What we have already**

- Signed delivery verdicts in production: format at https://predge.io/docs, keys at https://api.predge.io/.well-known/predge-keys.json, open-source receipts with a Canton profile at https://github.com/predgeAI/x402-receipts.
- The same escrow and verdict idea on EVM chains, in Solidity. In our own test on Arc mainnet in November, GPU days were settled one by one, and a day where the GPU was swapped for a weaker one was refunded.
- Daml: a receipt record tested on a local sandbox and the pruning test above. We have not run a Daml application on DevNet or MainNet yet.

**Risks**

- V2 support differs between assets. Milestone 1 uses a test asset. For MainNet we will pick one whose registry supports committed allocations and name it before Milestone 2.
- A verifier can be wrong or go silent. Silence ends in a withdrawal by the payer. A wrong verdict is signed and public to the parties, and they can choose another verifier next time. This module does not reverse a settled payment.
- Predge is a small team. The code is open and has no Predge service in the settlement path, so others can run it.

**After the grant.** Predge maintains the module for at least 12 months after Milestone 3. We earn money by running a verifier, on the same terms as any other verifier. The contracts, library and format stay free.
