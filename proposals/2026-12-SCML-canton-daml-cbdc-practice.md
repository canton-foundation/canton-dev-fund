## Development Fund Proposal

| Field | Value |
| --- | --- |
| Author | Ross Michael Darr, Founder — SCML |
| Org | Sovereign Central Mint Ledger |
| Status | Draft (submission-ready) |
| Created | 2026-12-04 |

---

**Status note:** The Daml/Canton stack is compile-verified and in development; the EVM and Fabric editions are production.

## Abstract

Sovereign Central Mint Ledger proposes a practitioner training program for Canton and Daml built around a complete, working CBDC issuance platform: **Canton & Daml — Developer Track and CBDC Practice** (17 modules, 57 instructional hours, capstone design studio, and a practical assessment bank).

The ecosystem's approved training modernization program rebuilds the language curriculum — foundations, application development, and solution architecture — on generic examples. That work is necessary, and it leaves a gap this proposal fills: there is no curriculum that teaches Daml *inside a real financial application*, and none that addresses the design questions institutions actually face when they issue tokenized money — who holds issuer powers, how those powers are limited, and what due process looks like when it is enforced by the ledger itself.

The program's spine is the link no funded curriculum teaches: **the bridge between the legacy banking stack and the ledger**. The modernization program's integration content stops at the Ledger API — connecting an application to Canton. Institutions face the harder problem on the other side: connecting Canton to the systems they already run — ISO 20022 messaging, the SWIFT-era payment stack, core banking. The applicant's platform implements that bridge in production (legacy instructions in, ledger actions executed, standards-compliant pacs.008 messages out, fingerprinted as audit records), and this program teaches integration at that layer: not app-to-ledger, but ledger-to-banking-world.

This program teaches from a single running example: the applicant's own CBDC contract suite, in which issuance, transfer, and governed freeze powers (dual control, mandatory on-record reasons, expiring powers, an exit that is never blocked, and the deliberate absence of any confiscation function) are implemented as Daml contract structure. The same governance model is implemented in production on the applicant's EVM and Hyperledger Fabric stacks (64 automated tests passing), giving students a three-ledger comparison no other curriculum offers from one builder's hand.

Deliverables are packaged in Markdown/HTML suitable for SCORM/xAPI conversion, with all code validated against the current Daml SDK. Written materials are delivered in English, with a French-language edition of the written materials in the final milestone — the Canton ecosystem currently has no bilingual training offer.

---

## Specification

### 1. Objective

Developers completing the ecosystem's language paths can write Daml. What they cannot yet learn anywhere is how a regulated issuance system is put together in Daml: the authorization design, the governance constraints, the integration with off-ledger banking systems (including ISO 20022 messaging), and the operational failure modes. Institutions evaluating Canton for CBDC and tokenized-asset issuance need exactly this layer, and they need it taught by a practitioner who has built one.

This program produces that layer: a two-part course (developer track + CBDC practice track), a capstone, and a practical assessment bank, all validated against the current Daml 3.x SDK, complementing — not duplicating — the modernization program's Paths A–C. Graduates of those paths are this program's natural audience.

### 2. Implementation Mechanics

**Team Composition**

| Role | Qty | Total Hours |
| --- | --- | --- |
| Lead Engineer / Instructor (applicant) | 1 | 880 |
| Instructional Design Support | 1 | 240 |
| Video Producer / Editor | 1 | 160 |
|  | **Total** | **1,280** |

**Role Descriptions**

- **Lead Engineer / Instructor:** Author of all technical content and code; designer and builder of the platform the course teaches from; delivers live coding sessions; authors capstone specification and assessment bank.
- **Instructional Design Support:** Learning-objective mapping, module sequencing, assessment strategy, packaging for LMS delivery formats.
- **Video Producer / Editor:** Records and edits the live coding sessions; transcripts, chapter markers, thumbnails.

**Learning Path — Canton & Daml: Developer Track and CBDC Practice**

*Part A: Developer Track* — Target: Developers with Daml fundamentals (ecosystem Path A or equivalent). Outcome: Design and build governed issuance applications in Daml.

| Module ID | Module Name | Description | Est. Duration |
| --- | --- | --- | --- |
| A1 | The Daml Language as a Working Tool | Types, pattern matching, do-notation — learned by reading and extending production contract code | 3 hrs |
| A2 | Templates & Choices: Modelling an Issuance | Signatories, observers, controllers as the grammar of agreement, taught on a real token contract | 4 hrs |
| A3 | Authorization Patterns: Governed Power | Dual control, role separation, and timelocks as contract structure; freeze-with-expiry as the worked example | 4 hrs |
| A4 | Testing with Daml Script | Multi-party scripted scenarios as executable proof: mint, transfer, freeze, lapse, release | 3 hrs |
| A5 | Ledger Integration | Ledger API and JSON API v2: authentication, queries, streaming, error handling; connecting contracts to the off-ledger systems a bank actually runs | 4 hrs |
| A6 | ISO 20022 & the Banking Stack — the Bridge | How ledger applications meet the payments world: pain/pacs message families, mapping and translation loss between ledger state and bank messaging. The signature lab runs the platform's working bridge end to end: a legacy payment instruction in, the ledger action executed, a standards-compliant pacs.008 out, fingerprinted as an audit record | 3 hrs |
| A7 | Advanced Patterns & Upgrades | Interfaces, privacy controls, semantic versioning and migration strategies for contracts holding value | 3 hrs |
| A8 | Canton Architecture for Solution Designers | Synchronizers and multi-synchronizer topologies, validators, network participation, external signing and HSM key management | 3 hrs |
| A9 | Failure Modes & Incident Practice | What breaks in production issuance — failed settlements, stuck freezes, upgrade incidents, disputed transactions — and how governed design behaves under each | 3 hrs |

*Part B: CBDC Practice Track* — Target: Strategists, product managers, innovation and policy staff, senior technologists. Outcome: Evaluate and specify a CBDC or tokenized-asset issuance.

| Module ID | Module Name | Description | Est. Duration |
| --- | --- | --- | --- |
| B1 | Who Is Building on Canton | Institutional deployments and pilots in production; Canton Network governance and economics | 3 hrs |
| B2 | CBDC as It Exists Today | Live systems (Sand Dollar, eNaira, JAM-DEX), major pilots (e-CNY, digital euro), wholesale vs. retail, two-tier distribution, offline design; Canada's arc from Project Jasper to the shelving of retail CBDC work | 3 hrs |
| B3 | The Next Ten Years of Digital Banking | The forward section — where this is all going, taught as scenarios with dated, checkable signposts rather than prophecy: the three-way contest between CBDCs, tokenized deposits, and regulated stablecoins; real-time rails becoming the default everywhere; correspondent banking's long decline and what replaces it; ISO 20022's data-rich payment becoming the raw material of credit and compliance; embedded finance and banking-as-a-service after its first reckoning; AI agents initiating and negotiating payments, and the authorization problems that creates; digital identity wallets meeting KYC; the cryptography migration (post-quantum) every ledger must plan; and the section's thesis — that the decade's winners are decided on governance and trust, not features | 3 hrs |
| B4 | The Issuance Design Argument | Sovereign-issuer vs. reserve-backed models, scored on evidence; the instructor's implemented position examined critically | 3 hrs |
| B5 | Governance of Issuer Power | The governance section, part one — issuer powers as an engineering discipline: role separation; dual control; mandatory on-record reasons with evidence hashes; powers that expire (emergency holds, freeze expiry, pause expiry); timelocked changes to roles and limits; the exit that is never blocked; and the deliberate absence of any confiscation function. Each principle is taught as implemented contract structure — and as the failure it exists to prevent | 4 hrs |
| B6 | Protecting the Holder: Compliance & Fairness | The governance section, part two — designing so customers cannot be harmed down the line: notice before action and reasons in writing; review and appeal paths built into the process, not bolted on; complaint and ombudsman readiness — the evidentiary record a system must produce on demand; record retention; and the documented anti-patterns of rogue practice (unexplained freezes, indefinite restrictions without process, third-party instructions treated as authority over a customer's funds) taught as design failures to engineer out. Compliance is treated as a fairness floor the design must exceed, not a checkbox it must pass | 3 hrs |
| B7 | Risk, Audit & the Screening Layer | The gatekeeper's view, taught as architecture: where screening belongs in a payment flow (the bridge pipeline — validate, screen, map, build — taught from the platform's screening-checkpoint specification, a designed component, not a shipped feature); Travel Rule originator/beneficiary data in pacs.008 and what a screening attestation record contains (result, provider, timestamp, fingerprint — personal data kept off-ledger); Canton's privacy model against regulatory auditability (sub-transaction privacy, observer rights for authorized auditors on specific templates); deterministic preconditions — no settlement unless compliance preconditions are satisfied, expressed as contract structure; the audit trail a chief risk officer actually asks for. Students review a settlement flow and identify where each control sits and what evidence it produces | 4 hrs |
| B8 | Capstone Design Studio | Teams specify an issuance with due-process issuer powers — including its bridge to the legacy stack: the end-to-end flow from a legacy payment instruction to a settled, messaged, auditable ledger action — and defend the design against a holder-protection review; the platform's v2 governance build is the reference implementation, and the same governance model is compared across its EVM, Fabric, and Canton implementations | 4 hrs |

**Material Components Per Module**

- *Instructional content:* written module with learning objectives, concept explanations, and annotated walkthroughs of the platform's contract code.
- *Code resources:* exercise repositories derived from the platform's Daml suite (compile-verified against the current SDK), with solutions.
- *Assessment materials:* knowledge checks per module (5–10 questions); hands-on exercises with acceptance criteria.
- *Supporting materials:* glossary, troubleshooting guide, documentation cross-references.

**Derived delivery format.** A 4-hour Executive & Compliance Briefing for legal, risk, and compliance leadership is assembled from modules B4–B7 and delivered alongside cohort runs, so an institution's compliance reviewers and its engineers hear the same design from the same source. The briefing is a repackaging of module content, not an additional module.

**Quality Gate Process (Milestones 1–3)**

Each milestone follows a three-stage gate: (a) content delivery; (b) beta feedback from 5 developers across at least 2 organizations, with revisions implemented and a revision log published; (c) completion verification by 5–10 developers end-to-end, with a Quality Gate Report confirming adoption readiness. A 2-week feedback window applies per stage; if fewer than 3 of 5 beta testers respond, the milestone proceeds on available feedback.

### 3. Ecosystem Alignment

The program is structured around Daml 3 and Canton Network architecture, and around the network's flagship use case: institutional issuance of tokenized money and assets. It consumes the modernization program's output (developers trained on Paths A–C) and converts it into application-level capability, directly supporting network participation by financial institutions. Per CIP-0082, training that lowers the barrier to building on Canton is shared infrastructure within the Development Fund's scope.

### 4. Backward Compatibility

No impact on existing Canton Network systems or integrations. The program produces educational content only. All code examples compile and pass tests against the current stable Daml 3.x SDK at time of delivery.

---

## Milestones and Deliverables

### Milestone 1: Developer Track Foundations (Modules A1–A4)

- **Estimated Delivery:** 7 weeks from project start
- **Deliverables / Value Metrics:**
  - Modules A1–A4 with code repositories, exercises, and knowledge checks
  - Lab environment specification (student setup against the current SDK)
  - Quality Gate Report #1
  - Developers can model and test governed issuance contracts immediately upon completion

### Milestone 2: Integration, Architecture & the World Survey (Modules A5–A9, B1–B2)

- **Estimated Delivery:** 14 weeks from project start
- **Deliverables / Value Metrics:**
  - Modules A5–A9 and B1–B2 with code repositories and exercises
  - Capstone project specification (B8 studio brief and grading rubric)
  - Quality Gate Report #2
  - Developer track complete; practice track underway

### Milestone 3: Governance, the Design Argument, Capstone & Assessment (Modules B3–B8)

- **Estimated Delivery:** 20 weeks from project start
- **Deliverables / Value Metrics:**
  - Modules B3–B8 delivered, including the forward section (B3), the two-part governance section (B5–B6), and the risk, audit & screening module (B7); capstone studio run with the beta cohort
  - Practical assessment bank for the full program (scenario-based and code-analysis items, plus the live-system practical examination specification)
  - 8 edited live coding videos (~2.5 hours) covering the highest-priority modules, with transcripts and chapter markers
  - French-language edition of all written materials
  - Quality Gate Report #3
  - Full program operational; first cohort completable end-to-end

---

## Acceptance Criteria

The Tech & Ops Committee will evaluate completion based on:

- Deliverables completed as specified for each milestone
- Demonstrated functionality or operational readiness
- Documentation and knowledge transfer provided
- Alignment with stated value metrics

**Project-specific acceptance conditions:**

- All code examples compile and pass tests against the current stable Daml 3.x SDK at time of delivery
- Written materials delivered in Markdown/HTML, packaged for SCORM, xAPI, or AICC import
- Each milestone completes the full quality gate cycle (delivery → beta feedback → revision → completion verification)
- Video deliverables include transcripts and chapter markers
- One round of revisions per deliverable is included based on Committee feedback, in addition to the beta-feedback revision cycle

---

## Funding

**Total Funding Request: 1,400,000 CC**

### Payment Breakdown by Milestone

- Milestone 1 (Developer Track Foundations): 340,000 CC upon committee acceptance
- Milestone 2 (Integration, Architecture & World Survey): 440,000 CC upon committee acceptance
- Milestone 3 (Governance, Design Argument, Capstone & Assessment): 620,000 CC upon committee acceptance

### Volatility Stipulation

The project duration is 20 weeks (approximately 5 months), within the 6-month threshold, and is denominated in fixed Canton Coin (CC). The applicant accepts CC price risk within the project window; a scope checkpoint at Milestone 2 confirms the project remains on schedule and within agreed deliverables.

---

## Co-Marketing

Upon acceptance and at each milestone release, Sovereign Central Mint Ledger will collaborate with the Canton Foundation on:

- Announcement coordination for the program's acceptance and milestone deliveries
- Promotion through the applicant's professional channels and the Montreal/Canada fintech community
- A launch announcement for the completed program, including the first cohort

Sponsorship recognition — "Supported by the Canton Development Fund" — will be carried on the program's materials, prospectus, and certificates.

---

## Motivation

Canton adoption by financial institutions depends on practitioners who can do more than write contracts: they must design issuance systems a regulator, a board, and a holder can all accept. The ecosystem's training investment to date builds language proficiency. The binding constraint on institutional issuance projects is application judgment — authorization design, governance limits, integration with the banking stack — and no curriculum teaches it, because it is normally locked inside firms as trade craft.

This program unlocks one builder's complete, working implementation as teaching material. It benefits every institution evaluating Canton for issuance, every developer whose language training currently dead-ends at generic examples, and the network itself: practitioners trained to design governed issuance are practitioners who ship systems worthy of the network's privacy and compliance claims.

---

## Rationale

**Why a practitioner course rather than an extension of the modernization program?** The modernization program's remit is the language curriculum — replacing Daml 2 content with Daml 3 across five role-based paths. This proposal does not duplicate that remit. It addresses the layer above the language: a complete financial application, taught whole. Its modules assume the foundations the modernization program teaches and spend no time re-teaching them; its examples are not the generic IOU of introductory material but a CBDC issuance suite with governed powers; and its practice track (Part B) has no counterpart in the language curriculum at all. The two programs compose: the modernization program produces Daml developers, and this program turns them into issuance practitioners.

**The funded landscape, and where this program exceeds it.** Courses released with ecosystem support to date are: the modernization program itself (now the official Canton Developer Certification — self-paced, free, examined by multiple choice, code analysis, and scenario questions); a learn-to-earn community platform (500,000 CC; gamified quests for end users); and a super-validator's beginner academy (quests, ideathon, mentorship). None of them teaches a complete financial application; none covers CBDC practice or issuance-model design; none examines candidates on a live system; none is delivered instructor-led to professional cohorts; and none exists in French. Above all, none teaches the integration layer institutions actually stall on: the modernization program's integration modules connect applications to the ledger through its API — they do not connect the ledger to the legacy banking stack (ISO 20022 messaging, SWIFT-era payment flows, core banking) that every real deployment must cross. This program is built on that bridge, and is more comprehensive than every funded predecessor on exactly these dimensions — application depth, practice coverage, legacy-to-ledger integration, examination rigour, delivery format, and language — while deliberately ceding the language-foundations ground the modernization program already owns. It is not a competing bid for the same idea; it is the layer above it.
