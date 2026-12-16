## Development Fund Proposal: Multi-Synchronizer General Availability - Canton Protocol and LAPI

| Field | Details |
|---|---|
| **Author** | hrischuk-da |
| **Organization** | Digital Asset |
| **RFP** | RFP-5: [Multi-synchronizer support for protocol, application development and operations](https://github.com/canton-foundation/canton-dev-fund/blob/main/2026-2028-strategic-roadmap.md) |
| **Champion** | Curtis Hrischuk, Digital Asset |
| **Total Funding Request** | 24,300,000 CC |
| **Project Duration** | 11 months |
| **Status** | Submitted |
| **PR** | [#1367](https://github.com/canton-foundation/canton-dev-fund/pull/1367) |
| **Created** | 2026-12-12 |
| **Approved** | |
| **Label** | `canton-protocol-multi-synchronizer` |

---

## Abstract

This is a grant proposal for Digital Asset to move the multi-synchronizer feature to General Availability. This feature is a foundational technology for Canton Network. It enables horizontal scaling of MainNet by adding dedicated synchronizers and horizontal scaling of the Global Synchronizer (gSync). It also enables dApps that need higher privacy for important transactions to use a dedicated synchronizer while retaining the option of interacting with the gSync. dApp development can use multi-synchronizer enabled SDKs and reference implementations.

While multi-synchronizer applications are deployable today, gaps in features and operational documentation currently hinder seamless, mass adoption. This proposal bridges those gaps by maturing the Canton protocol and Ledger API and simplifying the operational model. This effort focuses on five key areas: extending the programming model, expanding use case applicability, optimizing operational costs, dApp and Wallet multi-synchronizer support, and strengthening the security posture.

Given the foundational nature of these enhancements across the Canton core, Ledger API, PQS and the wallet SDKs, this 11-month initiative represents a critical investment in the protocol's maturity. The proposal requests a budget of 24,300,000 Canton Coin (CC), with the capability to commence immediately.

## Motivation

### The Opportunity

Multi-synchronizer capabilities are a cornerstone capability of Canton that enables:

- dApps which have higher privacy needs for important transactions to operate on a dedicated synchronizer while still retaining the option of transacting over the Global Synchronizer.
- MainNet horizontal scaling of synchronizers to share the workload.

### The Problem

The multi-synchronizer feature has existed for quite some time and has been part of the Canton 3.x distribution from the beginning. All main components for multi-synchronizer support including the surface APIs for [multiple synchronizer connection configurations](https://docs.canton.network/reference/admin-api/protobuf/operations/com-digitalasset-canton-admin-participant-v30/synchronizerconnectivityservice/connectsynchronizer#connectsynchronizer) are implemented and the [mechanics are documented](https://docs.canton.network/global-synchronizer/extension-synchronizers/linking-validator-multi-sync). As such it is possible to build multi-synchronizer dApps today. Early adopters are developing today and providing feedback on the APIs and experiences.

This proposal achieves General Availability (GA) for Canton core and Ledger API support for multi-synchronizer dApps. dApp related SDKs are delivered following GA.

## Rationale

This proposal lets multi-synchronizer dApps run on commodity-like infrastructure that can be upgraded and maintained without disrupting existing applications. Applications that stay on the Global Synchronizer need no changes, and applications moving to multi-synchronizer setups upgrade incrementally. It lowers the barrier to multi-synchronizer dApp deployment and reduces operational complexity. Simplification leads to a simpler mental model to reduce cognitive load.

### Why Digital Asset

This is not a cold start but completion of work that has been going on for several years. Digital Asset built the first multi-synchronizer sample application "[Splitwell](https://github.com/hyperledger-labs/splice/tree/main/apps/splitwell)".

Digital Asset is the prime engineering team for Canton core and LAPI where many of the updates are needed. By keeping this in house, all of the relevant components can be enhanced in synchrony for rollout of a complete feature set. The slower alternative of serializing changes would result in a timeline that is unacceptable.

## Specification

### 1. Objective

This proposal addresses feature gaps within the Canton and Ledger API technology stack to accelerate mass adoption and deployment of multi-synchronizer applications.

The intended outcomes include:

- **Extend the Programming Model:** Deliver backwards-compatible updates to reduce developer friction and lower the learning curve for new adopters. Provide new APIs for multi-synchronizer specifics.
- **Expand Use Case Applicability:** Resolve blockers for specialized use cases to increase the diversity of supported applications.
- **Optimize Operational Costs:** Streamline deployment capabilities, simplify the operational model, and bolster documentation to facilitate efficient end-to-end management.
- **dApp and Wallet multi-synchronizer support:** Enhance the dApp SDK, Wallet SDK, Wallet Gateway (Remote/Extension), and Portfolio dApp for multi-synchronizer deployment.
- **Strengthen Security Posture:** Conduct comprehensive internal audit to identify and mitigate vulnerabilities, ensuring robust resilience against malicious actors.

These initiatives will drive significant value for the Canton ecosystem by reducing development barriers and decreasing time-to-market for multi-synchronizer applications.

### 2. Implementation Mechanics

#### Extending the Programming Model

**Support Architectural Guidance:** All development follows the architecture guidelines for multi-synchronizer dApps. This guidance will be captured in the public documentation.

**Extend dApp related SDKs to be multi-synchronizer ready:** Enhance the dApp SDK, Wallet SDK, Wallet Gateway (Remote/Extension), and Portfolio dApp for multi-synchronizer use. Introduce a Synchronizer type to express the synchronizer(s) a validator is connected to and, implicitly, a wallet is allocated to. The change is backward compatible with the existing dApp API. Also, extend the [CIP-0103](https://github.com/canton-foundation/cips/blob/main/cip-0103/cip-0103.md) standard.

**Backward compatible approach:** To make transition smooth, new APIs and changes are exposed in a backward compatible way. Applications will be able to choose whether they want to receive multi-synchronizer events (e.g., in update streams and ACS snapshots).

**Complete Ledger API (LAPI) Functionality:** The Ledger API will be extended to support multi-synchronizer dApp development while maintaining full backwards compatibility for single-synchronizer environments. Core enhancements include:

- **Unassign/Assign Events:** Native support for new multi-synchronizer assignment lifecycle events.
- **Synchronizer Selection:** Flexibility to explicitly specify a synchronizer ID for transaction execution or use the synchronizer router for smart, default selection.
- **Event Query Enhancement:** The LAPI functionality will be extended for unassign/assign event querying.
- **Non-Admin Ledger API Endpoints for party/synchronizer state:** Add a filter for querying locally hosted parties with synchronizer ID. Add an endpoint to query the synchronizers the participant node is currently connected to.

**Reassignment support in PQS:** PQS will support multiple synchronizers per validator. It will add support for Unassigned and Assigned events.

#### Expand Use Case Applicability

**Support of creation package unvetting for reassignments:** The Canton protocol will only require an upgrade-compatible package to be vetted.

**Traffic estimation includes reassignment costs:** When preparing a transaction, the traffic cost of the transaction will include an estimate of the unassign/assign traffic costs.

**Traffic accounting per synchronizer:** Report the actual traffic cost per synchronizer, including the unassign/assign traffic costs for automatic reassignments of contracts.

#### Optimize Operational Costs

There are several threads of activity to lower the operational costs.

**Enhance Canton Functionality:**

- Pruning can make progress with in-flight reassignments
- **Granular DAR Vetting:** Implement per-synchronizer DAR vetting.

**Party Cloning and Mobility:**

- **Close incomplete reassignments:** Ensure incomplete reassignments are closed when the last locally hosted stakeholder is offboarded.

**Operational Repair Documentation:**

- **Document Repair Service and Recovery Procedures:** Develop documentation for the repair service with respect to (un)assignments.
- **Document the procedure for backup and recovery** for multi-synchronizer.

#### Strengthen Security Posture

- **Internal security audit:** Perform an internal security audit and resolve any critical or severe concerns.

### 3. Architectural Alignment

This proposal covers a set of targeted internal refactorings and incremental enhancements. They keep the core architecture intact while fully supporting multi-synchronizer requirements, without requiring any fundamental structural changes.

#### Related Grant Proposals and CIPs

There are several relevant grant proposals which are related to this grant proposal. They are:

- [Canton OSS maintenance #48](https://github.com/canton-foundation/canton-dev-fund/blob/main/proposals/2026-03-DA-canton-oss-maintenance.md)
- [Proposal: Open Sourcing Grant of a Validator Indexer (PQS) #67](https://github.com/canton-foundation/canton-dev-fund/blob/main/proposals/2026-03-DA-OSS-validator-indexer-pqs.md)
- [Security Reviews of Core Canton Network Components #410](https://github.com/canton-foundation/canton-dev-fund/blob/main/proposals/2026-06-DA-Security-Reviews-of-Core-Canton-Network-Components.md)
- [Simplifying dApp programming by reintroducing contract keys](https://github.com/canton-foundation/canton-dev-fund/blob/main/proposals/2026-03%20-DA-ProposalContractKeys.md) already includes multi-synchronizer dApp support because it is efficient to deliver the functionality together.
- [Proposal: Enabling User-Paid Traffic Accounting on Canton Network #527](https://github.com/canton-foundation/canton-dev-fund/blob/main/proposals/2026-07-DA-user-paid-traffic-accounting.md)
- [Canton Network dApp SDK and Tooling](https://github.com/canton-foundation/canton-dev-fund/blob/main/proposals/2026-03-DA-Canton-Network-dapp-sdk-and-tooling.md)
- [Development Fund Proposal for Maintenance of Splice Wallet Kernel Open Source](https://github.com/canton-foundation/canton-dev-fund/blob/main/proposals/2026-03-DA-splice-wallet-kernel-open-source.md)
- [Wallet Gateway Reference Implementation](https://github.com/canton-foundation/canton-dev-fund/blob/main/proposals/2026-03-DA-wallet-gateway-reference-implementation.md)
- [Open Source Reference Wallet - Splice Portfolio](https://github.com/canton-foundation/canton-dev-fund/blob/main/proposals/2026-03-DA-proposal-open-source-reference-wallet.md)
- [CIP-0103: dApp Standard](https://github.com/canton-foundation/cips/blob/main/cip-0103/cip-0103.md)
- [CIP-TBD: Universal Burn and Synchronizer Pricing (draft)](https://lists.sync.global/g/cip-discuss/topic/cip_tbd_universal_burn_and/121668399)

It is anticipated that there will be additional, follow-on grant proposals to conclude the multi-synchronizer initiative post GA:

- Further simplifying and enhancing the Canton core and LAPI.
- Development tooling enhancements.
- Tokenomics adjustments to support the [CIP-TBD: Universal Burn and Synchronizer Pricing (draft)](https://lists.sync.global/g/cip-discuss/topic/cip_tbd_universal_burn_and/121668399)

### 4. Backward Compatibility

API support for synchronizer connectivity is already implemented and documented. The updates use defaults, so existing gSync dApps continue to work unmodified, without API changes, while their parties, validators and compositions stay on the Global Synchronizer. Multi-synchronizer introduces slight semantic changes to the Ledger API (LAPI), so existing gSync dApps need to be upgraded and tested before they are used in multi-synchronizer setups. This upgrade can happen incrementally.

## Milestones and Deliverables

The milestones and deliverables outlined below reflect our current understanding of project requirements, technical roadmap, and scope. Given the complexity of this initiative, we acknowledge that development may uncover new requirements, necessitating adjustments to work items or delivery sequences. We anticipate that iterative refinements will be necessary throughout the project lifecycle to address evolving technical realities and ensure final outcomes align with Canton Network's core strategic objectives. Should technical developments necessitate adjustments to project scope, we will document the rationale to ensure final outcomes remain aligned with project objectives.

**Acceptance Criteria**

The Tech & Ops Committee will evaluate all milestones for acceptance based on the following **standard criteria:**

- **Code Quality:** All code must be merged into the appropriate open-source repository, accompanied by unit and integration test coverage as evidence of delivery.
- **Validation Testing:** Each upgrade must include an accompanying test validating its functionality, with results or summaries available upon request.
- **Documentation:** Up-to-date development and operator guides must be provided for each milestone's enhancement, serving as verification of the feature delivery.
- Deployment to MainNet.

*Note: Where applicable, these standards apply across all milestones to ensure consistency.*

Based on the execution plan, the project is divided into 5 milestones. The first 4 milestones are triggered by the delivery of the enhancement or documentation. The last, adoption milestone has an extended timeframe to allow for the development and deployment of multi-sync dApps. Items in Milestone 1 that are completed items are claimed through Retroactive Compensation.

### Milestone 1: GA Phase I on LocalNet

- **Committed Date:** Dec 2026
- **Focus:** GA for Canton multi-synchronizer development
- **Deliverables:**
  - Unassign/Assign event support
  - LAPI synchronizer selection
  - Granular DAR Vetting
  - Traffic accounting per synchronizer
  - Traffic estimation includes reassignment costs
  - Pruning can make progress with in-flight reassignments
- **Acceptance Criteria:**
  - The standard criteria listed above, except Deployment to MainNet.
- **Value Metrics:**
  - LAPI and core Canton multi-synchronizer enhancements for dApp development.

### Milestone 2: GA Phase II on MainNet

- **Committed Date:** Feb 2027
- **Focus:** GA for multi-synchronizer on MainNet
- **Deliverables:**
  - Internal security audit and all critical or severe items resolved
  - Close incomplete reassignments on party offboarding
  - Support of creation package unvetting for reassignments
  - Reassignment support in PQS
- **Acceptance Criteria:**
  - The standard criteria listed above.
- **Value Metrics:**
  - Enhanced security.
  - A multi-synchronizer dApp can be deployed on MainNet using PQS.

### Milestone 3: dApp and Wallet Adoption

- **Committed Date:** March 2027
- **Focus:** SDK enhancements for multi-synchronizer
- **Deliverables:**
  - Multi-Synchronizer support for dApp API
  - dApp SDK and Wallet SDK
  - Wallet Gateway (Remote/Extension) to serve as a reference for other wallet providers
  - Extension of Portfolio dApp to support multiple synchronizers
  - Extend the documentation to cover multi-sync adoption for wallet providers and dApp API/SDK developers
  - Provide guidance and support to wallet providers, to drive the adoption of multiple synchronizers
- **Acceptance Criteria:**
  - CIP-0103 amendment proposed that the dApp SDK incorporates
  - Test evidence that the Wallet Gateway implements the dApp API change
  - Test evidence to show the dApp SDK provides changed dApp API compatibility
  - Test evidence to show the Wallet SDK provides changed LAPI API compatibility
  - Test evidence to show the Portfolio dApp can be used with multiple synchronizers
  - Test evidence results that show successful multi-synchronizer operation
- **Value Metrics:**
  - SDKs are used for multi-synchronizer development

### Milestone 4: Continuity Release on MainNet

- **Committed Date:** April 2027
- **Focus:** dApp developer architectural guidance
- **Deliverables:**
  - Add operational repair, backup, and recovery documentation
  - New non-Admin Ledger API Endpoints for party/synchronizer state
  - Event query enhancement
  - Add architectural guidance for developing multi-synchronizer dApps.
- **Acceptance Criteria:**
  - The standard criteria listed above.
- **Value Metrics:**
  - Architectural guidance is complete and publicly available.

### Milestone 5: Adoption on MainNet

- **Committed Date:** Nov 2027
- **Focus:** Use of the feature on MainNet
- **Deliverables:**
  - Two multi-synchronizer, featured dApps have been deployed on MainNet.
- **Acceptance Criteria:**
  - Written attestation that two multi-synchronizer dApps have been deployed on MainNet.
  - The Canton Foundation approves them as featured applications.
- **Value Metrics:**
  - 2 featured multi-synchronizer dApps live on MainNet

## Funding

The total funding request is for 24,300,000 Canton Coin (CC). The payment schedule is in the table below.

| Milestone | Amount (CC) | Committed Date |
|---|---|---|
| Milestone 1 | 3,645,000 | Dec 2026 |
| Milestone 2 | 3,645,000 | Feb 2027 |
| Milestone 3 | 3,645,000 | March 2027 |
| Milestone 4 | 3,645,000 | April 2027 |
| Milestone 5 | 9,720,000 | Nov 2027 |
| Total | 24,300,000 | |

If substantial new requirements emerge that increase estimated effort by 10% or more beyond initial projections, we will initiate a renegotiation process. To facilitate this, we will provide a formal request detailing the nature of the requirement, alternatives evaluated, the technical rationale, and the resulting impact on project milestones. This structure ensures transparent scope management while addressing technical complexities.

**Note on Maintenance:** This proposal focuses on feature development. Operational maintenance remains outside the scope of this grant, as it is covered under the [Canton OSS maintenance grant](https://github.com/canton-foundation/canton-dev-fund/blob/main/proposals/2026-03-DA-canton-oss-maintenance.md).

### Milestone Fulfillment and Retroactive Compensation

To maintain development momentum, specific technical deliverables may be finalized prior to formal grant approval. We propose that the Foundation grant retroactive milestone fulfillment where the "Definition of Done" and associated success criteria can be verified against the project plan. Verification will be based on timestamped evidence, including GitHub Pull Requests, technical documentation, protocol upgrades, or adoption metrics referenced in the milestone delivery plan.

### Delayed Completion Penalty

To maintain optimal development velocity and allow for the necessary flexibility in scheduling, this proposal does not include a standard delayed completion penalty. Given the complex inter-dependencies of these technical enhancements, rigid penalties would likely prove counter-productive to project efficiency and overall delivery quality.

However, should the majority of deliverables for any milestone exceed the committed date by more than three months, we commit to a formal project review with the Foundation to assess progress and agree upon appropriate remediation or adjustment measures.

### Volatility Stipulation

The project runs longer than 9 months, so each milestone's value is fixed in USD at award using the 30-day moving average CC/USD price on [CoinGecko](https://www.coingecko.com/en/coins/canton). Every nine months, unpaid milestones are rebased to that USD value at Digital Asset's request without a committee vote. Digital Asset assumes the exchange rate risk between rebases.

## Co-Marketing

Upon the achievement of milestone 3, Digital Asset will collaborate with the Foundation on the following initiatives to drive adoption:

- **Technical Documentation & Guides:** Co-authored technical blog posts focused on the "How-To" of multi-synchronizer operation, aimed at increasing adoption.
- **Developer Engagement:** Participation in "Ask Me Anything" (AMA) sessions and active technical support in Slack and the Canton community forums to facilitate integration for early adopters.
