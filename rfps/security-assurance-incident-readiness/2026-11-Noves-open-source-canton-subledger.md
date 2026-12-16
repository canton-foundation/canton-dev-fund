# Open Source Canton Subledger

*Canton Development Fund proposal*

Noves, a Canton Foundation member · Ben Roy, primary contact · 11 November 2026 · Submitted

**RFP alignment:** RFP 27, Security Monitoring, Auditability and Evidence (primary), and RFP 20, Indexers

**Label:** regulatory-compliance

**Champion:** Noves

Noves requests 9,500,000 CC to release and maintain a full Canton accounting subledger under Apache 2.0. A finance team will be able to reconcile its Canton holdings, close a reporting period, import approved journals into its general ledger, and give its auditor the evidence behind each entry. The request comprises 1,200,000 CC for engineering and public release, up to 6,500,000 CC for verified customer adoption, and 1,800,000 CC for twelve months of maintenance. Adoption accounts for 84.4% of delivery and adoption funding, or 68.4% of the total request.

## Existing use and delivery basis

Noves has operated its Canton data platform in production for over a year. Obsidian uses Noves’s Canton transaction data to close its books, and a third-party accounting platform uses the data in preparing its customers’ books. Noves verifies transaction streams by reconciling low-level activity against opening and closing balances observed on Canton, producing complete and accurate records. The new subledger builds journal generation, approvals and period close on that production data.

## Source data and entity scope

Each organization identifies its own parties and grants revocable, read-only access to its participant. The subledger reads updates and holdings via Ledger API v2. It can also read from a Participant Query Store (PQS) adapter, subject to the feasibility conditions in M4. Supported read paths feed a common event model. Resumable checkpoints and stable source IDs support duplicate-safe replay and trace each journal line to its source. Queries and exports retain party scope, cutoff and mapping version. Entity settings distinguish operator activity from customer activity on the same participant.

Party-scoped indexing and repeatable queries address RFP 20. The approval trail, access controls and selectively disclosed evidence address RFP 27.

The subledger uses authorized participant data and does not depend on publicly exposed involved-party metadata from Mediator messages (RFP 20 requirement).

The release covers Canton Coin transfers, validator, application and Super Validator rewards, sequencer and mediator fees, holding fees, locks, unlocks, merges and splits. It records quantities, party roles, rounds, effective dates and the round’s CC/USD price. It covers CIP-0056 as well as CIP-0112 token holdings and publishes the supported Canton and Splice versions, token interfaces and event types. Missing history or valuation inputs appear in the review queue.

### Journals and reconciliation

Each organization sets its accounting policies and chooses how to classify and recognize activity in its books. Finance users can adapt the reference chart of accounts, assign categories to transactions individually or in groups, and resolve items held in suspense. The subledger applies the organization’s account mappings to generate balanced USD journals. Each entry retains the mapping version, native asset quantity, valuation source and originating update or approved adjustment.

At each reporting cutoff, the subledger compares booked balances with authorized holdings, accounting for Canton Coin holding fees and locked balances. Differences appear by asset and party with the evidence for a proposed adjustment. A reviewer can distinguish an opening balance, a fee and an unexplained discrepancy before authorizing a posting.

## Period close and audit evidence

The finance application shows wallets, ingestion status, journals, exceptions, approvals, balances and reports. Preparers and approvers have separate roles. Once suspense items, drafts and approvals are resolved, closing freezes the journals, reconciliation results and configuration. An append-only history records who approved, closed, exported or adjusted the books.

Each close produces a portable evidence package containing journals, source references, approvals, reconciliation results and export hashes. A recipient can verify the package locally against a separately retained digest.

Organizations choose whether to post individual approved journals or a closed-period digest on Canton. Posting uses separate write credentials and retains contract IDs and receipts. A Daml contract links later adjustments to the original close. The operator controls disclosure and may invite an auditor to co-sign. An authorized recipient can also verify an attested package against its Canton commitment.

### General ledger exports

Users can export period summaries, including profit-and-loss (P&L) statements, income-and-fee summaries and holdings statements, and mapped journals for QuickBooks Desktop (IIF), QuickBooks Online journal import, Xero and generic CSV. Teams that do not run a close with separate preparer and approver roles can generate period statements and exports directly; when a period is closed, the period, mapping version and file digest link each export to its close.

## Engineering deliverables

### M1  Source data and accounting

Deliver the direct Ledger API ingester, event schema, reference chart of accounts, mapping logic and reconciliation code for hosted use. Provide the source and documentation to the committee and its designated reviewers for private inspection. Demonstrate a full reporting period on authorized MainNet data. The committee can trace a sample journal to source, replay the period using the same account mappings, and inspect booked versus observed balances. Report balances by asset, reconciliation tolerances and any outstanding exceptions.

### M2  Controlled close and individual journal posting

Deliver the finance application, role controls, audit history, journal-attestation contracts and posting component for hosted use. Provide the source and documentation to the committee and its designated reviewers for private inspection. Demonstrate separate approvals and show how resolving an outstanding item allows a reference period to close. Noves will post an approved journal on MainNet from an authorized reference deployment and supply its contract ID, source reference and receipt for inspection.

Noves will publish a worked Canton accounting example with representative transactions, the applicable account mappings and expected journal entries. The M2 demonstration will run that example through the finance application so reviewers can compare the generated journals with the expected entries, verify that an unresolved item blocks close, and observe approval and close after resolution.

### M4  Full public release

Publish the complete Apache 2.0 workflow with period and adjustment contracts, verifier and mapped GL exporters. Release versioned container images, Docker Compose and Kubernetes deployment files, schema migrations, sample configuration, CI and operator runbooks. The release includes the M1 and M2 components and the grant-funded subledger components used for qualifying adoption before the public release. PQS support is conditional on the data coverage and performance requirements of the Noves subledger being met. Operators and service providers can deploy and maintain the released software independently, including the qualifying accounting and close workflows, without proprietary Noves components.

Provide example files for each export format. An outside reviewer verifies a closed-period package against a MainNet attestation from the reference deployment. Publish an independent security review of the funded Daml contracts and hashing implementation. Resolve critical and high-severity findings within that review scope before submitting M4.

### Ecosystem adoption and outreach

Noves will coordinate with the Canton Foundation on the following activities to help finance teams, operators, and accounting platforms evaluate and adopt the open-source Canton Subledger.

**Release and adoption updates**  
Coordinate the announcement of the public release (M4) and share verified adoption updates as later milestones are accepted. Prepare the materials for distribution through Noves and relevant Foundation channels, as agreed.

**Technical article**  
Publish a worked example of closing a reporting period on Canton, showing how a finance team reconciles balances and prepares journals for its general ledger. Offer the article to the Foundation for co-publication.

**Ecosystem walkthrough**  
Host a practical session for Canton finance teams, node operators, and application teams to walk through deployment and a sample month-end close. Invite the Foundation to help convene the session.

**Early adopter case study**  
With consent, document how an organization used the open-source Subledger in a production close and share the case study through Noves and Foundation channels.

## Milestone schedule and payment

Dates run from grant approval. The committed deadline for each of M1 through M8 is two calendar months after its estimated delivery date. Under the proposed terms, Noves delivers a milestone when it has met the stated criteria and submits the completion evidence for committee review. The submission date determines timeliness. Committee review and acceptance may occur after the committed deadline. Payment follows committee acceptance. Milestones may be submitted and paid before their estimated delivery dates once all acceptance criteria are satisfied. Any change to a committed deadline requires an approved amendment before that deadline.

| Milestone | Estimated delivery | Payment on acceptance |
| --- | --- | --- |
| M1 · Source data, journals and reconciliation | Month 3 | 400,000 CC |
| M2 · Finance application and journal attestations | Month 5 | 400,000 CC |
| M3 · First production adoption: 4 organizations | Month 8 | 1,300,000 CC |
| M4 · Public release and independent verification | Month 12 | 400,000 CC |
| M5 · Expanded adoption and repeat use: 10 organizations | Month 16 | 1,300,000 CC |
| M6 · Continued adoption: 16 organizations | Month 20 | 1,300,000 CC |
| M7 · Continued adoption: 24 organizations | Month 25 | 1,300,000 CC |
| M8 · Continued adoption: 32 organizations | Month 30 | 1,300,000 CC |

### Qualifying customer use

Qualifying use occurs when an independent end customer, or a provider acting on its behalf, uses one or more of the subledger components designated for Apache 2.0 release under this proposal on its authorized Canton MainNet activity to generate a P&L or income-and-fee summary, reconcile holdings, produce general ledger journals or exports, or close a reporting period.

Qualifying use may occur through self-hosted deployments or managed services, including deployments that incorporate extensions, additional functionality or alternative user interfaces, provided that the designated open-source components perform the accounting function being counted as qualifying use.

Qualifying adoption and associated milestone payments do not require prior completion or acceptance of the public release milestone (M4). The designated grant-funded components used to qualify before M4 must be included in the subsequent Apache 2.0 release.

Organization targets are cumulative: each milestone’s total includes organizations counted at earlier milestones. Each independent end customer counts once regardless of deployment model. Multiple users or parties belonging to one organization do not count as separate customers, even if hosted across different participants, and Noves or affiliated entities do not count as customers.

Each attestation identifies the qualifying activity, its date or reporting period, and a consistent organization identifier, which may be anonymized. Milestone evidence must establish that counted organizations are distinct and unaffiliated with Noves.

Qualifying use for an independent organization is verified by any one of the following attestations (counted at most once per business entity):

- **Customer, accountant or auditor attestation:** confirmation from an independent customer organization, or its accounting or audit firm, that it completed qualifying use of the subledger.
- **Operator or platform attestation:** confirmation from an independent Node as a Service operator, infrastructure provider or integrated platform identifying the distinct, unaffiliated organizations that completed qualifying use through a deployment of the open-source components.
- **System-generated or onchain attestation:** an automated usage record, signed in-app attestation or onchain attestation generated by the open-source subledger software confirming qualifying use for an independent organization’s Canton MainNet party.

Milestone submissions may identify organizations as Organization A, Organization B and so on, without disclosing customer identities or confidential financial data. Inspection or independent verification of confidential customer information is subject to customer consent.

### M3  First production adoption

Four independent organizations have each completed qualifying use. At least one imports the resulting journals into its production general ledger. Noves will provide qualifying-use evidence for each organization and confirmation of the GL import.

### M5  Expanded adoption and repeat use

Ten independent organizations have each completed qualifying use. At least four of the ten have completed qualifying use across three consecutive monthly periods each. An accounting or audit firm has accepted one client’s evidence package in support of its close. Noves will publish an adoption report covering organizations, repeat monthly use and report or export usage. Confidential customer verification is subject to customer consent as above. The committee may approve proportionate payment for partial achievement of M3 and M5 through M8.

### M6 through M8  Continued adoption

M6 requires 16 independent organizations with qualifying use, including at least six that have completed qualifying use for at least three distinct monthly reporting periods each.

M7 requires 24 independent organizations with qualifying use, including at least ten that have completed qualifying use for at least three distinct monthly reporting periods each.

M8 requires 32 independent organizations with qualifying use, including at least twelve that have completed qualifying use for at least three distinct monthly reporting periods each.

For each milestone, Noves will provide qualifying-use evidence and an updated adoption report distinguishing self-hosted deployments, hosted customers and customers reached through integrations. The report will identify newly counted organizations and repeat monthly use. For each organization counted toward the three-period requirement, the evidence must identify the qualifying activity and the three monthly reporting periods covered. Confidential customer verification is subject to customer consent as above.

### Maintenance and funding terms

The maintenance term runs for twelve months from M4 acceptance. Each quarter, Noves will maintain compatibility with supported Canton and Splice releases, triage issues and security advisories, and publish fixes, current deployment images and documentation. A quarterly report will identify releases tested, issues resolved and outstanding compatibility items. Four payments of 450,000 CC are earned on committee acceptance of the quarterly maintenance work. Adoption deadlines do not extend this maintenance term. Later adoption payments still require qualifying use if the maintenance term has ended.

M1 through M8 total up to 7,700,000 CC. The five adoption milestones, M3 and M5 through M8, account for up to 6,500,000 CC, or 84.4% of that budget and 68.4% of the total request including maintenance. Annual maintenance is budgeted separately. The grant is denominated in fixed CC, with the maintenance portion subject to a volatility review at month 9 from grant approval. Any adjustment to outstanding maintenance payments requires committee approval.

**Program references:** [Canton roadmap and RFPs 20 and 27](https://github.com/canton-foundation/canton-dev-fund/blob/main/2026-2028-strategic-roadmap.md) · [Development Fund governance](https://github.com/canton-foundation/cips/blob/main/cip-0100/cip-0100.md)
