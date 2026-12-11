# Canton Reward Engine

This proposal is co-authored by Merkl and R13N Labs and replaces their previous proposals, [#672](https://github.com/canton-foundation/canton-dev-fund/pull/672) and [#806](https://github.com/canton-foundation/canton-dev-fund/pull/806).

| Field                                                                                       | Value                                                                                                                                                                               |
| :------------------------------------------------------------------------------------------ | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Organization                                                                                | R13N Labs and Merkl                                                                                                                                                                 |
| Authors / Primary Contacts                                                                  | Ethan Lippman ([@ethan-r13n](https://github.com/ethan-r13n)), R13N Labs; Baptiste Guérin (baptiste@merkl.xyz), Merkl                                                                |
| Status                                                                                      | Draft                                                                                                                                                                               |
| Created                                                                                     | 2026-08-18                                                                                                                                                                          |
| Revised                                                                                     | 2026-12-08                                                                                                                                                                          |
| Label                                                                                       | rfp-13:payments-defi                                                                                                                                                                |
| [Champion](https://github.com/canton-foundation/canton-dev-fund/blob/main/sig-directory.md) | Jatin Pandya (@Jatinp26)                                                                                                                                                            |
| Software license                                                                            | Apache 2.0 for the Canton components listed under Open-Source Deliverables; Merkl's existing core platform remains proprietary                                                      |
| Proposal Type                                                                               | RFP-aligned                                                                                                                                                                         |
| RFP / Roadmap Area                                                                          | Financial Markets, Standards & Verification: Payments and DeFi (RFP 13)                                                                                                             |
| Total Funding Request                                                                       | 14,673,514.31 CC, approximately $1,000,000 at $0.06815/CC                                                                                                                           |
| Project Duration                                                                            | 16-week technical build; three qualifying MainNet adopters within 8 months and remaining adoption milestones within 13 months of written Committee grant approval |

## Abstract

R13N Labs and Merkl propose the Canton Reward Engine to grow DeFi adoption and demand for Canton assets. Issuers and venues can fund campaigns that attract liquidity, support borrowing, and reward sustained participation, with users discovering campaigns and claiming rewards through Merkl.

Positions on Canton are private, so a venue cannot use an existing reward service without first solving data access, measurement and payouts itself. The product combines Merkl's reward platform, which has [distributed over $1.8B](https://merkl.xyz/), with open-source Canton integrations, so venues can launch campaigns without rebuilding reward calculation, accounting, or distribution. Other Canton applications can reuse the data, funding, and payout components.

The request is 14,673,514.31 CC, approximately $1,000,000 at the reference price below. Approximately 43.3% funds TestNet and MainNet technical delivery; 56.7% depends on verified adoption. Technical delivery is due within 16 weeks, three qualifying MainNet adopters within 8 months, and the remaining adoption milestones within 13 months.

## Specification

### 1. Objective

**Problem.** New assets and DeFi venues need users, liquidity, and competitive yields. Reward programs help attract and retain capital, but Canton applications with CC growth budgets lack a practical way to reward holding, lending, borrowing, or liquidity provision. Each venue otherwise has to build its own measurement, accounting, and payout systems and arrange access to private activity data.

**Objective.** Help Canton issuers and DeFi applications attract and retain capital and users:

- **Grow use of Canton assets.** Issuers can reward holding, lending, and liquidity provision across multiple venues.
- **Deepen liquidity.** Venues can attract suppliers, borrowers, and liquidity providers, subsidize borrowing costs, and establish new markets.
- **Improve incentive spend.** Time-weighted rewards, target rates, caps, and eligibility rules help sponsors reward sustained activity and measure results.
- **Lower the cost of launching campaigns.** Applications reuse Merkl's service and the open-source Canton components (indexer, protocol mappings, payout adapter, and funding contracts), with discovery and claims through Merkl's app and APIs that partner frontends can use.

### 2. Implementation Mechanics

#### Architecture Overview

**Data access and indexing.** With a venue's or issuer's authorization, a reference indexer and protocol adapters convert token holdings and protocol positions into position states for reward calculation.

**Reward calculation and payouts.** Merkl's reward engine calculates rewards. [Merkl Flow](https://github.com/AngleProtocol/canton-dev-fund/blob/85d555b7609d2cdfe9033dd0d6f2cb697a1e7774/proposals/2026-09-Merkl-canton-incentive-distribution.md#21-adapting-the-merkl-flow-to-canton), its off-ledger accounting and payout system, records balances, validates withdrawal requests, and pays recipients through standard Canton transfers. Merkl operates the payout signing quorum.

**Campaigns and funding.** Sponsors configure campaigns through Merkl's UI, using its MPC or multisig payout wallet. Protected Reward Budget adds sponsor-controlled reserves with approved releases and a cap on outstanding custody.

##### Authorized Data Sharing

A venue chooses from three supported data-access modes:

| Path                              | What the venue does                                                                      | Visibility                                                                                                                                                                            |
| :-------------------------------- | :--------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Direct node access**            | Authorizes Merkl-operated PQS to read its participant                                    | Access follows the granted credentials. `CanReadAsAnyParty` permits reading as every party hosted on that participant; PQS template filters do not narrow the credential's authority. |
| **Collector on the venue's node** | Deploys the supplied collector                                                           | The service exposes only agreed campaign fields. Broad local credentials remain under the venue's control. This is the default for venues that require field-level access controls.   |
| **Merkl as observer**             | Adds the required observer to its Daml templates or uses a dedicated projection template | Merkl sees contracts on which it is an observer. This requires venue development and deployment; existing contracts need migration or recreation to change their observers.           |

Each integration documents how data access is granted and revoked. Issuer token data alone does not provide visibility into private lending or liquidity positions.

#### Campaign Lifecycle

```mermaid
sequenceDiagram
    autonumber
    actor V as Venue
    actor S as Sponsor
    participant C as Canton integration
    participant M as Merkl
    actor R as Recipient

    V->>C: authorize campaign data and deploy or configure adapter
    S->>M: configure campaign, rules, asset, and budget
    S->>C: fund payout wallet or protected reserve
    C->>M: confirmed funding and normalized position states
    loop campaign operation
        M->>M: calculate and credit rewards
        R->>M: sign off-ledger withdrawal authorization
        M->>C: sign and submit standard Canton payout
        C-->>R: settle reward
        C-->>M: confirm settlement
        opt payout balance falls below threshold
            M->>C: request automated top-up
            C->>C: check custody cap and required approvals
            C-->>M: confirm release from allocated reserve
        end
    end
    M->>S: reconcile paid, unpaid, and returned funds
```

| Stage                   | Process                                                                                                                                                                                                                                                                                                                                                          |
| :---------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Configure**           | The sponsor selects the asset or protocol position, budget, dates, distribution method, and eligibility rules. Campaigns on the same target can share indexing.                                                                                                                                                                                                  |
| **Observe**             | The Canton indexer reads a starting snapshot and subsequent authorized updates, then supplies normalized position states.                                                                                                                                                                                                                                        |
| **Compute**             | Merkl applies the campaign rules and records each recipient's reward.                                                                                                                                                                                                                                                                                            |
| **Claim or receive**    | Recipients sign an off-ledger withdrawal authorization, or campaigns opt into automatic payouts for recipients with the required preapproval and merge delegation. Merkl Flow validates the request, then prepares, threshold-signs, and submits a standard Canton transfer. Claims are continuously available, subject to funding and published campaign terms. |
| **Replenish and close** | Merkl's payout wallet is replenished when its balance falls below the agreed threshold, by the sponsor with Standard Reward Payouts or automatically from the reserve with Protected Reward Budget. Paid, unpaid, and unused amounts are reconciled at closeout.                                                                                                                                        |

#### On-Ledger: Funding, Authority, and Settlement

**Standard Reward Payouts.** Rewards are paid from Merkl's MPC or multisig wallet as standard Canton Token Standard transfers. A payout adapter prepares each transfer, handles the recipient's preapproval, groups payouts into batches, submits them, and retries safely if something fails. A payout is marked complete only after the ledger confirms settlement.

A sponsor can pause its campaign at any time. Pausing stops new distributions, claims, automatic payouts, and reserve top-ups.

Recipients need no custom contracts or packages to claim. The release documents supported assets and wallets, preapproval requirements, and batch limits.

**Protected Reward Budget.** A sponsor with a large budget should not have to hand all of it to Merkl up front. With Protected Reward Budget, the sponsor commits the budget as a reserve, using [CIP-0112 Token Standard allocations](https://github.com/canton-foundation/cips/blob/main/cip-0112/cip-0112.md), and Merkl's payout wallet holds only a working balance.

Each campaign sets three numbers: a custody cap, a target balance below the cap, and a minimum balance. The wallet is first funded to the target. When confirmed payouts take it below the minimum, an automated top-up service refills it from the reserve, after the required approvals. The cap counts everything Merkl could hold, including funds left from earlier releases and top-ups still in flight. For example, a campaign with a $1,000,000 budget and a $100,000 cap never has more than a tenth of its budget in Merkl's wallet. After initial funding, top-ups follow confirmed payouts.

Each campaign lists which parties may act on it: who can approve a release, pause or resume the campaign, replace a signer, resolve a dispute, return unused reserve, and change these permissions. Reserve funds can only move to two destinations: Merkl's payout wallet, or back to the sponsor. Each campaign records its authorized reserve signers and approval settings under the funding design, along with cancellation and expiry rules. The allocation design is tested against the supported assets. If funding and payout records disagree, releases stop until the difference is resolved. At closeout, rewards that are finalized but not yet paid are still accounted for.

Released funds are in Merkl's custody. The reserve limits how much that is.

#### Offchain: Indexing, Reward Calculation, and Accounting

The Canton indexer supplies position data to Merkl's offchain reward engine.

The reference indexer starts with an agreed Token Standard asset and a cooperating issuer or protocol. It produces full position states and, where the authorized dataset supports it, aggregate balances. Indexing starts from a snapshot of live positions, or from the earliest history the venue's node still keeps.

The indexer processes creates and archives, aggregates holdings into economic positions, records closed positions, and handles reassignment within its supported scope. Each checkpoint records the participant node, the offset, and the migration ID where applicable, so indexing can resume without gaps or double counting. Positions are identified by the owner's party and a stable position identifier. If a gap is detected, the affected data is not used for rewards.

Position attribution identifies which party earns rewards from each position. For integrated pooled or receipt positions, adapters record the ownership path, preserve total attributed value, and reject circular mappings or counting the same position twice within a campaign.

The same snapshot, updates, and mapping version must produce identical states, using fixed-precision amounts. State writes and checkpoints are committed together. Identical duplicates can be ignored; conflicting data requires an error and a defined correction or rebuild. Checks compare reconstructed positions with authoritative venue data where available.

Five reward methods are in scope: variable budget, fixed rate, capped APR, target APR, and fixed allocation. Target-rate campaigns pay only the positive difference between the target and the venue's reference rate; fixed allocations use sponsor-supplied party IDs and amounts. Campaigns may use balance thresholds, per-user caps, and configured allowlists, denylists, or supplied eligibility status to enforce KYC and sanctions requirements when needed. Venue-specific rules and reference rates are validated during onboarding.

Every finalized distribution keeps what is needed to check it later: the position data it used (or a reference to it, with a digest), the checkpoints that data came from, the campaign rules and reference rates applied, and the versions of the mapping and calculation code. Rules for a completed period cannot be changed afterwards. A correction is recorded as a new calculation linked to the one it replaces, and authorized reviewers can check allocations against the venue's own data. A distribution is not finalized if a required rate is missing or stale, or if an accounting check fails.

The scope includes five protocol or issuer mappings, provisionally OneSwap, Edel, Cashen, Tradecraft, and CBTC/BitSafe, subject to access and partner confirmation. Each mapping is checked for engine compatibility and validated by the venue for data meaning and completeness. Additional protocols reuse the framework but may need their own mapping.

Merkl Flow maintains a replicated off-ledger record of rewards, funding, and payouts. Merkl-operated signing services check campaign budgets, payout limits, and available funds before authorizing transfers. Each payout requires a threshold quorum; failed checks pause the affected campaign, and an unavailable quorum halts payouts. Signed operation records let authorized reviewers reconcile funding against payments.

Claims use Merkl Flow's existing withdrawal flow. Each campaign's terms state when claims expire, the minimum withdrawal, any batching delay, and what happens to unclaimed rewards. A new distribution never removes a balance that was already credited and has not expired. Corrections are recorded as new entries and cannot change a payment that has settled.

#### Application Layer: Developer Surface

Sponsors create and fund campaigns through Merkl's UI, while users discover opportunities on public campaign pages and claim rewards through Merkl. Campaign details and APRs are available through the public API so Canton applications and wallets can display opportunities in their own interfaces. Private balances and payout records require proof of party control; public pages expose only authorized campaign information and aggregates.

Clients can also submit allocations or eligible activity through Merkl's API when the underlying event occurs off-ledger or should remain outside the indexer. Cashback, rebates, referral bonuses, and vendor payments are alternative uses of the same campaign and payout infrastructure, configured without changes to the Canton core. Clients authorize submitted inputs; eligibility follows the agreed campaign rules.

The Canton packages include documented ingestion, mapping, funding, and payout-status interfaces, fixtures, deployment examples, and runbooks for operating and maintaining the service.

#### Open-Source Deliverables

The following Canton components are released under Apache 2.0:

| Deliverable                                        | Contents and community use                                                                                                                                                               |
| :------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Canton indexer and data specification              | Snapshot and update ingestion, position states, checkpoints, replay, and validation. Reusable for portfolio, analytics, accounting, and reward applications.                             |
| Adapter framework and initial mappings             | Token-holding ingestion, protocol-specific position mappings, and the venue-operated collector. Other applications can add integrations without rebuilding ingestion.                    |
| Daml integration templates and contracts           | Observer and projection examples, CIP-0112 allocation integration and release contracts, and any custom Canton payout utilities developed for this integration.                          |
| Automated top-up service                           | Payout-balance monitoring, custody-cap checks, approval coordination, and reserve replenishment. Reusable for other Canton funding workflows.                                            |
| Canton payout adapter                              | Deposit monitoring, Token Standard transfer preparation, registry discovery and context handling, preapprovals, batching, signing interfaces, settlement tracking, and retry protection. |
| Integration interfaces and reference configuration | Versioned schemas, API specifications, minimum observer requirements, and a registry/registrar seed list for supported assets.                                                           |
| Tests and documentation                            | Synthetic datasets, replay and recovery tests, performance and traffic measurements, deployment guides, operational runbooks, and reference integrations.                                |

These artifacts remain public during and after the grant and can be used by other providers, including Merkl's competitors. Merkl's existing reward engine, internal ledger, custody core, and hosted application remain proprietary.

### 3. Architectural Alignment

The Canton Reward Engine runs at the application layer and supports three Canton priorities:

- **DeFi Protocols & Liquidity:** issuers and venues can grow asset use and liquidity across Canton markets through rewards for sustained holding, lending, borrowing, and liquidity provision.
- **Token / Asset Standards:** payouts use standard Canton transfers and preserve issuer permissions. The funding design is validated against the supported asset registries.
- **Canton APIs & Data Access:** applications choose direct participant access, controlled exports, or contract observers, with a documented privacy boundary.

Canton rewards applications for network activity; this product helps applications distribute their own budgets to users. Featured Apps can also use it to redistribute earned CC in accordance with [CIP-0104](https://github.com/canton-foundation/cips/blob/main/cip-0104/cip-0104.md). Campaign configuration does not override network reward rules or issuer requirements.

### 4. Backward Compatibility

No change to the Canton protocol or existing Token Standard contracts is required. Direct access and venue-operated collectors require configuration or deployment, but no changes to the venue's Daml templates. The observer path requires the template and migration work described above.

Recipient payouts use existing token interfaces; sponsor-side funding packages and asset compatibility requirements are documented before production deployment.

## Milestones and Deliverables

The grant has five milestones:

| #         | Title                                                           | Deadline           |     CC allocation | USD at reference price | % of budget |
| :-------- | :-------------------------------------------------------------- | :----------------- | ----------------: | ---------------------: | ----------: |
| M1        | TestNet infrastructure and basic calculations                   | End of week 10     |      2,446,074.83 |               $166,700 |      16.67% |
| M2        | Production hardening and MainNet delivery                       | End of week 16     |      3,913,426.27 |               $266,700 |      26.67% |
| M3        | Three qualifying MainNet adopters in total                      | 8 months  |      3,790,168.75 |               $258,300 |      25.83% |
| M4        | Five qualifying MainNet adopters in total                       | 13 months |      3,790,168.75 |               $258,300 |      25.83% |
| M5        | Five qualifying adopters using the engine through Featured Apps | 13 months |        733,675.71 |                $50,000 |       5.00% |
| **Total** |                                                                 | **—**              | **14,673,514.31** |         **$1,000,000** |    **100%** |

All deadlines run from written Committee grant approval. M3 includes technical delivery, security review, and the full adopter qualification period. M5 may be achieved earlier and does not require prior completion of M3 or M4.

### Milestone 1: TestNet Infrastructure and Basic Reward Calculations

| Field            | Value                                                                    |
| :--------------- | :----------------------------------------------------------------------- |
| **Deadline**     | End of week 10 from written Committee grant approval                     |
| **Focus**        | Deliver Canton TestNet infrastructure and basic reward calculations |
| **Funding**      | 2,446,074.83 CC, approximately $166,700 (16.67%)                         |
| **Value metric** | Two external teams validate position data and basic reward calculations       |

#### Deliverables

- Canton data and payout specifications, supported asset and wallet matrix, preapproval requirements, batch limits, privacy boundaries, and the Protected Reward Budget design, including reserve signer roles, approval rules, permitted campaign settings, cancellation, expiry, and closeout.
- Reference indexer, adapter framework, all three privacy modes, and initial protocol mappings, with public source, tests, and deployment instructions.
- Canton payout adapter, funding contracts, and automated top-up service deployed on TestNet.
- Basic Merkl reward calculations using indexed position data, with fixtures showing expected results.
- Integration plans with at least two independent organizations, identifying their data source, asset, sponsor, technical lead, and MainNet dependencies.
- Initial indexing and payout-adapter benchmarks, plus a production load-test plan targeting hundreds of claims per second. The plan separates request handling from completed settlements and defines the workload, environment, latency, batching, and traffic-cost measurements.

#### Acceptance

##### Ecosystem Validation

- Two external teams validate indexed position data and basic reward calculations using data they control. At least one covers holding, lending, or liquidity rewards.
- An external developer deploys a collector or adds a mapping using the published framework and documentation, with effort and limitations recorded for each pilot.

##### Technical Validation

- Indexing replay and restart tests produce identical position states and detect missing history, conflicting rows, and duplicate updates.
- All three access modes work on a test node, with tests confirming that the collector exports only agreed fields.
- Known fixtures produce expected basic reward calculations through Merkl.
- Payout-adapter tests confirm ledger settlement and prevent duplicate transfers on retry.
- TestNet funding tests demonstrate CIP-0112 reserve allocations, the custody cap, required approvals, and automated replenishment before the design proceeds to production.

### Milestone 2: MainNet Technical Delivery and Production Release

| Field            | Value                                                                                        |
| :--------------- | :------------------------------------------------------------------------------------------- |
| **Deadline**     | End of week 16 from written Committee grant approval                                         |
| **Focus**        | Complete the campaign UI, full reward flow, and production deployment                     |
| **Funding**      | 3,913,426.27 CC, approximately $266,700 (26.67%)                                             |
| **Value metric** | A funded MainNet campaign completes indexing, reward calculation, claims, and reconciliation |

#### Deliverables

- Production releases of the open-source Canton artifacts, all five reward methods, Merkl's campaign UI, campaign and allocation APIs, private reward reads, claim and automatic-payout paths, and both Standard Reward Payouts and Protected Reward Budget.
- Initial protocol integrations and reusable token-holding support, with documented access requirements and fixtures. The five-partner rollout continues through M3–M4.
- Independent security review of the Canton integration, including position mapping, reward-calculation integration, permissions, privacy, funding, and settlement, plus a separate review of Merkl's custody platform. Critical and high-severity findings are resolved before launch.
- End-to-end performance results against the M1 target, including validated limitations, plus monitoring, incident and recovery procedures, package identifiers, pinned dependencies, upgrade guidance, and production operating runbooks.

#### Acceptance

##### Ecosystem Validation

- Two external teams run funded TestNet campaigns through the campaign UI using data they control, from funding and indexing through calculation and payout. At least one demonstrates holding, lending, or liquidity rewards.
- An external operator reproduces deployment of the open-source components from the published instructions, and production operations are demonstrated using the runbooks.
- A MainNet campaign completes the production flow; applicant-controlled campaigns qualify for technical delivery but not adoption milestones.

##### Technical Validation

- Confirmed deposits, reward allocations, claims, remaining balances, and returned funds reconcile. No payment is treated as settled before ledger confirmation.
- MainNet tests demonstrate Merkl Flow withdrawal authorizations, API-supplied allocations, and automatic payouts using the required preapprovals and delegations. Private reward queries enforce party authorization. Configured eligibility checks reject ineligible claims and automatic payouts. Recovery tests cover signer unavailability, failed transfers, restarts, and duplicate requests; repeated claims and retries cannot duplicate credits or payouts. Claim-policy tests cover expiry, retained balances, and corrections.
- Funding tests enforce the cap across concurrent and pending releases, account for earlier unclaimed funds, and pause replenishment on discrepancies. Tests verify automated top-ups, sponsor pauses across distributions, claims, automatic payouts and replenishment, and rejection of unauthorized campaign administration and destinations. Cancellation and expiry preserve the documented treatment of unpaid rewards.
- Published tests verify position attribution, value conservation, and rejection of circular mappings and double counting, including pooled or receipt positions where integrated. Reward tests demonstrate all five methods and cover rounding, zero activity, caps, budget exhaustion, target-rate gaps, and stale-rate rejection.
- Replay and recovery tests include positions opened and closed between runs. Performance results identify hardware and software versions, distinguish claim requests from completed settlements, and report latency and traffic cost.
- Merkl provides at least 99.9% availability for the Canton distribution path from MainNet launch, with a public status endpoint.
- The independent review findings, remediation evidence, public packages, and operating documentation are available to the Committee.

### Milestone 3: Three Verified MainNet Adopters

| Field            | Value                                                      |
| :--------------- | :--------------------------------------------------------- |
| **Deadline**     | 8 months from written Committee grant approval    |
| **Focus**        | Establish sustained use by independent sponsors and venues |
| **Funding**      | 3,790,168.75 CC, approximately $258,300 (25.83%)           |
| **Value metric** | Three independent qualifying adopters in total             |

#### Deliverables

- Integration and campaign support for the first three qualifying adopters.
- An adoption report covering organizations, rewarded activities, eligible assets, funding, and rewards claimed by external users.

#### Acceptance

##### Ecosystem Validation

- Three independent organizations meet all common adoption conditions below.
- Report progress across holding, lending/borrowing, and liquidity programs, and across economically distinct assets and issuers.

##### Technical Validation

- Campaign versions, source coverage, calculation evidence, funding, and settled claims match the adopter's records. An authorized reviewer checks a sample allocation against campaign rules and the venue's data.

### Milestone 4: Five Verified MainNet Adopters

| Field            | Value                                                    |
| :--------------- | :------------------------------------------------------- |
| **Deadline**     | 13 months from written Committee grant approval |
| **Focus**        | Reach five independent adopters and report continued use |
| **Funding**      | 3,790,168.75 CC, approximately $258,300 (25.83%)         |
| **Value metric** | Five independent qualifying adopters in total            |

#### Deliverables

- Five live protocol or issuer integrations, onboarding support, and publication of reusable fixes.
- A final adoption report covering claimed rewards, integration effort, continued use, and any unmet targets.

#### Acceptance

##### Ecosystem Validation

- Five independent organizations meet the common adoption conditions, including the three counted at M3.
- Report progress toward continued use by three adopters: funded activity and external claims for 30 days after the first qualifying distribution, or a second qualifying campaign measured from after the first campaign qualifies.

##### Technical Validation

- The Committee verifies the complete adopter register, campaign and settlement evidence, independence, and privacy controls. Repeat campaigns do not count as new adopters.

### Milestone 5: Five Qualifying Featured App Adopters

| Field            | Value                                                                  |
| :--------------- | :--------------------------------------------------------------------- |
| **Deadline**     | 13 months from written Committee grant approval               |
| **Focus**        | Verify qualifying use through five Canton Featured Apps                |
| **Funding**      | 733,675.71 CC, approximately $50,000 (5.00%)                           |
| **Value metric** | Five independent qualifying adopters using five distinct Featured Apps |

#### Deliverables

- A report identifying the five adopters, their campaigns, and the applications' confirmed Featured App status.

#### Acceptance

##### Ecosystem Validation

- Five independent qualifying adopters use five distinct applications with confirmed Canton Featured App status. Adopters may also count toward M3–M4; M5 does not depend on those milestones being completed first.

##### Technical Validation

- The Committee verifies the common adoption evidence and Featured App status for all five. Payment is made once upon acceptance.

## Acceptance Criteria

The Tech & Ops Committee evaluates the deliverables, working deployments, operating documentation, and milestone metrics above.

The Canton components must be publicly available under Apache 2.0. Source visibility, privacy boundaries, supported dependencies, indexing coverage, and custody responsibilities must be documented. Claims must reconcile to confirmed payments, and the open-source ingestion pipeline must be reproducible from its recorded inputs.

### Common Conditions for MainNet Adoption (M3–M5)

**Qualifying adoption:** Each adopter must be independent of both R13N Labs and Merkl, and of other counted adopters. It must use the published Canton components with Merkl's service and run a funded MainNet campaign for at least 30 days, completing two finalized reward distribution cycles with claims by at least 10 distinct external users. Each counted Featured App must be operated by a distinct organization.

**Distinct assets:** Identify assets by issuer and instrument. Wrapped, receipt, or renamed versions of the same asset do not count separately, nor does using different reward tokens.

**Evidence:** Provide ownership/control attestations supported by records, software versions, campaign and asset identifiers, operating dates, funding, finalized distributions, confirmed claims, and recipient counts. Private evidence may be reviewed confidentially; public reports disclose authorized aggregates only.

**Reporting:** Report funded and claimed rewards, active campaigns, recipient activity, eligible balances, asset and activity diversity, and continued use. Diversity, continued use, and TVL are reporting measures rather than additional payment requirements.

**Payments:** The joint applicants claim each milestone once, after Committee acceptance: M3 at three cumulative qualifying adopters, M4 at five, and M5 at five qualifying Featured App adopters. There are no separate payments for reaching one, two, or four adopters, or for signatures and access grants alone.

**Adoption deadlines:** All qualifying activity and the complete evidence package must be finished and submitted by the applicable 8- or 13-month deadline.

## Funding

**The maximum request is 14,673,514.31 CC, approximately $1,000,000: 6,359,501.10 CC ($433,400) for technical delivery and 8,314,013.21 CC ($566,600) conditional on verified MainNet adoption.**

The grant funds a collaboration between R13N Labs and Merkl to deliver the Canton Reward Engine, including engineering, integration, security review, documentation, partner onboarding, and adoption verification. R13N focuses on Canton-native data access, indexing, funding contracts, and the payout adapter. Merkl connects these components to its existing reward engine and distribution systems, provides the campaign and claim interfaces, and supports protocol integrations and campaign adoption.

### Payment Breakdown by Milestone

| ID        | Description                           |         CC amount | USD at reference price | Share of total | Trigger                                                        |
| :-------- | :------------------------------------ | ----------------: | ---------------------: | -------------: | :------------------------------------------------------------- |
| **M1**    | TestNet infrastructure and basic calculations |      2,446,074.83 |               $166,700 |         16.67% | TestNet infrastructure and basic calculations validated              |
| **M2**    | MainNet technical delivery            |      3,913,426.27 |               $266,700 |         26.67% | Production release, review, and operational readiness accepted |
| **M3**    | Three MainNet adopters in total       |      3,790,168.75 |               $258,300 |         25.83% | Three cumulative qualifying adopters verified                  |
| **M4**    | Five MainNet adopters in total        |      3,790,168.75 |               $258,300 |         25.83% | Five cumulative qualifying adopters verified                   |
| **M5**    | Five qualifying Featured App adopters |        733,675.71 |                $50,000 |          5.00% | Five qualifying Featured App adopters verified                 |
| **Total** | **Maximum grant**                     | **14,673,514.31** |         **$1,000,000** |       **100%** | **All delivery and adoption milestones accepted**              |

CC amounts use the [CoinGecko Canton quote](https://www.coingecko.com/en/coins/canton) of **$0.06815 per CC**, checked on 7 December 2026. USD values are reference equivalents.

### Release Conditions and Budget Risk

Each milestone requires completed deliverables or qualifying adoption and a complete evidence package submitted by its deadline. If these conditions are not met, the unearned allocation returns to the Development Fund pool unless the Committee agrees an extension in writing. Changes to scope, schedule, or CC amounts require written Committee agreement explaining the effect on unearned milestones.

Merkl operates the service and maintains the Canton adapter, indexer, and integrations for at least 36 months from Canton MainNet launch, funded by sponsor fees and its existing business. Standard fees are **3% maintenance** and **0.5% on airdrops**, disclosed before funding and potentially reduced for committed usage.

## Co-Marketing

Merkl and R13N Labs will coordinate with the Canton Foundation on:

- A joint launch announcement, architecture article, and public walkthrough.
- Canton campaign discovery through Merkl's application, APIs, and communications.
- Partner case studies and evidence-backed updates against M3–M5, including adoption shortfalls.
- Public integration documentation, developer sessions, and onboarding support.

## Motivation

The reward engine helps teams on Canton put their incentive budgets to work. [Merkl's proposal](https://github.com/AngleProtocol/canton-dev-fund/blob/85d555b7609d2cdfe9033dd0d6f2cb697a1e7774/proposals/2026-09-Merkl-canton-incentive-distribution.md#canton-has-no-incentive-layer-but-its-tokenomics-guarantee-it-needs-one) identifies six teams using or developing their own reward programs, from manual distributions to points systems.

### What the Canton Reward Engine Enables

Reward programs help issuers and venues acquire users and retain liquidity while controlling incentive costs. Running a campaign means defining and measuring rewarded activity, calculating and checking each user's rewards, holding and distributing funds, and accounting for unclaimed balances.

A shared service avoids each venue rebuilding these systems and gives sponsors and users consistent accounting and claim processes. Sponsors can use the engine to:

- Grow an asset's use across lending and liquidity venues through coordinated campaigns.
- Subsidize borrowing costs or fund the gap between a venue's existing yield and a target rate.
- Redistribute CC earned by Featured Apps to their users.
- Distribute yield, dividends, and coupons to tokenized-asset holders.

Once a venue's data is connected, sponsors can launch further campaigns through the same integration.

### Optional Campaign Analytics

Trading venues may use [Canton Venues (#778)](https://github.com/canton-foundation/canton-dev-fund/pull/778) to assess incentive spend by comparing execution prices, liquidity depth, and volume before, during, and after campaigns, independently of reward calculation and distribution.

### Demand and Initial Adoption Pipeline

The initial pipeline includes public endorsements and [requests and introductions reported by Merkl](https://github.com/canton-foundation/canton-dev-fund/pull/806). Participation in the joint design will be confirmed during onboarding.

| Organization                                                                                          | Stated need or involvement                                                                                                      |
| :---------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------ |
| [Cashen](https://github.com/canton-foundation/canton-dev-fund/pull/672#issuecomment-5486785815)       | Public design and adoption partner support; lending, liquidity, target-rate subsidies, and sustained participation.             |
| [Edel Finance](https://github.com/canton-foundation/canton-dev-fund/pull/672#issuecomment-5489891374) | Existing Merkl Ethereum customer that requested Canton support and publicly offered to validate lending and trading incentives. |
| [BitSafe](https://github.com/canton-foundation/canton-dev-fund/pull/672#issuecomment-5605652188)      | Public support and interest in CBTC holding, liquidity, lending, and trading campaigns.                                         |
| [Preo](https://github.com/canton-foundation/canton-dev-fund/pull/672#issuecomment-5490681906)         | Public support for directing pUSD-related yield toward borrowing and liquidity, including target-rate subsidies.                |
| Minted                                                                                                | Requested Canton support to use CC growth budgets for reward campaigns.                                                         |
| [Alpend](https://alpend.com/)                                                                                                | Prospective money-market integration introduced through the Foundation.                                                         |

### Why Merkl and R13N Labs

**Merkl** has distributed over $1.8B to more than 5 million wallets for customers including Aave, Morpho, Uniswap, Ethena, Coinbase, and Robinhood. It brings an established reward platform and experience integrating EVM and non-EVM networks. [Merkl](https://merkl.xyz/)

**R13N Labs** is a DeFi R&D team covering smart contracts, full-stack engineering, quantitative finance, and protocol growth. It has contributed to applications with cumulative TVL of approximately $1.1B and built developer tools across Hyperliquid, Filecoin, Ethereum, Stellar, Circle, and Starknet. Its work includes derivatives, credit markets, vaults, incentive design, and a Canton-track win at ETHGlobal New York 2026.

## Rationale

The architecture uses Canton for data permissions, protected funding, and settlement. Merkl's reward engine calculates rewards; Merkl Flow maintains balances and handles claims and payouts.

Reward logic runs offchain so it can evolve, be versioned, and be corrected without requiring Daml package upgrades. Recorded inputs, checkpoints, campaign rules, and calculation versions let authorized reviewers trace allocations back to the venue’s data.

Standard transfers let users claim through existing wallets. Protected reserves and capped top-ups limit how much funding Merkl holds at once.

Venues choose what data to share. The open-source indexer, integration contracts, and payout adapter let other Canton applications reuse the infrastructure.
