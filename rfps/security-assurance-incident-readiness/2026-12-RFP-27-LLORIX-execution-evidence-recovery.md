# Development Fund Proposal: Canton Execution Evidence & Recovery Toolkit

**Organization:** Individual (operating under LLORIX)  
**Author / Primary Contact:** Jingchen Zhao — [@llorix218](https://github.com/llorix218)  
**Status:** Submitted  
**Created:** 2026-12-05  
**Proposal Type:** RFP-aligned  
**RFP / Roadmap Area:** RFP 27 — Security Monitoring, Auditability and Evidence  
**Relevant SIG:** Security  
**Champion:** Needs Champion  
**Total Funding Request:** 380,000 CC  
**Project Duration:** 12 weeks of development from the agreed grant start, followed by an adoption window of three calendar months from M3 acceptance; bounded maintenance for six months from M3 acceptance  
**Label:** canton-apis

## Abstract

Consider a financial institution running a settlement application on Canton. The application submits a transaction but crashes before saving the result.

When the application comes back online, an engineer needs to establish whether the original operation has already taken effect. Submitting it again without knowing the outcome could introduce additional risk. Leaving an incomplete operation unattended could also disrupt the business.

Canton already provides command deduplication, completion records and ledger queries. I propose building an open-source toolkit that helps application developers use these capabilities together to investigate operations with uncertain outcomes.

The toolkit records the intended business operation before submission. After an interruption, it collects relevant ledger records and produces a report explaining what the available evidence establishes and what remains unresolved.

I have tested the basic approach in a Canton 3.7.5 Sandbox environment. This grant would fund the development of that experiment into software other Canton application teams can use independently.

## Motivation and Business Value

One of the problems I have been working on through LLORIX is how a software system should proceed when it cannot determine the result of an action it has already initiated.

This matters in financial applications because a failed client request does not necessarily mean that the underlying transaction failed. The ledger may have recorded the intended effect even though the application has no saved result.

An engineer investigating such an incident may need to examine the original business request, application logs, command completion records and accessible ledger data. These records can sit in different systems, and the application team needs a way to relate them to the operation under investigation.

I would like to turn the reusable parts of that process into an open-source tool for Canton developers.

The initial users I have in mind are backend engineers and operations teams working on payments, settlement and similar transaction-based applications.

There are two benefits I want to test. First, whether the toolkit reduces the amount of recovery and evidence-correlation logic that each team needs to implement. Second, whether it makes an individual incident easier to investigate and hand over to another engineer or auditor.

I do not yet have customer measurements to support a specific cost-saving figure. During the adoption phase, I intend to compare each participating team's existing investigation process with a comparable investigation using the toolkit.

The value to Canton would be a shared implementation that application teams can reuse instead of developing similar recovery tooling independently.

## Specification

### 1. Objective

The toolkit starts recording information before the application submits a command.

For example, a settlement application records the business operation's identifier, parameters and expected ledger effect. It then submits the corresponding Canton command.

If the client subsequently fails, the recovery tool uses the saved operation record and the application's existing ledger access to investigate what happened.

An illustrative recovery report might look like this:

    Operation:              Settlement-001
    Client result:          Not persisted
    Ledger observation:     Matching record found
    Matching effects:       1
    Recovery submissions:   0
    Outcome:                Expected effect observed

This report tells the engineer that the available ledger records support the expected effect of the original operation, without the recovery process having submitted another business command.

Other possible results include rejection of a particular submission attempt, conflicting records or insufficient evidence to establish the outcome.

A rejected attempt does not necessarily mean that every attempt associated with the same operation failed.

The toolkit does not automatically resubmit transactions or authorize new actions. Those decisions remain with the application and its existing authorization controls.

The first release will cover one synthetic Daml workflow and one supported Canton 3.x LocalNet configuration. The exact version will be pinned in M1.

### 2. Implementation Mechanics

#### Operation recording

Before submission, the reference application will persist an operation ID, a versioned record of the business intent and a predicate describing the expected ledger effect.

Individual submission attempts will be associated with the supported Canton identifiers, participant, authorized party scope and applicable deduplication parameters.

During M1, I will establish the exact Ledger API services, client library and supported fields through documentation and actual LocalNet observations. Unsupported capabilities will be documented explicitly.

#### Evidence collection

The toolkit will collect relevant completion records, status information and ledger updates through existing authorized clients.

It will save checkpoints so that interrupted collection can resume. The report will identify gaps in the available evidence, including inaccessible history and pruning boundaries where these can be determined.

An unavailable record will not be treated as proof that the corresponding operation did not occur.

#### Outcome recovery

The recovery component examines the original operation and its submission attempts, looking for evidence that satisfies the expected-effect predicate.

Recovery itself is read-only. A separate test harness will perform the synthetic business submissions required by the reference cases.

Any deduplication conclusion must remain within the documented identity, participant and time or offset boundaries of the supported Canton version.

Changes to the expected effect, authorization, workflow version or evidence coverage may make an earlier conclusion unsuitable for a current decision. The historical evidence remains available with those limitations recorded.

#### Evidence reports

The project will deliver a versioned JSON evidence schema and a standalone CLI for collection, verification and reporting.

The evidence format will bind the original inputs, operation and attempt identifiers, source and version information, expected effect, coverage and observations.

Reports will distinguish file integrity, consistency between records, supported operation outcomes, current applicability and source assurance.

An offline verifier can reproduce the disclosed evaluation rules. Establishing live ledger facts requires independent authorized observation or an explicitly identified trust anchor, rather than relying on hashes or signatures alone.

#### Privacy and access

The toolkit will operate within the application's existing participant and party visibility.

The risks addressed are unsafe resubmission, changed business intent, stale authorization assumptions and incomplete or contradictory evidence.

The implementation will use existing authentication mechanisms and least-privilege access. Private keys, access tokens, passwords and connection secrets will not be exported.

Source records will remain separate from minimized reviewer packages. Exports will contain synthetic or explicitly approved fields, with documented retention and deletion practices.

Hashing sensitive information will not automatically be treated as anonymization. Where redaction prevents verification, the report will explain the limitation.

The toolkit will not require a central telemetry service or mandatory upload of application data.

#### Reference cases

The initial test suite will cover six case families:

- Normal command completion.
- Client interruption after a ledger effect.
- Duplicate submissions and changed business intent.
- Authorization changes before a subsequent action.
- Restart and observation recovery.
- Missing or conflicting evidence.

The tests will use deterministic coordination and record submission attempts separately from observed business effects.

Negative tests will cover missing evidence, incorrect operation and attempt associations, changed effects, stale context, corrupted digests and insufficient visibility.

Actual LocalNet observations will be distinguished from synthetic fixtures. Recomputing the digest of altered evidence must not cause a semantically incorrect result to pass verification.

### 3. Architectural Alignment

[RFP 27](https://github.com/canton-foundation/canton-dev-fund/blob/main/2026-2028-strategic-roadmap.md#security-assurance--incident-readiness) calls for reusable tools for security monitoring, audit trails and compliance evidence that preserve Canton's privacy model. It also asks proposals to identify the relevant threats, whether the scope is at the entity or network level, the required data sources, and how privacy, access controls and selective disclosure will be handled.

This project addresses those requirements at the application level, focusing on the evidence needed to investigate interrupted business operations. It uses only the records that the application is authorized to access.

Command execution, ledger observation and deduplication remain the responsibility of Canton's existing infrastructure.

I have reviewed several related Development Fund proposals. The closest areas of potential overlap are:

- [canton-testkit #888](https://github.com/canton-foundation/canton-dev-fund/pull/888) proposes an end-to-end testing library for Canton dApps, including transaction submission and ledger-state checks. I intend to evaluate whether its test infrastructure could support the reference cases rather than implementing duplicate test scaffolding.
- [Canton Disclose #945](https://github.com/canton-foundation/canton-dev-fund/pull/945) focuses on authorized disclosure of transaction evidence and offline verification by recipients outside the ledger. My proposal focuses on an application's investigation of its own interrupted operation and does not reproduce mediator-signature disclosure proofs.
- [OS Ledger #866](https://github.com/canton-foundation/canton-dev-fund/pull/866) and [Noves Subledger #970](https://github.com/canton-foundation/canton-dev-fund/pull/970) address financial records, reconciliation, period close and audit evidence. The proposed LLORIX toolkit does not build accounting or period-close functionality.

Other related proposals include:

- [CantonGrid Invariants #1118](https://github.com/canton-foundation/canton-dev-fund/pull/1118)
- [Koschei Sentinel #786](https://github.com/canton-foundation/canton-dev-fund/pull/786)
- [Refused Actions #860](https://github.com/canton-foundation/canton-dev-fund/pull/860)
- [LedgerShield #788](https://github.com/canton-foundation/canton-dev-fund/pull/788)
- [AnChain.AI #966](https://github.com/canton-foundation/canton-dev-fund/pull/966)
- [Sigli DAWE #400](https://github.com/canton-foundation/canton-dev-fund/pull/400)

These are related proposals, not necessarily approved or delivered projects. I have not yet integrated with them.

M1 includes a component reuse and overlap review with the Champion, once one has been confirmed. Where existing software provides a required capability, I will reuse it where suitable and reduce the corresponding funded scope.

The project is not a replacement ledger client, general monitoring platform, accounting system or general-purpose security testing framework. No CIP or protocol change is proposed.

### 4. Backward Compatibility

The toolkit is intended to be an optional application-level component using existing Canton interfaces.

A separate synthetic Daml workflow will be provided for testing.

No changes to participant behavior are expected. M1 will verify this assumption against the selected Canton version and document unsupported interfaces and configurations.

## Current Technical Progress

Following the original submission of this proposal, I completed an initial native feasibility experiment on December 6, 2026, using Canton 3.7.5 Sandbox and a synthetic Daml workflow.

I initially attempted to establish a full Splice LocalNet environment but was unable to complete the setup. I reduced the scope to a single-participant Sandbox to test the recovery mechanism separately from the larger deployment.

In one experiment, the submission client received the Canton command response. Before it could persist that result, the test harness terminated the process.

A separate observation process on the same host had already identified the corresponding ledger effect. A newly started recovery process then found the same contract through read-only ledger queries without repeating the business submission.

In a separate deduplication test, an immediate repeated submission under the tested identity and participant conditions returned HTTP 409 with `DUPLICATE_COMMAND`.

The experiment recorded four business submission attempts and three synthetic ledger effects. The recovery process reported zero additional business submissions.

These were actual native Sandbox observations involving synthetic contracts, not real financial transactions. The incomplete-evidence and association-tampering cases used derived controls over recorded observations rather than additional native transactions.

The experiment establishes preliminary feasibility for the proposed recovery method. It does not establish full LocalNet integration, recovery from a ledger crash, network-response-loss recovery or general business-level exactly-once execution.

I have published a technical report and a minimized evidence package containing selected native records, the synthetic Daml model and a standalone offline verifier.

The final package passed 417 offline checks, and the five negative controls recorded in its validation results were rejected as expected.

The verifier checks the integrity, consistency and bounded semantics of the disclosed records. It does not independently authenticate live ledger facts or constitute a third-party security audit.

The report and downloadable evidence package are available here:

[Technical Feasibility Report and Reviewer Evidence — PR #1345](https://github.com/canton-foundation/canton-dev-fund/pull/1345#issuecomment-7455610330)

Related prior LLORIX work is available at:

- [Execution Assurance](https://www.llorix.com/execution-assurance)
- [Execution Lab](https://www.llorix.com/lab)
- [Verification](https://www.llorix.com/verification)

These are references to prior technical work. I am not claiming an existing production Canton integration, paying customers, confirmed external adopters or completion of any proposed grant milestone.

## Milestones and Deliverables

Development will begin on an agreed date after written grant approval and confirmation of the deliverables and payment terms.

| Milestone | Target | Deliverables | Funding |
|---|---|---|---:|
| M1 — LocalNet feasibility and evidence specification | Week 3 | Reproducible native operation, evidence schema, source and permission matrix, privacy model and component reuse review. | 76,000 CC |
| M2 — Recovery workflow | Week 8 | Evidence collector, resumable checkpoints, recovery evaluator, six reference case families, negative tests and reusable investigation reports. | 152,000 CC |
| M3 — Open-source release | Week 12 | Standalone source code and CLI, pinned dependencies, reproducible tests, minimized evidence exports and an existing-client integration example. | 76,000 CC |
| M4.1 — First external adoption | Within three calendar months of M3 acceptance | Actual use by one independent Canton application or tooling team, with reproducible evidence and feedback. | 38,000 CC |
| M4.2 — Second external adoption | Within three calendar months of M3 acceptance | Actual use by a second independent Canton application or tooling team from a different organization, with reproducible evidence and feedback. | 38,000 CC |
| **Total** | | | **380,000 CC** |

The M1–M3 targets are measured from the agreed grant start date. The two M4 adoption tranches share a single three-calendar-month window starting on M3 acceptance. Calendar deadlines will be agreed in the grant terms, with the M4 deadline determined by the actual M3 acceptance date. Each adoption tranche may be submitted for acceptance as soon as its own criteria are met, without waiting for the other tranche or the end of the adoption window.

## Acceptance Criteria

### M1 — LocalNet feasibility and evidence specification

A reviewer must be able to reproduce an actual authorized LocalNet operation and correlate its intent, submission attempt, completion and expected ledger effect.

The supported Canton version, Ledger API interfaces, client library, permission scope and evidence visibility must be documented, including unsupported cases.

If the necessary native observations cannot be obtained, I will stop the affected work and seek a committee-approved scope amendment. A synthetic result will not substitute for this milestone.

### M2 — Recovery workflow

Each of the six reference case families must have documented inputs, expected results, actual observations, source coverage and reproducible results.

For the supported post-effect interruption and restart cases, the recovery component must identify the original ledger effect without a new business submission.

Missing or contradictory evidence, unsupported deduplication conditions and material authorization changes must not produce unconditional permission to execute.

Native LocalNet results and fixture-based results must be reported separately.

### M3 — Open-source release

A designated reviewer must be able to build and use the toolkit from a clean checkout without access to LLORIX's private Core.

The reviewer must be able to reproduce the supported reference checks and integrate one existing-client example.

Source code, license, pinned dependencies, documentation, evidence coverage, limitations and minimized evidence exports will be published. Reviewer packages must contain no authentication secrets.

### M4 — External adoption (M4.1 and M4.2)

The adoption target is two independent Canton application or tooling teams from different organizations. Neither organization may be affiliated with or under common control with the other or LLORIX. Two departments within the same organization do not count as separate adopters.

Each team must use the released toolkit in its own or an agreed authorized non-production workflow during the adoption window.

For each team, the adoption evidence must identify the participating organization and team, scenario, tested version, result and limitations, and include feedback. Evidence may be supplied through consented logs, an integration issue or pull request, or a reviewer-confirmed redacted report.

Downloads, repository stars, expressions of interest, letters of intent and internal reruns do not count as adoption. Paid use or production deployment is not required. Repeated use by the same team cannot count as a second adoption.

M4.1 and M4.2 are separately assessed and payable upon committee acceptance of the corresponding team's evidence. Each accepted adoption is worth 38,000 CC, up to a maximum of two adoptions and 76,000 CC in total. Acceptance of one adoption is not conditional on acceptance of the other.

If only one adoption is accepted, only its 38,000 CC tranche is payable. If neither is accepted, no adoption funding is payable. I will not claim an unfulfilled tranche. Any extension or change to the acceptance criteria requires committee agreement.

## Adoption Plan

No Champion or external adoption team is confirmed at present.

I intend to begin contacting potential users during M1, including Canton application developers and existing-client maintainers, with help from the Security SIG where available.

I want to understand how these teams currently investigate uncertain transaction outcomes before completing the implementation.

During external adoption, I will compare the manual steps, investigation time and available evidence in the team's existing process with a comparable investigation using the toolkit.

The three-calendar-month window from M3 acceptance allows teams time to schedule and carry out their evaluations. I will begin recruitment before the release rather than wait for the adoption window to open. If I have not identified sufficient interest by the end of M1, I will report that risk to the committee and discuss the adoption plan.

Each team's use and feedback will be recorded separately. Any adjustment will remain subject to committee agreement and will not automatically change the M4 acceptance or payment requirements.

## Funding

The total funding request is 380,000 CC.

My original December 5, 2026 budget draft estimated 400 hours of engineering, testing, documentation, integration support and bounded maintenance at an internal planning rate of USD 60 per hour, plus USD 700 for test infrastructure and release expenses.

This gives an estimated budget of USD 24,700.

The original budget used USD 0.065 per CC as a planning conversion assumption, resulting in a request of 380,000 CC. That figure was a budgeting assumption, not a verified market quotation or guaranteed exchange rate.

| Milestone | Estimated hours | Infrastructure and release allocation (USD) | Funding (CC) |
|---|---:|---:|---:|
| M1 | 80 | 140 | 76,000 |
| M2 | 160 | 280 | 152,000 |
| M3 | 80 | 140 | 76,000 |
| M4.1 and M4.2 (combined, including maintenance reserve) | 80 | 140 | 76,000 |
| **Total** | **400** | **700** | **380,000** |

The combined M4 estimate includes 56 hours of adoption support and a 24-hour maintenance reserve. These maintenance hours are not counted again elsewhere in the budget. Extending the adoption window does not increase the estimated hours or funding request.

If either adoption tranche is not paid, I will still carry out the agreed maintenance, up to the 24-hour reserve, at my own cost. No separate maintenance payment will be claimed.

The requested funding is denominated in CC. This is not a separate request for USD payment.

The final 76,000 CC, representing 20% of the total request, is conditional on demonstrated external adoption. It is divided into two separately payable tranches of 38,000 CC, one for each independently accepted adoption.

All payments are subject to committee acceptance of the corresponding milestone or adoption tranche. No advance payment is assumed.

The overall project period is expected to exceed six months from the agreed grant start because maintenance continues for six months after M3 acceptance. In accordance with the Development Fund's payment terms, remaining unpaid milestones may be re-evaluated to account for significant USD/CC price volatility. Any resulting adjustment will require agreement with the committee.

If committee-requested scope changes extend the planned 12-week development period, the revised scope, timeline and funding terms will also be subject to committee agreement.

## Licensing and Scope Separation

The newly funded Canton-specific software, fixtures and documentation will be released as an independently buildable Apache-2.0 project, subject to the agreed grant terms.

LLORIX's existing private Core and previously licensed assets are excluded from the grant. The new toolkit will not require access to the private Core or the transfer or relicensing of existing private assets.

The proposal document is submitted under the repository's CC0 terms. This does not relicense existing assets or linked evidence packages.

This application is separate from the Canton M2/M6 Security Audit RFQ and my Filecoin grant application.

Historical LLORIX development, confidential customer work and work funded through other engagements will not be charged to this grant.

I will maintain separate work scopes and effort records. Any subsequently identified overlap will be disclosed and removed before claiming payment.

## Maintenance and Co-Marketing

I propose six months of maintenance following M3 acceptance, with a 24-hour reserve for defect triage, fixes for reproducible defects that block use of the release within its supported scope, and documentation updates.

Major version ports or substantial scope extensions would require a separate agreement.

The release will include maintainer contact information and contribution instructions so that other developers can maintain it independently.

After release, I would welcome the opportunity to publish a reproducible integration example with the Canton Foundation. External case studies and their supporting evidence will require the participating team's consent.

## Rationale

I have deliberately started with a single workflow. If Canton's existing interfaces cannot support a useful recovery decision in that scenario, I would rather establish that during M1 than discover it after completing the rest of the toolkit.

The purpose of this grant is to establish whether the approach can solve a practical problem for Canton application teams before expanding its scope.
