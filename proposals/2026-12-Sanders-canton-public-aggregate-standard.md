## Development Fund Proposal

| Field | Details |
|---|---|
| **Author** | Leo Sanders (leohoudinisanders-byte) |
| **Organization** | Individual |
| **RFP** | RFP 11 — Public verifiability (Financial Markets, Standards & Verification) |
| **Related work** | Ligero ZK Supply Cap Prover (PR #517, approved) and Fairmint Canton Asset Data Feed (submitted, IntellectEU Champion) — both complementary, see "Not a duplicate" below |
| **Champion** | Needs Champion |
| **Total Funding Request** | 450,000 CC |
| **Project Duration** | 9 months |
| **Status** | Submitted — awaiting review |
| **PR** | [#1360](https://github.com/canton-foundation/canton-dev-fund/pull/1360) |
| **Created** | 2026-12-09 |

---

## Abstract

Canton's privacy model is its core advantage, but markets still need credible public numbers: supply, issuance, burn, transfer volume, and holder concentration. Today those numbers are either unavailable, published by an issuer with no way for anyone to check them, or reconstructed ad hoc by each team that needs them. There is no shared, issuer-agnostic way to publish a public aggregate of on-ledger activity that a market participant can verify, compare across assets, and trust.

This proposal delivers that missing layer: an open-source **Public Aggregate Standard** for Canton — a Daml interface plus an off-ledger aggregation and attestation service — and a reference implementation proven on Canton Coin itself. Issuers publish aggregate values (supply, mint, burn, transfer count, holder bands) with a reproducible derivation method and an attestation, and any consumer can re-derive and check them. Aggregates only: no party-level data, no transaction disclosure, no change to Canton's privacy boundaries.

The work builds directly on a Canton Coin supply/burn analytics service I already operate in production, which continuously derives burn/mint ratios, net emission, and top-burner concentration from publicly observable CC transfers and reward rounds. This grant turns that working prototype into a standard any Canton issuer can adopt, and funds the alignment, hardening, and adoption work that a standard needs to actually be used.

## Specification

### 1. Objective

**Problem.** Canton intentionally keeps transaction details private. But markets rely on reliable public signals of price, demand, supply, and volume. Three failure modes are visible today:

* **Unverifiable issuer disclosure.** An issuer can publish "total supply" or "burned to date," but a consumer has no way to check the claim without being handed private data, and no way to compare two issuers' numbers because each defines its metrics differently.
* **Rebuild-per-consumer.** Every team that wants network or asset metrics writes its own ingestion against whatever happens to be publicly observable. That is duplicated cost, and each implementation silently disagrees with the others on definitions (is "burn" net or gross? does it include preapproval fees?).
* **Fragile foundations.** Publicly observable activity — such as certain Canton Coin transfers — may remain available, but metadata currently exposed through the Mediator may change. Tooling built on incidental metadata exposure will break, and its numbers will have been wrong in ways nobody could detect.

**Intended outcome.** A published, open standard for Canton asset aggregates, with a reference implementation and conformance tests, such that:

* Any issuer can publish supply, issuance, burn, transfer, and concentration aggregates under a shared, versioned definition.
* Any consumer can independently re-derive and verify a published aggregate rather than trusting it.
* Two issuers' numbers are comparable because the metric definitions are identical.
* The standard states exactly which data each metric requires, and degrades explicitly (not silently) when a data source is unavailable.

### 2. What Already Exists vs. What Is Net-New

**What already exists**

* Canton Coin is the network's native asset and its supply, mint, and burn are partly observable through public reward-round and transfer data. A working analytics service (mine, described below) already derives burn/mint ratio, 12h and 24h net emission, cumulative ratios, and top-burner concentration from those sources, and has been running continuously since late 2026.
* Splice already demonstrates the pattern of shared, governance-neutral Daml interface packages (for example `splice-api-featured-app-v1`). A shared interface package is an established architectural model on Canton, not a new invention.
* Individual issuers and indexers publish metrics, but on their own definitions and without a verification path.

**What is net-new**

* A **Daml interface package** defining how an on-ledger aggregate is published, versioned, and consumed in a provider-agnostic way. No such interface exists today.
* An **off-ledger derivation and attestation specification**: the exact, reproducible method for computing each metric from a stated data source, plus an attestation binding an issuer to a published value.
* A **conformance test suite** so that two independent implementations can be shown to agree.
* A **reference implementation**, Apache-2.0, that any issuer can run, and a public dashboard for Canton Coin metrics as the first real deployment.
* A **CIP** proposing the metric definitions and the interface for ecosystem adoption.

### 3. Implementation Mechanics

**On-ledger: the aggregate interface.**

A minimal Daml interface, in the same spirit as `splice-api-featured-app-v1`, with a versioned view:

* `assetId` — identifies the asset (Canton Coin, or an issued token).
* `metric` — a named, versioned metric key, e.g. `total_supply.v1`, `burned_to_date.v1`, `transfer_count_24h.v1`, `holder_band_concentration.v1`.
* `value` and `unit` — the aggregate and its denomination.
* `windowStart` / `windowEnd` — the period the aggregate covers (null for cumulative metrics).
* `derivationRef` — a reference to the published derivation specification the value was computed under, so the method is auditable alongside the number.
* `attestor` — the party asserting the value, and the attestation mode (issuer self-attestation, or third-party attestation).

Interfaces, not templates, so multiple issuers can implement the same interface without a shared operator, and so the standard does not require any party to hold anyone else's data.

**Off-ledger: derivation and attestation.**

1. **Specification.** Each metric is defined once, in a versioned document, with a precise algorithm and an explicit statement of the data it requires and the class of that data (publicly observable, node-local, or application-provided).
2. **Derivation service.** A reference service ingests the stated source, computes the metric, and emits both the value and a reproducible derivation record (input range, record counts, and a hash of the normalised input set) so a third party running the same code on the same inputs gets the same output.
3. **Attestation.** The issuer signs the published value. Verification means re-running the derivation against the stated source and comparing. Where the source is not public, the value is labelled `self_attested` rather than presented as verifiable — the standard's job is to make that distinction visible, not to pretend it away.
4. **Degradation.** If a source is unavailable, the service publishes `UNAVAILABLE` with a reason. It never emits a zero or a stale value silently. (This is not theoretical: I have had a partial-read failure produce a false -84% liquidity reading in my own tooling, which is exactly the failure class the standard must forbid.)

**Privacy boundary.** The standard publishes aggregates only. It defines minimum cohort sizes so that a small population cannot be inverted back to individuals, and it never requires transaction-level disclosure. Selective disclosure, if an issuer wants it, is an extension point rather than a requirement.

### 4. Long-Term Ownership and Maintenance Post-Merge

The specification, interface package, and reference implementation are Apache-2.0 and intended for Splice or an equivalent Foundation-hosted repository. I will maintain them for the duration of the grant and propose a maintenance arrangement for the following twelve months, consistent with how other Splice interface packages are maintained. The metric definitions are versioned, so a future change is a new metric version rather than a breaking change to consumers.

### 5. Architectural Alignment

This responds directly to RFP 11, which asks for progress toward public verifiability of key metrics and names, from simple to complex, standardized issuer tooling, selective disclosure, and cryptographic attestation. This proposal delivers the first rung properly — standardized, verifiable issuer tooling with a reproducible derivation and an honest attestation label — and leaves a clean extension point for TEE-backed or ZK-attested aggregates as those mature. It aligns with the Tokenomics (Modeling & Monitoring) and Token Standards SIGs, and it is deliberately compatible with RFP 20's warning that tooling must not depend on incidental protocol metadata exposure.

## Milestones and Deliverables

### Milestone 1: Specification, Community Alignment & CIP (months 1–2)

* Publish the metric definition specification for the initial metric set (supply, issuance, burn, transfer count, concentration).
* Open a CIP covering the metric definitions and the aggregate interface.
* Present to the Tokenomics (Modeling & Monitoring) and Token Standards SIGs; incorporate feedback.
* **Deliverable:** published spec v0.1, open CIP, and a written summary of SIG feedback and how it was addressed.

### Milestone 2: Interface Package & Reference Implementation (months 3–6)

* Daml interface package with versioned metric views, plus a minimal example issuer and consumer.
* Off-ledger derivation service and attestation verifier, Apache-2.0, with a reproducible derivation record.
* Public Canton Coin dashboard as the first live deployment (built on the existing analytics service).
* Conformance test suite: two independent implementations must agree on the same input set.
* **Deliverable:** tagged v1.0 release, CI-green conformance suite, and a live public dashboard.

### Milestone 3: Adoption, Documentation & Handover (months 7–9)

* Onboard at least three issuers or application teams to publish at least one metric under the standard.
* Developer documentation: how to implement an issuer, how to verify a published value, how to add a new metric version.
* Handover: repository transfer or publication into the Foundation-hosted location, plus a maintenance plan.
* **Deliverable:** three published adopters, documentation, and merged or Foundation-hosted repository.

## Acceptance Criteria

* Milestone 1 is complete when the spec is public, the CIP is open, and SIG feedback is documented and addressed.
* Milestone 2 is complete when the interface package and reference implementation are released under Apache-2.0, the conformance suite passes with two independent implementations, and the Canton Coin dashboard serves live values derived through the standard.
* Milestone 3 is complete when at least three independent adopters publish at least one metric, documentation is published, and the repository is in its long-term home with a maintenance plan.
* At every milestone, no published metric may be presented as verifiable unless its derivation can be reproduced by a third party from the stated source.

## Funding

| Milestone | Deliverable | Amount |
|---|---|---|
| **Milestone 1** | Specification, CIP, SIG alignment | 100,000 CC |
| **Milestone 2** | Interface package, reference implementation, dashboard, conformance suite | 200,000 CC |
| **Milestone 3** | Three adopters, documentation, handover | 150,000 CC |
| **Total** | | **450,000 CC** |

Funding is milestone-based and released on acceptance. A quarterly allocation with the committee's normal cadence is expected.

## Use of Funds

Engineering time for one experienced Canton engineer over nine months, covering specification writing, Daml interface work, the off-ledger derivation and attestation service, the public dashboard, conformance testing, adoption support for the first three integrators, and documentation. No new infrastructure of significance is required: the Canton Coin analytics service this builds on is already operating, and the dashboard runs on commodity hosting.

## Motivation

I operate Canton infrastructure and Canton analytics today. SupaNova is a Canton party and validator deployment I run, with registrar and fee-collection wallets in the same namespace as the validator nodes. I built and operate a public Canton Coin analytics service that continuously derives burn/mint ratios, 12-hour and 24-hour net emission, cumulative burn-to-mint ratios, and top-burner concentration from publicly observable transfers and reward rounds. I have also built a Canton swap broker service, and I track CIP activity closely, including CIP-0129 and CIP-0130.

That work is why this proposal exists. Running the analytics taught me precisely where Canton's public metrics break: definitions drift between implementations, a partial data read can produce a confidently wrong number, and a consumer has no way to tell a verified figure from a self-reported one. A standard that fixes the definitions and forces the derivation to be reproducible is the cheapest real improvement available to public verifiability on Canton, and it is the rung the RFP asks for first.

## Rationale

### Why this approach?

Because verification, not disclosure, is the bottleneck. Issuers are already willing to publish numbers; what is missing is a way for anyone to check them without being handed private data. A reproducible derivation plus an explicit attestation label delivers that without touching Canton's privacy model.

### Why a standard rather than another dashboard?

A dashboard answers the question for one asset, today. A standard answers it for every asset, and keeps answering it as Canton's privacy protections evolve. Dashboards are cheap; agreed definitions that two independent teams implement identically are the hard part, and that is what this funds.

### Not a duplicate

Two RFP 11 proposals already exist and this one has to be honest about both.

**Fairmint's Canton Asset Data Feed (CADF)** is the close one: an open pull-based feed format for asset-level metrics, Merkle-root anchored on Canton, with an open-source publisher, consumer and conformance validator, 2,400,000 CC, submitted with IntellectEU as Champion. It is a good proposal and it covers most of what I originally wrote here. I found it after drafting this, and I would rather say so than let a reviewer find it.

The difference is who is trusted. CADF is *issuer-declared*: the publisher decides what it discloses, and the Canton anchor proves that what it declared was declared, not that it is true. This proposal is the other half. It derives aggregates *independently* from publicly observable data and publishes a derivation record precise enough that any third party can replay it and get the same number, then compares the result against what an issuer declared. Anchoring a claim and recomputing a claim are different jobs, and a market needs both before a number is worth anything.

It also covers metrics CADF explicitly scopes out: holder concentration, transfer counts, and cross-issuer comparability under one definition set. CADF fixes a vocabulary per asset class; this fixes the measurement.

**Ligero's ZK Supply Cap Prover** (PR #517, approved, up to 10,000,000 CC) proves a supply *bound* cryptographically. This proposal supplies the agreed definition and reproducible derivation of the aggregate a prover would prove. Complementary in the same way.

So the honest framing is: RFP 11 now has a declaration layer funded (Ligero's proof, Fairmint's feed). What is still missing is the independent recomputation layer that makes a declared number checkable. That is what this asks to fund, and it is deliberately the smallest piece of the three.

### Risks, dependencies and operational impact

* **Dependency on public observability.** The standard states, per metric, which data class it needs. Metrics that can only be derived from data that may stop being public are labelled `self_attested`, not presented as verifiable. This is the mitigation for RFP 20's warning about incidental metadata exposure, and it is why the metric set is deliberately built on publicly observable CC transfers and reward rounds rather than Mediator metadata.
* **Adoption risk.** A standard with one implementer is a specification, not a standard. Milestone 3 is explicitly adoption-gated: three independent publishers, or that milestone does not pay. If adopters do not materialise, the honest outcome is a good specification and a maintained reference implementation, and I would rather report that than claim success on code alone.
* **Operational impact.** Read-only. Nothing in this proposal changes protocol behaviour, validator operation, or any existing Daml template. The reference service consumes public data and publishes aggregates.
* **Privacy risk.** Aggregate publication can leak through small cohorts. The standard sets minimum cohort sizes for concentration metrics, and refuses to publish a bucket below the threshold rather than rounding around it.
* **Key management.** Issuer attestations are signatures; the reference implementation will document signing practice and will not introduce a new shared secret.

### Why me?

Because the working version already runs. The grant is not funding a prototype from zero; it is funding the hardening, alignment, and adoption of something operating in production, by the person who hit its failure modes firsthand.
