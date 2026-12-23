## Development Fund Proposal

| Field | Details |
|---|---|
| **Author** | Antony Welfare, CEO and Founder |
| **Organization** | TrustCBRC (https://www.trustcbrc.com) |
| **RFP** | N/A (Individual Initiative) |
| **Champion** | Needs Champion |
| **Total Funding Request** | 280,600 CC (US$21,350) |
| **Project Duration** | 4 months from approval |
| **Status** | Proposal |
| **PR** | |
| **Created** | 2026-12-22 |
| **Approved** | |
| **Label** | tokenomics |
| **SIG Alignment** | Tokenomics (Modeling & Monitoring) |

---

## Abstract

Institutions are bringing real-world finance onto Canton, and the Canton applications building on it (the teams and products behind them) need to prove they are ready for those institutions, enterprise clients and users. Canton funds and rewards its builders at scale, but no programme independently assesses the use case behind an application: reviews rely on committee time and on information builders report about themselves. Canton’s privacy is a core strength for institutions, so that proof has to come without exposing confidential data. An independent, interview-backed assessment provides exactly that.

This proposal funds independent, interview-backed assessments of 30 Canton applications using the CBRC Score: a 0 to 100 score across six areas, built from 14 questions scored by six AI evaluator personas, weighted by expertise and signed off by a human analyst. Each participating application gets a public score page and onchain verification. The Canton ecosystem gets a “State of the Canton Ecosystem” report showing where Canton builders are strong and where they need support. The method is described publicly at [trustcbrc.com/methodology](https://www.trustcbrc.com/methodology).

Participation is opt-in. TrustCBRC scores; the Foundation, its committees and the applications make their own decisions.

## Specification

### 1. Objective

Give the Canton ecosystem one consistent, structured and independent view of real-world use cases across 30 Canton applications, published in a format which committees, institutions and the applications themselves can use.

The initial goal of this proposal: 30 Canton applications independently assessed and certified, with public results and an aggregate ecosystem report, within 4 months.

**In scope:** independent assessment and certification of 30 Canton applications (CBRC Score, public score page, onchain verification and a private CBRC Intelligence Report for each team); recruitment and onboarding of application teams; a draft State of the Canton Ecosystem report after 10 applications and a full report after 30; presentation of the findings to the relevant SIG.

**Out of scope:** publication of TrustCBRC’s full question set and weight matrix; any decision on funding, Featured App status or rewards, which stays with the Foundation and its committees; re-assessments after the grant period; onchain verification of CBRC Scores on Canton Network, which would be a separate proposal (see Follow-on Opportunity).

### 2. Implementation Mechanics

TrustCBRC’s assessment platform has been live since October 2026 and builds on the CBRC Use Case Register (106 use cases), the 2019 Wiley book *Commercializing Blockchain*, and a scoring method developed with Nova SBE and supported by Ripple’s UBRI programme. We launched the first CBRC register in 2024 with manual processes, which built the learning for the AI-driven TrustCBRC platform we have today.

Each assessment follows the same four steps:

1. **Questionnaire.** The application team completes the TrustCBRC questionnaire and uploads evidence (about 30 minutes).
2. **AI assessment.** Six AI evaluator personas (Regulatory, Ethicist, Industry, Economic, Technical, Academic) score 14 questions across six areas, weighted by expertise from 0.3 to 2.0: 84 data points per application.
3. **Interview.** A TrustCBRC analyst interviews the team on video (about 40 minutes).
4. **Certify.** The assessment is re-run with the interview, a human analyst signs off, and the CBRC Score is published with onchain verification within 5 working days.

The six areas assessed are: Data Integrity and Security; Trust and Verification; Efficiency and Scalability; Information Sharing and Collaboration; Compliance and Regulation; Adoption Feasibility. Scores fall into four bands: Exceptional (90 to 100), Strong (75 to 89), Good (50 to 74) and Emerging (below 50). Payment is for the assessment, not the score, and no score changes for any party.

**Methodology disclosure.** The method is described publicly at https://www.trustcbrc.com/methodology: the six areas, the six evaluator personas, how expertise weighting works (0.3 to 2.0, with worked examples), the interview step, human analyst sign-off and onchain verification of the approved score. The full question set and weight matrix are proprietary and are not part of this proposal. Keeping them private stops applications tailoring answers to the score. Reviewers can judge the method from the public page, the worked weighting examples and the results it produces: each public score page shows the six area views behind the overall score, and every score is signed off by a TrustCBRC analyst before it is certified.

**Deliverables for each assessment.**

- **Public:** CBRC Score (0 to 100), public score page on the CBRC Use Case Register, onchain verification.
- **Private to the application team:** the approximately 20 page CBRC Intelligence Report with feedback across all 84 scored points.

**Adoption plan: recruiting application teams.** TrustCBRC will invite Canton applications directly, prioritising live applications closest to real-world finance (tokenisation, payments, stablecoins, lending, trading and settlement, identity and finance operations), and will work with the relevant SIGs and ecosystem directories to reach them. Participating applications pay nothing: the grant covers their assessment. No application is assessed without its team’s consent, and no public page is published without the team’s approval.

**Evidence cross-check.** Where an application has public network signals (for example featured app status or activity shown on ecosystem dashboards such as Noves and CCTools), analysts will use them to check interview claims. No private ledger data is required.

**Platform and data security.** TrustCBRC owns the platform outright, with all code held in a TrustCBRC-owned repository; it is built and run with SUPER HOW? (SH Group). It is hosted in the EU (Amsterdam) with EU data storage, backups and monitoring, it is designed to be GDPR-ready, and no signing keys are held on the platform. Grant-funded assessment credits are passed to each participating application through the platform’s credit transfer and invite links, so applications never pay to take part.

### 3. Architectural Alignment

- **No protocol or node changes.** This is an ecosystem service which sits beside existing Canton infrastructure.
- **Privacy preserved.** Applications share information voluntarily; detailed findings stay private to each team; only the score, summary page and onchain verification are public.
- **Roadmap fit.** The 2026–2028 roadmap aims for featured application governance which is “largely automated” and gives applications “a high degree of confidence and predictability”. A consistent, independent assessment of the use case is one input which can reduce manual review time. The Development Fund report (August 2026) also notes that “the community has limited time available to evaluate them.”
- **Complements existing tools.** Onchain dashboards measure activity; CCTools scores project profiles from metadata and onchain signals. The CBRC Score adds an interview-backed assessment of the use case itself, which those tools do not attempt.
- **Complements RFP 28 and RFP 11.** This individual initiative complements RFP 28 (Security Governance and Member Assurance) by adding assessment and attestation at the level of the use case, and RFP 11 (Public verifiability): RFP 11 verifies the numbers, and TrustCBRC verifies the use case.

### 4. Backward Compatibility

*No backward compatibility impact.*

## Milestones and Deliverables

### Milestone 1: First 10 applications certified and draft report

- **Committed Date:** Approval + 2 months (target 2027-03-31)
- **Focus:** Recruit application teams, complete the first assessments and draft the first ecosystem findings.
- **Deliverables / Value Metrics:**
  - At least 10 Canton applications assessed and certified, each with a public score page and onchain verification.
  - Each participating team receives its CBRC Intelligence Report.
  - Feedback from participating teams on the usefulness of the assessment.
  - Draft “State of the Canton Ecosystem” report covering the first 10 applications, shared with the Foundation.

### Milestone 2: 30 applications and State of the Canton Ecosystem report

- **Committed Date:** Approval + 4 months (target 2027-05-31)
- **Focus:** Complete the cohort and publish aggregate findings.
- **Deliverables / Value Metrics:**
  - At least 30 Canton applications assessed and certified in total.
  - Full “State of the Canton Ecosystem” report covering all 30 applications: aggregate scores by area and category, common strengths, and where builders need support. No individual private findings are disclosed.
  - Findings presented to the relevant SIG.

## Acceptance Criteria

The Tech & Ops Committee will evaluate completion based on:

- Number of Canton applications certified, with public score pages live (10 for Milestone 1, 30 in total for Milestone 2).
- Participating teams confirming they received their CBRC Intelligence Report.
- Feedback from participating teams on the usefulness of the assessment, summarised in the ecosystem report.
- Draft ecosystem report shared with the Foundation (Milestone 1); full ecosystem report publicly available (Milestone 2).
- Report presented to the relevant SIG, with questions answered.

## Funding

**Total Funding Request:** 280,600 CC (US$21,350)

### Payment Breakdown by Milestone

- Milestone 1 (First 10 applications certified and draft report): 104,500 CC (US$7,950: 10 Gold assessments at US$295, plus US$2,500 for recruitment, onboarding and marketing, plus US$2,500 for the draft State of the Canton Ecosystem report) upon committee acceptance
- Milestone 2 (30 applications and ecosystem report): 176,100 CC (US$13,400: 20 Gold assessments at US$295, plus US$2,500 for recruitment, onboarding and marketing, plus US$5,000 for the full State of the Canton Ecosystem report covering all 30 applications) upon final release and acceptance

CC amounts are converted at US$0.0761 per CC (CoinGecko, 21 December 2026) and rounded. Each Gold assessment includes the CBRC Score, public score page, onchain verification and the CBRC Intelligence Report. The recruitment, onboarding and marketing amount covers inviting applications across the network, onboarding them to the platform, following up until assessments are complete, and promoting certified applications.

### Volatility Stipulation

The project duration is under 6 months. Should the project timeline extend beyond 6 months due to Committee-requested scope changes, any remaining milestones must be renegotiated to account for significant USD/CC price volatility.

## Co-Marketing

TrustCBRC will collaborate with the Foundation on:

- Announcement coordination for the cohort recruitment – on approval of the project
- Announcement of the final ecosystem report – at Milestone 2
- A case study on what independent assessment showed about Canton’s real-world use cases – at Milestone 2
- Promotion of certified applications to institutions, partners and investors – as they are assessed and certified

## Motivation

Canton backs its builders through featured app rewards and the Development Fund. Nearly 150 featured apps now share in Canton Coin rewards, and the Development Fund has committed 290M CC to more than 40 projects. Yet no programme independently assesses the use case behind these applications: committees rely on the usage figures, referrals and audits which applicants provide about themselves.

**Where independent assessment helps.**

Canton’s own communications point to where an independent view adds value:

- **Due diligence is left to users:** the Foundation does not approve or gate third-party apps and asks users to do their own research before using any application (Canton Network announcement, 12 March 2026). An independent, comparable assessment gives them a starting point.
- **Committee time is limited:** around 150 apps hold Featured App status, reviewed through the Featured App Accountability Committee and Tokenomics review, and the Development Fund report (August 2026) notes that "the community has limited time available to evaluate them."

**Who benefits, and how many.**

- **Applications:** 30 assessed directly, about 20% of Canton’s nearly 150 featured apps. Each gets a public score it can show institutions, partners and investors, plus private feedback on how to strengthen its use case.
- **The Foundation and its committees:** a consistent view of 30 applications on the same 14 questions, and an ecosystem report on strengths and gaps which is open to every featured app and every future applicant.
- **Institutions and investors:** an independent, verifiable signal on which Canton applications are real and live.

The cohort of 30 applications is a starting point: if the Foundation finds it useful, the same method can extend to more applications over time. This proposal follows discussions with the Canton Foundation ecosystem team in December 2026.

## Why This Matters: The Visibility Gap

Canton’s privacy is why institutions choose it, and also why outsiders cannot see what is built on it. Most activity on Canton cannot be checked publicly by design, so Canton’s real achievements, such as Broadridge processing about US$397 billion a day in repo (Broadridge, 2026) and DTCC’s live tokenised trades with more than 30 firms (DTCC, July 2026), do not always land with outsiders.

The gap has real costs. Applications cannot point to public onchain activity when they pitch institutions, investors and partners, and institutions and investors have no independent way to tell which Canton applications are real, live and solving business problems. It also affects Canton's reputation, because every independently verified use case strengthens the story Canton tells institutions.

Canton’s roadmap already includes work on public verifiability (RFP 11), which will help the market trust aggregate figures, and dashboards measure what is visible. Neither tells anyone whether a use case is sound, adopted, or needs Blockchain at all. TrustCBRC complements that work at the level of the use case: RFP 11 verifies the numbers, and TrustCBRC verifies the use case. Evidence and the interview stay private, and only the analyst-signed CBRC Score and its onchain verification are published.

## Rationale

**Why an independent assessment.** Self-reported traction is the norm across the industry, and on a privacy-preserving network like Canton, independent evidence has to come without exposing confidential data. An interview-backed assessment, signed off by a human analyst, adds that evidence while each team’s data stays private. Its value depends on independence: applications opt in, the Foundation has no say over scores, and some scores will be lower than teams hope, which is what makes the high scores believable.

**Why this approach rather than extending existing tools.** Existing Canton tools measure what is visible on the network or in project metadata. Interviews and an analyst’s judgement of a use case are not features which a dashboard or metadata tool can add, so this proposal adds a complementary assessment rather than replacing anything. TrustCBRC is open to showing the CBRC Score inside existing directories and dashboards where their maintainers agree.

**Related proposals.** The CCTools proposal (proposals/2026-03-CCTools-cctools.md) scores project profiles from metadata and onchain signals. This proposal does not repeat it: it adds an interview-backed, analyst-signed assessment of the use case itself, and TrustCBRC will use CCTools signals as one input to check interview claims.

**Design decisions.**

- **Why 30 applications:** enough to compare applications across the six real-world finance categories, about 20% of Canton’s featured apps, and deliverable within four months.
- **Why two milestones:** 10 applications first, so the Foundation sees certified results and the draft report before the remaining 20 are assessed.
- **Why Gold assessments:** Gold includes the private CBRC Intelligence Report, which gives each team detailed feedback on how to strengthen its use case.

**Alternatives considered.**

- **Status quo:** committees keep reviewing self-reported information, which does not scale as the number of featured apps grows.
- **Onchain scoring only:** not possible on a privacy-preserving network, where most activity is not publicly visible.
- **Self-assessment templates:** cheap, but not independent.
- **One-off consulting reviews:** independent, but not comparable across applications.
- **A fixed, publicly described method applied to a cohort:** independent and comparable, which is what this proposal delivers.

**Why TrustCBRC.** The work began with the 2019 Wiley book *Commercializing Blockchain*, became a scoring method developed with Nova SBE from 2023 and launched in 2024, and has run on the TrustCBRC platform since October 2026. It is already offered to projects through ecosystem partners, including a Layer 1 network’s accelerator programme. By December 2026, 15 assessments had been won through ecosystem partners.

**Team.** Antony Welfare (CEO and Founder) leads the programme. He has worked in Blockchain since 2016: author of Commercializing Blockchain (Wiley, 2019); about three years at Ripple on CBDCs and stablecoins; more than 50 enterprise Blockchain projects led at DXC Technology; Blockchain provenance work at Oracle; and a founding member of the Enterprise Ethereum Alliance. Alexandre Falconnier (Business Development lead) leads recruitment and onboarding of application teams. TrustCBRC analysts run the interviews and sign off every score.

SUPER HOW? (SH Group) is TrustCBRC’s complete technology partner. Its team works with central banks and builds solutions for financial services; it built the TrustCBRC platform (more than 1,300 development hours in 2026) and fully supports both the current build and the future roadmap. Research partners include the UCL Centre for Blockchain Technologies, Nova SBE and Ripple’s University Blockchain Research Initiative. The CBRC Use Case Register holds 106 use cases. Two assessed and certified examples:

[https://www.trustcbrc.com/register/blockbima](https://www.trustcbrc.com/register/blockbima)

[https://www.trustcbrc.com/register/toto-finance](https://www.trustcbrc.com/register/toto-finance)

## Public Good and Reuse

The funded outputs are shared ecosystem assets, not a product for TrustCBRC:

- **Public score pages:** every certified application gets a public CBRC Score page which anyone can check, at no cost to the application.
- **Public ecosystem report:** the full State of the Canton Ecosystem report is published openly for the whole ecosystem under a Creative Commons Attribution licence (CC BY 4.0).
- **Free participation:** applications pay nothing to take part; the grant covers their assessment.
- **Reuse:** score pages can be linked from existing directories and dashboards, and the aggregate findings can be reused by SIGs and committees.

**What stays proprietary:** TrustCBRC’s full question set and weight matrix. Keeping them private stops applications tailoring answers to the score, which protects the independence of every published result. The method is described publicly at [trustcbrc.com/methodology](https://www.trustcbrc.com/methodology).

## Sustainability

The outputs of this grant do not stop when the grant ends:

- **Score pages and onchain verification stay live.** Every certified application keeps its public score page on the CBRC Use Case Register and its onchain verification after the grant period. TrustCBRC operates and maintains the Register and the assessment platform, with its technology partner SUPER HOW? (SH Group).
- **Applications can re-assess.** Any Canton application, including those in the first cohort, can be assessed or re-assessed at TrustCBRC’s standard rates, so the score stays current as the application grows.
- **The ecosystem report can continue.** TrustCBRC can publish a “State of the Canton Ecosystem” report twice a year, each covering a minimum of 20 Canton applications assessed or re-assessed in that six-month period. This gives the Foundation and the community a regular, comparable view of how Canton’s real-world use cases are developing. Continuation, including pricing for later reports, would be agreed separately with the Foundation.

## Risks and Dependencies

- **Recruitment:** too few applications sign up in time. Mitigation: recruitment starts on approval, through the SIGs and ecosystem directories, and more than 30 applications will be invited; Milestone 1 needs only 10.
- **Confidential data:** applications share commercially sensitive evidence. Mitigation: evidence and interviews stay private between TrustCBRC and the team; only the score, summary page and onchain verification are published, and only with the team’s approval. The platform is hosted in the EU, with EU data storage, backups and monitoring.
- **Scheduling:** interviews slip and delay certification. Mitigation: each assessment takes about 70 minutes of a team’s time, and TrustCBRC follows up with every team until it is complete (covered by the recruitment and onboarding budget).
- **Independence:** a perception that the Foundation endorses scores. Mitigation: applications opt in, the Foundation has no say over scores, and every score is signed off by a TrustCBRC analyst.
- **CC price volatility:** the project runs for under 6 months; see the Volatility Stipulation.
- **Operational impact on Canton:** none. No protocol, node or network changes, and no private ledger data is required.

## Follow-on Opportunity: Onchain verification of CBRC Scores on Canton Network

CBRC Scores are currently verified onchain on a public Blockchain. Once the first 30 applications are certified, TrustCBRC proposes to build a way to verify CBRC Scores onchain on Canton Network itself, so that Canton applications, institutions and other parties can check an application’s certified CBRC Score without leaving Canton.

This is a separate piece of work with different technical scope, so in line with Development Fund guidance it would be submitted as its own proposal, informed by the first cohort and by work already underway in the Identity & Metadata SIG.
