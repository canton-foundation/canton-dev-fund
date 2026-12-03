# Canton Vault Risk and Transparency Data

## Development Fund Proposal

**Organization:** Individual, representing ASPERN  
**Author / Primary Contact:** Jaromír Tesař — hello@aspern.org  
**Status:** Submitted for community review  
**Created:** 2026-12-03  
**Proposal Type:** RFP-aligned  
**RFP / Roadmap Area:** RFP 11 — Public Verifiability; related to RFP 13 — Payments and DeFi  
**Champion:** Needs Champion  
**Total Funding Request:** 200,000 CC — provisional, based on the illustrative conversion below  
**Project Duration:** Three months of work; calendar dates may be adjusted with the committee if external inputs are delayed  
**Label:** canton-apis; DeFi Protocols & Liquidity SIG review requested

## Abstract

Vault users and data providers need comparable information about risks, liquidity, control and performance. On Canton, an application can protect private positions while disclosing selected information. The challenge is to define which information can be shared, establish its source and make it usable by multiple independent consumers.

This proposal will deliver an open Canton vault risk data profile and a small reference integration. It will cover the inputs needed to assess control, liquidity, collateral, borrower position health, oracles, concentration, evidence and track record, while preserving privacy boundaries. An authorized pilot will test the profile against a Canton vault or lending product.

ASPERN intends to use the resulting data to assess Canton vaults. Its existing platform and rating engine remain proprietary. The Canton-specific profile, reference adapter, example consumer and tests funded under this proposal will be independently usable without ASPERN.

## Specification

### 1. Objective

Give Canton vault operators and data consumers a practical, privacy-aware way to exchange the evidence needed for vault risk assessment. The intended result is a common data profile, working open-source tooling and a pilot with one participating application.

The pilot is intended to support a real ASPERN vault assessment when sufficient evidence is available. The project will document missing fields and their effect on the assessment rather than present missing evidence as a favorable result.

### 2. Implementation mechanics

#### 2.1 Data access and scope

The reference adapter will accept public data or data an operator or authorized party chooses to provide: an API, a permitted export, or a read-only interface made available under the relevant party's access controls. We will not assume that a participant node or public explorer can see all Canton activity.

An operator may share information publicly or restrict it to an authorized consumer. Publication of an aggregate requires the data owner's approval and an assessment of whether small populations, repeated releases or changes over time could reveal an individual position. Restricted inputs will not be published in open fixtures, logs or reports. Where disclosure is not permitted, the value will remain unavailable.

The project will first test an operator-provided interface, avoiding a mandatory dependency on running a new validator. If an operator can provide authorized ledger access, a node-local integration can be investigated. Such access is not assumed to be available.

#### 2.2 Vault risk data profile

The profile will use stable product identifiers, observation time, denomination, source, permission or publication status, methodology, evidence status and a field-level reason when information is missing. Where applicable it will include:

1. **Control and governance:** operator, custodian, registrar, relevant privileged roles and their powers; signing thresholds, timelocks, upgrades, pauses and withdrawal restrictions, when disclosed.
2. **Exit liquidity:** total vault assets and units, available immediate liquidity, redemption queue and settlement terms, limits and timestamps. If supported, results of a safe read-only withdrawal simulation. A declared figure and a tested figure must be distinguishable.
3. **Collateral quality:** allocation by market or asset, collateral type, exposure, valuation, liquidity and issuer or counterparty risk information where shared. A breakdown must state the share of the book covered.
4. **Borrower position health:** aggregate collateralization or health-factor distributions, debt near liquidation, liquidations and bad debt, where applicable and authorized. This is not a claim about borrowers' off-chain creditworthiness.
5. **Oracle risk:** oracle or pricing source, reported price, update time, availability, pricing method and comparison to a reference when independently accessible. Agreement with a market price alone is not proof of feed integrity.
6. **Concentration and crowding:** largest depositor share or privacy-preserving buckets, concentration by asset, market or counterparty, and exposure shared with other vaults when an authorized source provides enough coverage. Operator-reported percentages must state their denominator and coverage.
7. **Transparency and evidence:** which expected fields are available, source type, freshness, method, visibility and proportion of applicable inputs covered. Missing is distinct from zero or not applicable.
8. **Track record:** inception or deployment date, share price or NAV observations, distributions, drawdown, operating continuity and the age, frequency and gaps of the series. Contract age is not a substitute for performance history.

Where available, the profile will also include advertised and realized performance inputs, fees, incident references and material changes. The six risk views in ASPERN — market, liquidity, depositor concentration, operating, controller and evidence — use some of these inputs but should not be confused with the eight rating components. Evidence is a coverage measure rather than a financial risk.

The profile is a request for the data needed to perform an assessment; it cannot force an operator to disclose every field. The minimum evidence needed for an ASPERN letter will be determined by the applicable version of the rating methodology, not by an invented Canton-specific shortcut. If critical inputs are missing, the result must be marked not rated or otherwise limited under that methodology. A pilot may legitimately show that only a partial assessment is possible.

#### 2.3 Reference tooling and ASPERN integration

The grant-funded deliverables will be a versioned schema and data dictionary, a minimal read-only adapter for one partner-provided data source, a synthetic fixture and a small independent example consumer that checks schema, source, time and missing fields. They will be maintained as separate, independently usable components with no dependency on ASPERN credentials or private source code.

ASPERN plans to consume the resulting inputs through its existing private platform. The ASPERN-specific connector and changes to its existing rating engine, website, API and infrastructure are outside the funded open-source deliverables; any such work and costs would need to be covered separately by ASPERN. The project will document the mapping from profile fields to the eight components so that evidence gaps can be identified, without releasing ASPERN's private code or confidential information.

For the pilot, the applicant will seek an operator's authorization to compare at least three mutually available metrics with the operator's agreed reference for a specified time and unit. Agreement to access and to publication will be documented separately. A partner and independent consumer have not yet been secured.

#### 2.4 Trust and limitations

Data will be labeled according to its provenance: operator-reported, independently recomputed from accessible data, or independently proven only when the corresponding evidence exists. A publisher signature identifies a declaration; a hash or on-ledger commitment can support integrity and timestamp claims, but neither establishes that private source data is accurate or complete. No zero-knowledge proof, trusted-execution attestation or external audit is promised under this proposal.

Agent activity is not a production deliverable in this phase. A short feasibility note will identify possible sources, settlement evidence, consent and the separate problem of establishing whether an AI agent initiated an action.

### 3. Architectural alignment

The proposal responds to RFP 11 through standardized disclosure and evidence for aggregated financial information, and to RFP 13 through reusable DeFi integration tooling.

The [Canton Asset Data Feed proposal](https://github.com/canton-foundation/canton-dev-fund/pull/890) specifies a general feed and asset profiles. We will review its available specification and tooling and pursue a vault profile or compatible extension where appropriate. The [Mystic Canton vault implementation](https://github.com/mystic-finance/canton-vault-standard-v1) provides interfaces and reference implementations for deposits, shares and redemptions. We will use the interfaces available during the project and document any gaps relevant to risk data.

The Mystic repository states that deposit and redemption work end to end and that interfaces will change. Its public release schedule and final interface availability have not been established. The first adapter can work with an authorized operator-provided interface or export; it does not depend on either external project reaching a particular release. Compatibility with a final standard will be pursued when the necessary version is available and within the agreed scope.

### 4. Backward compatibility

The profile and adapter add a read-only integration. They do not require changes to existing vault contracts or Canton protocol behavior. An operator may choose to implement additional disclosure or an endpoint, but this proposal does not claim that existing contracts can be altered without that operator's agreement.

## Milestones and deliverables

The target is three person-months, performed by Jaromír Tesař. Calendar timing starts when the grant is authorized and necessary access is available. Dependencies include operator cooperation, access permissions and the availability of upstream specifications or software.

If external inputs are delayed, the applicant will record the blocker, continue work that does not depend on it, notify the champion or committee and propose a revised timetable or scope. Any extension, revised milestones or payment changes require agreement with the committee; no automatic extension or additional funding is assumed.

### Milestone 1 — Profile and pilot design

**Target:** End of month 1  
**Payment:** 66,667 CC upon acceptance  
**Focus:** Agree the data requirements and a privacy-aware integration path.

- Publish a draft profile and a mapping to the eight assessment components, identifying mandatory, optional, not applicable and unavailable fields with sources and permission status.
- Compare relevant CADF and Mystic interfaces and one existing Canton data source; document reuse and gaps.
- Publish synthetic example data and a privacy threat analysis, including small-cohort and time-series leakage.
- Seek feedback from at least one vault or lending operator and one independent data consumer; publish their feedback with permission or provide reviewer-verifiable confirmation.
- Record whether an authorized real-data source has been secured and specify the remaining dependencies.

**Acceptance:** Reviewers can use the profile and example to identify what a consumer can and cannot assess. Written feedback and the pilot access decision are available. If an operator is not secured, the applicant will request committee guidance on revised timing or scope before claiming completion of partner-dependent criteria.

### Milestone 2 — Open reference integration

**Target:** End of month 2  
**Payment:** 66,667 CC upon acceptance  
**Focus:** Let another developer publish and consume the profile without ASPERN.

- Release the profile, schema, synthetic fixture, reference adapter and example consumer under Apache-2.0 in a separate public repository.
- Provide setup instructions and tests for missing, stale, malformed and corrected values, units and restricted data handling.
- Demonstrate a documented share-price return calculation on synthetic data, with gaps and fees stated; distinguish product return from a particular depositor's result.
- Record how available CADF and Mystic interfaces were used, and which interfaces remain external dependencies.

**Acceptance:** An independent reviewer can follow the documentation, process the synthetic fixture and inspect the resulting data and missing-field indications without accessing ASPERN. Functional tests are supporting evidence; the independent use and feedback demonstrate the ecosystem value.

### Milestone 3 — Authorized pilot and handover

**Target:** End of month 3, subject to access and committee-approved schedule adjustments  
**Payment:** 66,666 CC upon acceptance  
**Focus:** Demonstrate the data profile with a Canton application.

- With explicit authorization, process one named Canton vault or lending product using approved aggregate data. Identify the source, network, timestamp and permitted audience.
- Compare at least three available metrics against the operator's agreed reference, documenting units, timing, differences and limitations.
- Produce an eight-component evidence coverage matrix and state whether the available data supports a full ASPERN rating, a partial assessment or no rating under the applicable methodology. A letter is published only when the methodology and permissions allow it.
- Obtain written confirmation from one independent consumer that it ran the example or integrated the profile, subject to that consumer's agreement.
- Publish a final report with the non-sensitive results, outstanding data gaps, privacy decisions and maintenance information.

**Acceptance:** The operator and reviewers can reproduce the comparison without exposing private position data, and an independent consumer can use the published tooling. If partner access or consumer participation is unavailable, the pilot is not automatically complete; the applicant and committee must agree any revised scope or schedule. Synthetic data is not a substitute for the live pilot.

## Funding

**Total funding request:** 200,000 CC, provisional. The working budget is USD 15,000 total, or USD 5,000 per month for three months, including the applicant's work and project-related costs. It is not USD 5,000 of labor plus expenses. The preliminary conversion uses USD 0.075 per CC: USD 15,000 / 0.075 = 200,000 CC.

| Milestone | CC | Illustrative USD at $0.075/CC |
| --- | ---: | ---: |
| M1 — Profile and pilot design | 66,667 | 5,000.025 |
| M2 — Open reference integration | 66,667 | 5,000.025 |
| M3 — Authorized pilot and handover | 66,666 | 4,999.95 |
| **Total** | **200,000** | **15,000** |

The CC amount is a fixed-token planning estimate, not a guarantee of USD value. Before submitting, agree the reference price, date and conversion method with the committee. The three-month all-in amount must cover necessary tooling, hosting and other costs. No independent audit or paid third-party data license is included as a separate funded line. The final breakdown of labor and costs is to be confirmed by the applicant.

If committee-requested scope changes extend the project beyond six months, the current proposal template calls for renegotiating remaining milestones to account for significant USD/CC price volatility. Any other delay or price adjustment is subject to the grant terms and committee agreement.

## Open-source deliverables and existing ASPERN software

The grant-funded Canton data schema, data dictionary, reference adapter, synthetic fixtures, example consumer and accompanying tests and documentation will be published under Apache-2.0. No personal data, partner-restricted inputs, API keys or production credentials will be published.

ASPERN's pre-existing codebase, data platform, rating implementation, algorithms, website, commercial APIs, product integrations and non-public data remain proprietary and are outside the grant-funded open-source deliverables. Public explanations of the existing rating methodology remain available on ASPERN's website. ASPERN-specific product integration is outside the proposed grant scope and would need separate funding. An operator's information remains subject to that operator's permission and license.

The proposal document itself is submitted to the Canton repository under that repository's CC0 terms; software artifacts have their own specified license. The applicant will confirm the exact IP boundaries, any funded integration work, maintenance obligations and final terms with the Foundation before accepting a grant.

## Maintenance and ecosystem use

The open components can be run and modified independently. The final maintenance period, support contact and response scope will be agreed before submission; no ongoing hosted API or indefinite support is promised in this draft. ASPERN intends to use the profile for its own Canton integration. External adoption and partner participation are targets, not secured commitments.

## Co-marketing

Subject to the partner's permission, coordinate a technical write-up or demonstration with the Foundation. No partner identity or restricted input will be disclosed without approval.

## Motivation and rationale

The outcome would reduce the integration work required for vault operators, wallets and analytics teams to exchange risk data. A consistent description of provenance, uncertainty and coverage can help consumers compare vaults while respecting the operator's disclosure choices. We will extend applicable work where practical and keep the first implementation small enough for a solo developer.

The proposal focuses on obtaining the evidence needed to assess a vault, not on guaranteeing a particular risk grade. A rating is a model output and not a credit rating or a probability of loss. The real-world coverage ultimately depends on what participating applications can share and what can be verified.

## Items for applicant review before submission

- Confirm the three-month workload and what portion of the all-in USD 15,000 covers project expenses.
- Confirm maintenance duration and support scope.
- Identify a pilot operator and an independent consumer; document consent and available data.
- Confirm the CC conversion reference, exact terms, and the final funding request.
- Check the current CADF and Mystic development status, then review the technical plan and open-source boundary with the Foundation or champion.
- Finalize pilot milestones and any schedule adjustments with the committee.