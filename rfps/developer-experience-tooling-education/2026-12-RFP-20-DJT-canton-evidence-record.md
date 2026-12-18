## Development Fund Proposal

### The Canton Evidence Record: An Open Specification for Auditable Participant Activity on Canton

| Field | Details |
|---|---|
| **Author** | Tomi Brooks ([tomi-doublejump](https://github.com/tomi-doublejump)) |
| **Organization** | double jump.tokyo, Inc. ([doublejump.tokyo](https://doublejump.tokyo/en)) |
| **Implementation Partner** | Obsidian Systems |
| **RFP** | RFP-20, Indexers (primary). RFP-27, Security Monitoring, Auditability and Evidence (secondary) |
| **Roadmap Area** | Developer Experience, Tooling & Education |
| **Champion** | Needs Champion |
| **Total Funding Request** | 9,000,000 CC |
| **Project Duration** | ~7 months from grant approval (Milestone 1a ~4 weeks, Milestones 1 and 2 ~14 weeks, Milestone 3 ~7 months), plus 6 months of maintenance after delivery |
| **Status** | Submitted |
| **PR** | [#1376](https://github.com/canton-foundation/canton-dev-fund/pull/1376) |
| **Created** | 2026-12-18 |
| **Approved** | |
| **Label** | `regulatory-compliance` |

---

## Abstract

**Canton participants have no standard, portable format in which to give an external auditor a verifiable account of their on-ledger activity.**

Canton's own architecture requirements identify this gap. Transaction stream auditability is listed as a requirement: the ability to convince a third party such as an auditor that they have been presented with a complete transaction stream, with no omissions or additions. The documentation states the item is scheduled on the Daml roadmap. A companion Service Auditability requirement covers retention of requests and responses for manual third-party audit.

Protocol work on that requirement addresses the underlying capability. This proposal addresses the layer above it: the format. Even with the capability in place, there is no common structure in which a participant expresses an account of its activity, no agreed event taxonomy, and no defined way for records originating from multiple custodians and counterparties concerning the same entity to be read together without being merged.

This proposal funds an open Evidence Record Specification for Canton and an open-source reference implementation built independently of the applicant. It does not fund tax computation or accounting policy, which are jurisdictional and belong in commercial products.

---

## RFP Alignment

This proposal responds to RFP 20, Indexers, which names reporting and auditability among the capabilities the Foundation seeks to improve while preserving Canton's privacy boundaries. It also serves RFP 27, Security Monitoring, Auditability and Evidence, as an entity-level standard for compliance evidence.

### Response to RFP 20

**1. Data the proposal requires.** Per-Party holdings and transaction history for the Parties a participant declares in scope, offsets for continuity, and the validator operator's attestation of the Party list.

**2. Node-local, application-provided or publicly observable.** Node-local. Record content comes from the Ledger API at the hosting participant, read directly or through the Participant Query Store, which projects the same data. Party list attestation comes from the Admin API at the validator operator. Nothing depends on publicly observable data.

**3. Function without public involved-party metadata.** Unaffected. Records use only data that the participant's Ledger API and Admin API expose to it. No Mediator data is read. Access is granted explicitly by the participant and its validator operator.

**4. Privacy, access controls and selective disclosure.** Access is read-only and granted by the participant or its hosting operator. Scope declaration makes the boundary of each record explicit. A record contains only what the granting party is entitled to disclose, and composition across producers is additive rather than merging.

### Response to RFP 27

**Threats addressed.** Records that omit activity without saying so, records altered after extraction, accounts left outside a record without disclosure, and assets or periods a record cannot cover.

**Scope.** Entity level. The Parties a participant declares, over a stated period.

**Data sources.** As for RFP 20 above.

**Privacy, access control and selective disclosure.** As for RFP 20 above. A record is disclosed only to the recipient the participant chooses, such as its auditor.

---

## Specification

### 1. Objective

Define and publish an open specification for an Evidence Record: a standard, portable structure in which a Canton participant expresses a verifiable account of its on-ledger activity for the purpose of external audit. Demonstrate its implementability through an independently built open-source reference implementation.

The objective is the format and its adoption. Protocol changes, accounting policy, and tax computation are out of scope.

### 2. Implementation Mechanics

**Terminology.** Throughout, an "Evidence Record" is a structured, signed statement of a participant's own on-ledger activity, derived from interfaces that participant already has. "Scope declaration" means the participant's explicit statement of which Parties and node identities a record covers. "Composition" means combining records from different producers concerning the same entity without merging or silently reconciling them. Nothing here crosses chains, moves assets, or requires a party to see data it is not entitled to.

#### What exists to build on

Canton already provides the raw materials. Sequencer ordering gives a participant a gap-aware, signed message stream internally. The Ledger API does not expose that stream, so a record built from the Ledger API cannot use it to show omissions. Daml observer parties allow an audit firm to be designated on contracts and receive transactions directly. The Ledger API provides chronological update history for a participant's parties. The Participant Query Store projects ledger state and historical contract events into PostgreSQL for SQL query.

#### What is missing

These produce participant-specific, implementation-specific outputs. Two participants asked for a record of their activity are likely to produce two incompatible artifacts. An auditor receiving them cannot apply a consistent procedure, and neither record composes with a custodian's attestation covering the same entity.

#### What this specification defines

- **Event taxonomy.** A normalized vocabulary for what occurred on ledger, covering contract creation and archival, exercised choices, party role changes, and settlement events, not limited to token transfers.
- **Record structure.** Fields recorded per asset movement, since one transaction can move several assets between several parties: counterparty, asset and quantity, timestamped with record time, the time the network recorded it. Token Standard holdings carry an instrument ID and amount; other contracts follow a mapping defined in the specification. The structure also carries opening and closing holdings per Party for the period, identity and party attribution, and the participant node and extractor that produced the record.
- **Signing and provenance.** How the extractor signs a record, and how the record names its origin: the participant node, the synchronizers, the extractor version and the Ledger API offset range. The Ledger API carries no participant signature, so the signature binds the record to the extractor, not to the participant node. A hash or signature shows the record is unchanged since extraction. Whether it is accurate against source data is established separately, by an independent check.
- **Composition rules.** How records produced by different participants, custodians, and counterparties concerning the same entity combine, and how overlaps and gaps are represented rather than silently merged.
- **Scope declaration.** How a participant declares the set of Parties and node identities the record covers, and how that declaration is attested. In practice this means confirmation of the Party list from the participant or the validator operator hosting those Parties, so that the boundary of the claim is explicit and testable rather than assumed. Party labels, where provided, are marked as supplied by the entity.
- **Completeness tie-out and disclosed limitations.** A tie-out in which the closing balance recomputed from the period's transactions matches the node's holdings at period end, within the declared scope. A matching balance cannot by itself detect omitted entries that offset each other. The recorded Ledger API offset range shows which part of the participant's stream the record covers, but it does not show that the producing participant omitted no update. Completeness is claimed within the declared scope only; whether every Party an entity controls has been declared is confirmed separately. Evidence Records cover committed activity, so actions refused before commitment are outside their scope. Limitations such as the earliest date the node can serve, unmapped assets, gaps and extraction failures are fixed fields, so the conformance tests can check them. The procedure for checking for omissions against authorized Canton source data within the declared scope is defined in Milestone 1 and tested independently in Milestone 2.
- **Conformance.** What makes a record conformant, and a test suite an implementer can run.

**Reference implementation.** Working software that produces conformant Evidence Records from a live Canton participant whose node history covers the record period, drawing on the Ledger API and the Participant Query Store where appropriate. Published open source under a permissive license. Built by a party other than the applicant.

**Record production.** A party's hosting participant sees that party's contracts from the time it starts to host the party, so read-only Ledger API access at that participant, with Ledger API offsets establishing continuity, is sufficient to produce an Evidence Record for that period. Where a participant does not operate its own validator, the hosting operator grants that access. The verification model is confirmed in Milestone 1 design.

**Scope attestation.** Attestation of the Party list requires the Admin API, which sits at the validator operator level rather than the Ledger API. The validator operator attests, whether that operator is the participant itself or the validator hosting its Parties.

### 3. Architectural Alignment

The specification consumes existing Canton interfaces and introduces no protocol change. It aligns with the transaction stream auditability requirement already recorded in Canton's architecture documentation, addressing the presentation and interoperability layer rather than the underlying capability.

**Relationship to the Token Standard.** CIP-0056 and CIP-0112 govern assets and their movement: holdings, transfer instructions, allocations, and registry interfaces. An auditor's requirements span a participant's activity on Canton, which extends beyond token transfers. Token Standard events are one input the event taxonomy references by name; the record itself sits outside the Token Standard's scope.

**EventLog.** CIP-0112 lists traditional accounting among its aims, and its EventLog interface, now implemented in registry and Splice releases, is the closest the Token Standard comes to this work. The EventLog lets an application follow holdings changes in data it already holds. An Evidence Record is a signed, portable account of a participant's activity within its declared scope, which a party outside the producing application verifies and composes with records from other producers.

**Relationship to RFP 11.** RFP 11, Public verifiability, seeks ways to make key information verifiable without giving up confidentiality, including selective disclosure of private data to approved external parties. This proposal applies that principle to an entity's own activity, disclosed to a recipient it chooses, such as its auditor, rather than to public aggregate metrics.

### 4. Backward Compatibility

No backward compatibility impact. The specification defines an output format derived from existing interfaces. Nothing existing is modified or replaced.

---

## Milestones and Deliverables

Milestone 1a funds the applicant's early audit and review engagements. Milestones 1 and 2 deliver the specification and the reference implementation and are funded on delivery. Milestone 3 is paid per outcome, only on verified adoption. Dates are counted from grant approval, and each milestone is due no later than two months after its estimated delivery date.

### Milestone 1a — Review Engagements

- **Estimated delivery:** Approximately 4 weeks from grant approval
- **Deliverables and value metrics:** Signed engagements with the independent reviewers for Milestone 1, including at least one audit practice, and the auditor requirements delivered, evidenced by written confirmation from the reviewers. Milestone 1a covers only the applicant's early review engagements and requirements work; both the applicant and the implementation partner are funded in the later milestones.

### Milestone 1 — Evidence Record Specification

- **Estimated delivery:** Approximately 14 weeks from grant approval
- **Focus:** Definition and publication of the specification and conformance test suite, working with practicing auditors and accounting professionals. The specification builds on the auditor requirements delivered to the implementation partner in Milestone 1a, which extend the draft requirements already reviewed by the implementation partner. The audit practice's written review is completed within Milestone 1.
- **Deliverables and value metrics:** Published specification and conformance test suite under open license. Written review from at least two independent parties, of which at least one is an audit or accounting practice rather than a technology vendor.

### Milestone 2 — Independent Reference Implementation

- **Estimated delivery:** Approximately 14 weeks from grant approval, running alongside Milestone 1 from week 5
- **Focus:** Open-source implementation producing conformant Evidence Records from a live Canton participant, built independently of the applicant.
- **Deliverables and value metrics:** Conformant Evidence Record produced from the activity of a live participant whose node history covers the record period, passing the conformance test suite. An audit practice independent of the applicant, the implementation partner and the participant supplying the data checks the record against source data, holding visibility rights over the relevant contracts consistent with sub-transaction privacy, and documents its check in writing. The participant supplying live data is identified during Milestone 1. Source published under permissive license.

### Milestone 3 — Adoption

- **Estimated delivery:** Approximately 7 months from grant approval
- **Focus:** Acceptance of Evidence Records by audit practices, and production of conformant records by Canton participants. Adoption activities include workshops for audit practices and implementers, in Japan and online, run with the Japan Blockchain Association where possible. Once the specification is stable, the applicant will propose it as a CIP. This step is not a payment condition.
- **Deliverables and value metrics:** Outcomes are shown by written confirmation or on-ledger evidence. Evidence that is confidential can be shared with the Foundation alone.

**Audit acceptance.** At least one audit practice confirming in writing that, in an audit, assurance or advisory engagement involving a Canton participant's records, it assessed an Evidence Record and found it fit for use as audit evidence. The written assessment identifies the record, summarizes what the firm checked, and states the audit use it found the record suitable for, including any material limitations. An audit practice means a firm licensed to perform statutory audit in its jurisdiction. The engagement may be funded from this grant.

**Participant adoption.** At least two Canton participants producing conformant Evidence Records, of which at least one is unaffiliated with the applicant. An adopter means an entity operating or hosted on a Canton participant node that produces a record passing the conformance test suite. Unaffiliated means holding no equity, board, or contractual development relationship with the applicant. The Canton Foundation does not count as an adopter for the purposes of this milestone.

This milestone is weighted toward audit acceptance rather than participant count. Audit acceptance is the outcome that demonstrates the format serves its purpose, and it is the harder of the two to obtain. Participant numbers on Canton remain small, so a headcount target would measure network maturity rather than the value of this work.

**Payment structure.** Milestone 3 carries at least 40% of the total funding request, as capped, per-outcome payments released only on verified adoption, so that the Foundation does not fund uptake that does not occur. The specification and reference implementation in Milestones 1 and 2 are funded independently of this outcome. Within Milestone 3, audit acceptance releases 50% of the milestone amount. One 25% tranche is released by any qualifying participant and the other by a qualifying participant unaffiliated with the applicant; the two must be different participants.

Milestone 3 also funds integration support for early implementers. The first teams to build against a specification find gaps that need resolving quickly.

**Prospective adoption.** A Canton Super Validator, which is also a shareholder of the applicant, has described the problem in writing and agreed to review the draft format. As a shareholder of the applicant, it would count toward the participant adoption target once it produces a qualifying record, but not toward the unaffiliated requirement. The applicant also plans to engage an audit practice to review the requirements in Milestone 1 and validate the record in Milestone 2. Supporting correspondence is available to the Committee on request.

---

## Acceptance Criteria

The Tech & Ops Committee will evaluate each milestone against its own value metrics.

- **Milestone 1a.** Signed engagements with the independent reviewers, including at least one audit practice, and the auditor requirements delivered, confirmed in writing by the reviewers.
- **Milestone 1.** Specification and conformance test suite published under open license, with written review from at least two independent parties, at least one an audit or accounting practice.
- **Milestone 2.** A conformant Evidence Record produced from live participant activity, passing the conformance test suite, and checked against source data by an independent audit practice, which documents its check. Reference implementation published under permissive license.
- **Milestone 3.** The audit acceptance and participant adoption outcomes defined under Milestone 3, evidenced as described there.

Milestones 1 and 2 do not depend on adoption. They rely on independent parties for review and validation: reviewers in Milestone 1 and an independent audit practice in Milestone 2. Only Milestone 3 depends on adoption by parties outside the work.

---

## Funding

**Total Funding Request:** 9,000,000 CC

### Payment Breakdown by Milestone

- Milestone 1a — Review Engagements: 574,000 CC upon committee acceptance
- Milestone 1 — Evidence Record Specification: 2,626,000 CC upon committee acceptance
- Milestone 2 — Independent Reference Implementation: 1,840,000 CC upon committee acceptance
- Milestone 3 — Adoption: 3,960,000 CC upon verified adoption outcomes

Milestones 1 and 2 fund the specification and reference implementation independently of adoption outcomes. Milestone 3, at least 40% of the total, is paid as capped per-outcome amounts released only on verified adoption.

**Cost basis.** Implementation partner: 5,968,000 CC across Milestones 1 to 3 for the specification, reference implementation and conformance tests, including six months of maintenance after delivery. Applicant: approximately 3,030,000 CC, of which about 1,930,000 CC covers the applicant's own work (about 650,000 CC for auditor requirements and specification text, about 320,000 CC for reviewer and participant coordination, and about 960,000 CC for adoption and onboarding support); about 840,000 CC covers audit practice and independent review fees for the requirements review, independent check and Milestone 3 engagement; and about 260,000 CC covers adoption workshops. Applicant amounts converted at approximately US$0.0775 per CC (December 2026).

### Volatility Stipulation

The grant is denominated in fixed Canton Coin. Milestones 1 and 2 complete in approximately 14 weeks, and Milestone 3 in approximately 7 months from grant approval, so the project duration exceeds six months and the grant is re-evaluated at the nine-month mark.

---

## Co-Marketing

Upon release, the applicant will collaborate with the Canton Foundation on the following, at no additional cost to the fund:

- **Announcement coordination.** Joint announcement of the specification's availability across the applicant's and the Foundation's channels, in English and Japanese.
- **Technical write-up and case study.** Co-authored content explaining the specification and its use in an audit context.
- **Presentation to the Japanese accounting and audit profession.** The applicant and RIKYU, the accounting platform it acquired in 2026, are members of the Japan Blockchain Association, where the applicant's CEO served on the board of directors from 2021 to 2026. The association's accounting subcommittee published practical guidance on accounting for digital assets in March 2026 and co-hosts a joint forum on Web3 accounting and audit with the Japanese Institute of Certified Public Accountants, and its members include Japan's four largest audit firms. We plan to present the specification through these channels, which reach the constituency that determines whether an evidence format is usable in practice.
- **Ecosystem and developer promotion.** Publication through the applicant's product documentation and channels, and coordination with the Canton Marketing Committee.
- **Adopter showcase.** Public case study with at least one named adopter, subject to its consent, once Milestone 3 outcomes are in place.

---

## Motivation

**The requirement is already recognized.** Canton's architecture documentation lists transaction stream auditability as a requirement scheduled on the Daml roadmap: convincing a third party such as an auditor that they hold a complete transaction stream with no omissions or additions. This proposal does not assert a novel problem; it addresses the interoperability layer that a capability alone does not provide. The Foundation's roadmap, citing its DevRel survey, reports that Transaction Debugging & Observability was the lowest-rated area in Q1 at 2.55 and remained tied for lowest in Q2 at 3.26.

**Who benefits.** Many of Canton's participants are regulated financial institutions, for which external audit is a statutory obligation rather than a discretionary process. On that basis we expect most institutional participants to fall within scope of this problem; the entities outside it would be unregulated holders with no reporting obligation. The binding question is not whether participants need auditable records but when their on-ledger activity becomes material enough to require them.

We therefore expect adoption to begin with participants that already have recurring on-ledger activity to account for, principally validators receiving rewards, custodians reporting client positions, and issuers. Beyond participants, the specification benefits audit practices, which today have no consistent procedure for examining a participant's Canton activity and no commercial stake in which vendor a participant selects, and vendors, for whom a common target format reduces per-client integration work.

**Why a standard rather than tooling.** Absent a common format, each participant, custodian, and vendor will produce a different one. That outcome is worse than the status quo: it creates vendor lock-in for participants, inconsistent evidence for auditors, and a per-vendor learning cost for every audit practice entering the ecosystem. Agreeing on a standard before that fragmentation avoids the integration and migration work of reconciling formats afterwards.

**Who authors this.** Writing an evidence record specification requires two kinds of knowledge that rarely sit in one place: what an auditor requires and will accept, and how Canton actually works. The applicant brings the first through RIKYU. RIKYU's founder served as vice-chair of the Japan Blockchain Association's tax subcommittee from December 2025, where he worked on Japan's annual crypto tax reform proposals, and, as a member of its accounting subcommittee, contributed to the association's March 2026 practical guidance on accounting for digital assets. He is additionally engaged with the Japanese Institute of Certified Public Accountants through joint sessions with the profession. The protocol knowledge is supplied by the implementation partner, which is also why the reference implementation is built independently. Neither party would be well placed to write this alone.

**Evidence of demand.** Listed Japanese corporations operate under J-SOX internal control requirements, and corporate holdings of digital assets carry their own tax treatment, which makes complete and auditable transaction records a statutory necessity rather than a preference. In the applicant's operating experience, audit firms in Japan frequently decline to audit positions held outside centralized exchanges, because no settled method exists for establishing that a participant owns what it claims to own on-ledger. Where a bank or an exchange can attest to a transfer, on-ledger activity has no equivalent attesting party, so companies leave assets on exchanges rather than transact on-chain.

A Canton Super Validator, which is also a shareholder of the applicant, provided written input from the team member who manages its treasury. It reported that it has no authoritative source of transaction data, since public explorers show differing data; that public explorers offer very limited ways to extract the historical balances it needs for monthly statements; and that analyzing transactions through explorers is almost impossible because Party IDs cannot be tagged or grouped. It also noted that it had lacked a comprehensive picture of the wallets holding its assets. It described the situation as fine for its current needs but expected it to become difficult once it holds many wallets across businesses.

The Japan Blockchain Association published practical guidance on accounting for digital assets in March 2026, addressing audit treatment of compound transactions. The need sharpens as domestic yen stablecoins reach corporate balance sheets, since companies holding them will need auditable records for those positions.

Japanese institutional activity on Canton is also accelerating. In November 2026, Nomura Holdings and BOOSTRY were selected as Canton Super Validators, and in December 2026 Nomura Research Institute and Digital Asset signed an MOU to onboard Japanese financial institutions and connect Canton to NRI's I-STAR back-office platform, which covers settlement, balance management, accounting and external reporting.

Japan is cited as evidence that this demand exists and is imminent. It is not the scope boundary; the specification is jurisdiction-neutral by design, with jurisdictional treatment deliberately excluded.

**On timing.** Comparatively few participants yet need audit-grade records of their Canton activity, and the applicant does not claim the pain is currently acute across the network. That is the argument for acting now. A common format is easier to agree while one or two implementations exist; once several vendors, custodians and audit practices have each settled on their own conventions, aligning them requires unwinding work already done. One open-source Canton accounting subledger has already been approved and a second proposed, each with its own audit evidence package. That is an early sign that separate formats are being designed, and the Evidence Record is the common format both could use.

---

## Rationale

**Why this cannot simply extend what exists.** The Participant Query Store is a query layer over a participant's own data, and the Ledger API is a stream of a participant's own updates. Both are inputs to an Evidence Record and neither is a substitute for one, because neither defines a portable structure, an attribution model, or composition rules across parties. Extending the Participant Query Store would produce a better tool for one participant, not a record that another party can interpret consistently. The Token Standard defines asset semantics, not an account of participant activity. The gap is at the interoperability layer, which is where specifications rather than components belong.

**Why existing vendor tooling does not close the gap.** Capable commercial subledgers already integrate with Canton and serve participants well, producing accounting output and reporting for their own customers. Each vendor defines its own structure, so a record produced by one is not guaranteed to be interpretable by a party that is not its customer, does not compose with a custodian's attestation or a counterparty's record covering the same entity, and gives an audit practice no consistent procedure across engagements. A specification is what allows records from different producers to be read the same way, and it is complementary to vendor tooling rather than a substitute for it. Vendors would implement it; the specification exists so that what they produce is interoperable. There is precedent for this division of roles. The OECD's Standard Audit File for Tax (SAF-T) is a portable format in which an entity gives a tax authority a verifiable account of its transactions, and enterprise systems such as SAP implement it rather than define it. SAF-T adoption was driven by tax authority mandates, which Canton does not have, so it is cited here as a format precedent rather than as evidence that adoption follows.

**Relationship to other proposals.** The Evidence Record is a format, not a tool, and it is designed to sit alongside the work below rather than compete with it.

- **Accounting subledgers.** OS Ledger ([#866](https://github.com/canton-foundation/canton-dev-fund/pull/866), approved) and Noves ([#970](https://github.com/canton-foundation/canton-dev-fund/pull/970), proposed) each turn ledger activity into journal entries, with their own audit evidence package. The Evidence Record does not book entries, close periods or export to a general ledger. It defines the record such tools can emit, so that evidence from either can be read alongside evidence from any other tool, and the Foundation does not need to pick one vendor's package as the standard.
- **Refusal records.** [#860](https://github.com/canton-foundation/canton-dev-fund/pull/860) records actions a control refused, which would otherwise leave no ledger record. An Evidence Record covers committed activity, and the two are complementary.
- **Indexing.** The Participant Query Store and other indexers improve how a participant queries its own data. They are inputs to an Evidence Record, not a record another party can verify.
- **Public network data.** Proposals that publish public network data, such as [#1119](https://github.com/canton-foundation/canton-dev-fund/pull/1119)'s daily record of issuance, rewards and traffic, cover what anyone can observe. The Evidence Record covers a participant's private activity, disclosed to a recipient it chooses.

**Why the specification and the first commercial product must be separated.** A party that both writes a standard and ships the first product on it has an incentive to shape the standard around its own implementation. The reference implementation is therefore built independently of the applicant, and both specification and implementation are published under open license. Any vendor, enterprise, in-house team, or audit practice may implement against the specification without reference to the applicant.

**Applicant capability, stated plainly.** double jump.tokyo operates N Suite, an enterprise key management and governance platform in production with Japanese enterprises including KDDI, and in 2026 acquired RIKYU ([rikyu.io](https://rikyu.io)), a crypto and stablecoin accounting platform integrating 48 blockchains and 18 exchanges. RIKYU reconciles computed balances against node-reported balances per transaction, with differences investigated to the first diverging transaction rather than tolerated, and a default comparison precision of eight decimal places. The applicant's CEO contributed to building infrastructure for numerous financial systems at Nomura Research Institute before founding double jump.tokyo in 2018. The applicant maintains MIT-licensed open-source key management tooling, including [nsuite-mpc-key-export](https://github.com/nsuiteio/nsuite-mpc-key-export), alongside its broader work at [github.com/doublejumptokyo](https://github.com/doublejumptokyo).

RIKYU's reconciliation depends on an externally observable balance. Where no such balance exists, RIKYU already falls back to reconstructing positions from event history: staked assets are tracked by transferring quantities between an on-chain balance and a staking balance on stake and unstake events, because the staking contract's holdings are not visible at the wallet address. Independent verification against the staking provider's actual balance is not implemented and requires per-protocol work. This is the same problem Canton presents everywhere rather than in one asset class, and it is the direct origin of this proposal.

RIKYU's founder's standards work is described above. The applicant's relevant experience is therefore in standards participation in this subject area, not solely in product development.

**Implementation partner.** Obsidian Systems ([github.com/obsidiansystems](https://github.com/obsidiansystems)) builds Daml and Canton systems for financial market infrastructure. Its co-founder sits on the Canton Foundation board and it holds seats on five Canton Network committees. Obsidian is a named co-submitter on a Canton Foundation grant for traffic based application rewards, delivered and paid, and runs a standing Splice contribution team. Its Canton work includes tokenized collateral workflows through Digital Asset and a tokenization platform for a national exchange in Latin America. Obsidian assigns the team at project start.

**Risks and dependencies.** The main dependencies are outside parties. Milestone 1 needs an audit practice to review the specification, and Milestone 2 needs one to check a record against source data; the applicant signs the Milestone 1 engagement in Milestone 1a, and audit fees are included in the cost basis. Milestone 2 also needs a live participant whose node history covers the record period, and visibility for the independent audit practice over the relevant contracts; both are confirmed during Milestone 1. Operators can prune node history, so each record discloses the earliest date its node can serve. The work uses the Ledger API and Admin API as they stand and introduces no protocol change. The operational impact on a participant is read-only Ledger API access and an attestation of its Party list from its validator operator. Milestone 3 depends on adoption the applicant does not control, which is why it is paid only on verified outcomes.

**Stewardship.** For six months after delivery, the implementation partner maintains the reference implementation and conformance tests, and the applicant maintains the specification text and supports implementers, including audit practices. Thereafter the work continues as an open, community-maintained project in a public repository that accepts outside contributions under a documented change process.

The applicant's commercial interest is disclosed: RIKYU would implement the specification, as may any other vendor, including RIKYU's competitors, on the same terms. The specification defines a format and confers no exclusive implementation rights; commercial differentiation remains in interpretation, jurisdictional tax computation, reporting surfaces, integrations, and support, none of which are funded by this grant.
