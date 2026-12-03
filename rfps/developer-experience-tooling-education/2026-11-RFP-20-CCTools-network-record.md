# CCTools Network Record: a public daily record of Canton activity, network-wide and per application

## Development Fund Proposal

**Organization:** CCTools  
**Author / Primary Contact:** João Matheus (Scoutr), GitHub `0xScoutr`  
**Status:** Submitted  
**Created:** 2026-11-09  
**Proposal Type:** RFP-aligned  
**RFP / Roadmap Area:** RFP 20 (rfp-20), Indexers: network-wide and application-level visibility. Developer Experience, Tooling & Education.  
**Champion:** `Needs Champion`  
**Total Funding Request:** 2,360,000 CC (US$200,000 at 11.8 CC per US dollar, rounded from US$0.08487, the 30-day mean of the Super Validators' voted CC/USD price to 2026-11-29). 467,280 CC is for work already built. 1,125,720 CC, including half of Milestone 1, pays only on verified outside use.  
**Project Duration:** 15 months  
**Label:** tokenomics  

---

## Abstract

In the 30 days to 2026-11-22, featured applications were allotted between 51.7% and 58.9% of each day's scheduled Canton Coin issuance, yet explorers show what each earned over windows of 30 or 31 days, and longer histories sit behind paid keys. We know of no keyless, licensed daily file of what each application earned and was credited with, and no open, reconciled series of the network's burn on traffic.

CCTools already publishes the network half: one row per UTC day since 2026-03-26 (Milestone 2 extends its round and snapshot series back to 2024-06-26), keyless, CC BY 4.0, with the source of every value, gap reasons, revisions and a public verifier.

This proposal pays for that work and funds the per-application half: rewards, attributed traffic and transactions per featured application, validator rewards per validator party, and traffic purchases per node with the network's traffic burn, reconciled per round and checked across Super Validator operators. It also shows each application's rewards under both methods through the CIP-0104 switch, and maintains the record for 12 months.

---

## Specification

### 1. Objective

A public daily record of Canton activity, network-wide and per application.

It is one outcome: the per-application reward series split the network's featured-app issuance by application, and one per-round reconciliation checks both. For every day from 2026-06-12, the files say what each featured application and validator party earned, from the coupons and markers that issuance is based on, and how much CC the network burned on traffic. From the first full UTC day under the amended CIP-0104 calculation (the effective date: 2026-12-09 if the DSO vote that closes on 2026-12-08 sets it to take effect at 15:00 UTC that day, as proposed), they also say how much traffic was attributed to each application; until the switch, that attribution is the basis of what an application would earn under the new method, not of what it was allotted. Every value names its source and method, is checked against round totals wherever Scan states one, and survives Scan's pruning.

**Non-goals:** a query engine, a dashboard or CCTools' own pages; per-user activity profiles beyond what Scan publishes; volume, users or TVL per application; applications without a featured-app right; per-application history before June 2026; the preview activity records Scan served before the amended calculation took effect.

### 2. Implementation Mechanics

#### 2.1 Delivered: the network record (Milestone 1, retroactive)

**The record.** 243 final days, 2026-03-26 to 2026-11-23, in 20 series: eight round and snapshot series (rounds, the Super Validators' voted reference price, Super Validators and their voting threshold, featured-app rights and validator licenses) from 2026-03-26; supply from 2026-09-02; issuance by category and reward coupons from 2026-10-01. The issuance and coupon days before 2026-10-01 were filled from the `StartIssuing` exercises captured from Scan's update history, published as 1,860 revisions on 2026-11-24. On that day 351 of the 4,860 values (7%) were empty, each with a reason, mostly supply before 2026-09-02, and every series was filled on every day since 2026-10-01. CCTools has also captured the network's daily ACS state for every day from 2024-06-26; Milestone 2 brings those days into the record.

Files: [daily.csv](https://api.cctools.network/api/open/network-record/v1/daily.csv) and [daily.json](https://api.cctools.network/api/open/network-record/v1/daily.json), one row per day; [values.csv](https://api.cctools.network/api/open/network-record/v1/values.csv) and [days/2026-11-12.json](https://api.cctools.network/api/open/network-record/v1/days/2026-11-12.json), each value with its host and method; [gaps.csv](https://api.cctools.network/api/open/network-record/v1/gaps.csv); [revisions.csv](https://api.cctools.network/api/open/network-record/v1/revisions.csv); [methodology.json](https://api.cctools.network/api/open/network-record/v1/methodology.json), [datapackage.json](https://api.cctools.network/api/open/network-record/v1/datapackage.json) and [status.json](https://api.cctools.network/api/open/network-record/v1/status.json), with freshness and sha256.

**How a day is made.** Collectors capture each round's `StartIssuing` exercise every five minutes and the supply every 15 minutes. A value that fails a sanity gate is held, and a final value changes only through a logged revision. Since 2026-11-07 the record reads Super Validators' Scans first, with an automatic fallback to the public proxy `api.cantonnodes.com`. Every value names the host that served it, so a day that needed the fallback says so.

**The verifier.** `verify` checks each file against its sha256, re-renders it and re-derives every series except supply from Scan with the collector's own code; on 2026-11-06 it re-derived 2026-11-04 through the public proxy with 18 series equal. The code is public under Apache-2.0 at [github.com/0xScoutr/cctools-network-record](https://github.com/0xScoutr/cctools-network-record), and its daily check (file hashes and re-render) passed every day from 2026-11-14 to 2026-11-23. From 2026-11-24 it failed on one file: the re-render of revisions.csv ordered rows that share a second differently from the published file. The fix (d758e2e) is in the repository and in production since 2026-11-27; the daily check passed again on 2026-11-28.

#### 2.2 Per-application series (Milestone 2)

**The reader.** Scan's `POST /v0/events` returns each confirmation request's verdict and traffic and, since June 2026, CIP-0104 activity records with the traffic bytes attributed to each featured-application provider, plus the DSO-visible update. The reader has run since 2026-11-10 against Super Validators' Scans only, within a strict request budget. On 2026-12-03 it held every day from 2026-06-12 to 2026-12-02.

**What is kept.** A stripped copy that can rebuild a day after Scan prunes it. Informees, submitting parties, confirmers, observers and marker beneficiaries are never stored. The submitting participant of each request (Mediator metadata) and per-node request rows are kept but never published; the files carry traffic purchases per member node, with the party that paid.

**The series** (schema 1.1, additive on the same `/v1/` path): app rewards and activity markers per provider (`apps/rewards.csv`), from `AppRewardCoupon` and `FeaturedAppActivityMarker` and, after the CIP-0104 switch (Milestone 3), from the DSO's one coupon per provider and round above the coupon threshold, as scheduled issuance in CC, not minted CC; validator rewards per party (`validators/rewards.csv`), from each `ValidatorRewardCoupon` by the party it names and its round, as scheduled issuance in CC, not minted CC, with one method before and after the switch, since CIP-0104 leaves validator rewards unchanged; attributed traffic and transactions per provider (`apps/traffic.csv`), from the activity records Scan serves from the effective date, with traffic at list price (US$60 per MB on 2026-11-23), labelled "CIP-0104 attributed traffic per application, at list price", because the submitting node pays for traffic; traffic purchases per node (`nodes/purchases.csv`), from `AmuletRules_BuyMemberTraffic` and the purchase path Splice 0.10.0 adds, with the paying party; and `traffic_burn_cc` and `active_featured_apps` in `daily.csv`. `apps/daily.csv` joins rewards and, from that date, attributed traffic per provider and day, with rewards per MB of attributed traffic; providers are listed by party id and named only from public sources.

**Reconciliation.** A day is final only when its rounds reconcile: before the switch, provider coupons must equal each round's `totalFeaturedAppRewardCoupons`; validator coupons must equal each round's `totalValidatorRewardCoupons`, before and after the switch; and attributed bytes are compared with the Super Validators' reward-accounting totals where our validator can read them. A day that does not reconcile stays provisional and raises an alarm.

**History.** The reward series per application and per validator party start on 2026-06-12, where the reader's capture begins, from each round's coupons and markers. The activity records Scan served before the amended calculation took effect were a preview: they are to be considered incorrect and may be removed from Scan, so they are not published, and the attributed traffic series start on the first full UTC day under the amended calculation (the effective date). The CIP-0104 switch is targeted for February 2027, subject to Tokenomics Committee approval; both reward methods, side by side through the switch, are Milestone 3 (2.4).

**Network history.** The eight round and snapshot series extend back to 2024-06-26 from the captured state, with first round and round count derived from each day's last round, and traffic purchases per node and the network's traffic burn are derived from its per-member traffic totals where it allows. Each value names its method, and any day that cannot be read or derived carries a gap reason, never an estimate.

Each new series gets a row in `methodology.json`, and `verify` and the public repository are extended to cover it.

#### 2.3 Checked across operators (every final day, from Milestone 2)

For each day the record also reads the round inputs, the snapshot series and a sample of activity records from a second Super Validator operator, and compares them exactly. A host behind on the snapshot is `lagging` and retried; a real difference is held under `sources_disagree` and logged in public, never averaged. Every final day carries `scan_agreement` (`single` or `cross`, which needs two different operators, never the public proxy), and `freshness.csv` records when each day became final.

#### 2.4 The CIP-0104 switch, side by side (Milestone 3)

For every round from the effective date until the switch, `apps/switch.csv` lists, per featured application, the reward it was allotted under the current marker-based method next to the allowance it would get under the amended method, computed from the stored activity records with CIP-0104's formula, and the difference. Each round our validator reads is also compared with the Super Validators' dry run (an internal route kept about a week), and any difference is logged in public. Before the Tokenomics Committee votes on the switch, a public report shows how rewards would move, per application and in total. After the switch, the reward series move to the new method as a new method version, and the comparison closes with the last round before it.

#### 2.5 Upkeep (Milestone 4)

Compatibility with Splice releases, method versions when reward or fee rules change, issue triage, support for readers and a quarterly public report.

### 3. Architectural Alignment

RFP 20 asks four questions: the table answers the first three per series, and Privacy answers the fourth.

| Series | Data required | Class | If involved-party metadata stops being public |
|---|---|---|---|
| Network series, traffic purchases and burn | DSO round and rules contracts, `FeaturedAppRight`, `ValidatorLicense`, registry supply, `AmuletRules_BuyMemberTraffic`, member traffic totals in the ACS state | Publicly observable (DSO-visible) | Unaffected |
| App rewards, markers and active applications | `AppRewardCoupon`, `FeaturedAppActivityMarker`, `FeaturedAppRight` | Publicly observable (DSO-visible) | Unaffected. Markers end at the switch |
| Validator rewards per party | `ValidatorRewardCoupon` creates | Publicly observable (DSO-visible) | Unaffected |
| Attributed traffic per provider | CIP-0104 activity records on `/v0/events` | Publicly observable on Scan (CIP-0104 output), computed from Mediator data | Moves to per-round totals if Scan publishes them, or stops with a gap reason |
| Both methods per application (Milestone 3) | Coupons, markers and the activity records above; the Super Validators' dry run for comparison | Publicly observable, except the dry-run comparison (SV node internal route) | Moves with the attributed traffic series |
| Transactions per provider | The same records | Publicly observable on Scan (CIP-0104 output); depends on Mediator metadata | Fallback: the application's own signed daily count, labelled application-provided |

**Privacy.** Rows are per featured-application provider, a right granted by public Super Validator vote, per licensed validator party, or per node, with the party that paid for each traffic purchase. Coupons whose party holds no validator license are summed, not listed. Everything in the data files is already public on Scan, so there is no access tier; the usage file lists only the paths consumers choose for themselves; and an application-provided count is published only when the application signs it.

**Why the metadata-dependent series are in.** The activity records are intended: CIP-0104 (approved 2026-02-12, amended 2026-10-27) extends the Scan API to publish them, and its implementing grant (#107) runs the new rewards in dry-run mode for at least four weeks before paying on them, so that "explorers and app builders" can compare the results "to existing marker-based rewards". The record leads with the series that do not depend on them.

Three routes it reads are tagged internal (`/v0/migrations/last`, the reward-accounting totals and the dry-run batches); shape checks fail loudly rather than publish a wrong value.

### 4. Backward Compatibility

*No backward compatibility impact.* New series and files are additive under schema 1.x on the same `/v1/` path, and existing files keep their columns.

---

## Milestones and Deliverables

### Milestone 1: Delivered network record (retroactive)

- **Committed Date:** Half on approval; half on verified outside use of the network series.
- **Focus:** Recognize the network record, its verifier and the move to Super Validator Scans, delivered before this proposal.
- **Deliverables / Value Metrics:** The record in 2.1, published daily since 2026-09-30 with a row for every day since 2026-03-26, with its pipeline and verifier public under Apache-2.0; one outside team using the network series.
- **Conditions:** The record is published for every day up to approval and complete since 2026-10-01; the repository's daily check is green; a reviewer re-derives a day Scan still serves with one documented command, which reports PASSED or names the failing value.
- **Payment:** 169,920 CC on approval when the conditions above hold; 169,920 CC on the first outside use of the network series that meets the tests of Milestone 5 over any 90 days, by the end of Milestone 4, or it lapses and stays in the Fund. That consumer does not count for Milestone 5.

### Milestone 2: Per-application series

- **Committed Date:** 12 weeks after approval
- **Focus:** Publish what every featured application and validator party earned, and what each application was credited with, every day.
- **Deliverables / Value Metrics:** The series in 2.2; `scan_agreement` on every final day, the disagreement log and `freshness.csv` (2.3); the issuance and coupon series for the same days; the eight round and snapshot series back to 2024-06-26, with traffic purchases per node and network traffic burn from the same daily state; the verifier and reader public; a free, registered path for each consumer (optional for reading the files, required for a continuing output to count under Milestone 5) and a public daily usage file of which consumer paths read the files on which days; the design posted in the forum's Tokenomics category first, with every comment answered.
- **Acceptance tests:**
  - No gap after fixed dates: every day from 2026-10-01 to acceptance is final in the network series with no empty value; every day from 2026-06-12, where the reader's capture begins, is final and reconciled per round in the reward series per application and per validator party and in the ten issuance and coupon series; every day from the effective date is final in the attributed traffic series. A missing or unreconciled day is a defect, fixed through `revisions.csv`.
  - Every final day carries `scan_agreement`. In the 30 days before acceptance at least 27 are graded `cross` and the rest are `single` with a stated reason, and every disagreement is in the public log with its resolution.
  - History rebuilt from the captured state: the eight round and snapshot series are filled for at least 95% of the days from 2024-06-26 to 2026-03-25, and traffic purchases and traffic burn for at least 95% of the days from 2024-06-26 to 2026-06-11; the rest carry a gap reason.
  - A reviewer re-derives any day Scan still serves, for any application or validator party, with one documented command and no help from CCTools.
  - At least one featured-application team compares its own series with its records and posts the result in the milestone issue.
- **Payment:** 127,440 CC for the reader on approval if the capture then holds every day from 2026-06-12, otherwise with the rest; 405,920 CC on committee acceptance.

### Milestone 3: The CIP-0104 switch, side by side

- **Committed Date:** The report before the Committee's switch vote, even if that vote comes before approval; the rest 18 weeks after approval
- **Focus:** Show, per featured application and round, what the CIP-0104 switch changes, before and through it.
- **Deliverables / Value Metrics:** `apps/switch.csv` for every round from the effective date (2.4); the public report before the Tokenomics Committee's switch vote; the reward series on the new method after the switch.
- **Acceptance tests:**
  - Every round from the effective date to the switch, or to acceptance if the switch has not happened, is in `apps/switch.csv`, recomputable from the stored activity records, and every round our validator read is compared with the Super Validators' dry run, with any difference in the public log.
  - The report is posted in the forum's Tokenomics category and linked in the milestone issue before the Committee votes on the switch, or at acceptance if no vote has happened.
  - If the switch happened at least 30 days before acceptance, the reward series show 30 consecutive final days under the new method, reconciled per round where the round states a featured-app total; if not, the cutover ships under Milestone 4's rule for rule changes.
  - At least one featured-application team compares its rows with its own figures and posts the result in the milestone issue.

### Milestone 4: Twelve months of upkeep

- **Committed Date:** Quarterly for 12 months from Milestone 2 acceptance
- **Focus:** Keep the record true and on time as the network changes.
- **Deliverables / Value Metrics:** Compatibility updates, method versions, issue triage, support for readers, and one public report each quarter.
- **Acceptance tests, each quarter:**
  - At least 95% of the quarter's days are final by D+1 03:00 UTC, measured from `freshness.csv`.
  - Every empty value in a final row has a reason, and every change to a final value is in `revisions.csv`.
  - At least 90% of the quarter's final days are graded `cross`, and the rest are `single` with a stated reason.
  - A change to the network's reward or fee rules ships as a new method version within 30 days.
  - A quarter below the 95% line pays half its tranche, and the other half lapses.

### Milestone 5: Sustained outside use

- **Committed Date:** Each quarter, for the four quarters of Milestone 4
- **Focus:** Pay for use that lasts, not for delivery.
- **Deliverables / Value Metrics:** Outside organizations using the record each quarter, listed with their evidence in that quarter's Milestone 4 report.
- **Payment:** 24 tranches of 39,825 CC: one per qualifying consumer per quarter, up to six consumers a quarter. A consumer that qualifies in all four quarters releases 159,300 CC; one that stops after two releases 79,650 CC.
- **Use tests, for each consumer and quarter:**
  - An organization with no common ownership with CCTools uses files of the record (the network series, including their history back to 2024-06-26, or the per-application series), or the verifier on them, in an output others rely on: an application page or dashboard, its own reward or traffic reconciliation, or a report, paper or committee document.
  - The output shows or depends on values from the files, not only a link to them.
  - The output is shown by its public link, or by a statement signed by the consumer when it is private. A continuing output is live during the quarter and read the files on at least 30 distinct days of it, as the public usage file shows for the consumer's own path; a one-off output counts once, in the quarter it is published.
  - CCTools paid nothing for it, and it is not a term of a commercial agreement with CCTools.
  - Market feeds, including the DefiLlama adapters on CCTools' market endpoints, do not count, nor do copies of the files with no use of their values. Use by the Foundation or its committees releases one tranche in total.

A Milestone 5 tranche not earned in its quarter lapses at the end of that quarter and stays in the Fund. Milestone 1's second half, if its use is shown before approval, is paid on approval.

---

## Acceptance Criteria

The Tech & Ops Committee will evaluate completion based on:

- Deliverables completed as specified for each milestone
- Demonstrated functionality or operational readiness
- Documentation and knowledge transfer provided
- Alignment with stated value metrics

Project-specific conditions:

- Every test can be run outside CCTools from public code, files and the public proxy for days Scan still serves, except a consumer's signed statement and three checks on Super Validator routes open only to validators (the `cross` grade, the traffic reconciliation and the dry-run comparison).
- Each milestone's code is public when submitted, and each review named as a deliverable has taken place and is linked.
- More than half of the money for work still to build, and half of Milestone 1, pay only on outside use.

---

## Funding

**Total Funding Request:** 2,360,000 CC, fixed in CC. It was sized at US$200,000 and converted at 11.8 CC per US dollar, rounded from US$0.08487, the mean of the Super Validators' voted CC/USD price over the 30 days to 2026-11-29 (the record's `reference_price_usd`).

### Payment Breakdown by Milestone

| Milestone | CC | US$ at sizing | Trigger |
|---|---:|---:|---|
| 1. Delivered network record (retroactive) | 339,840 | 28,800 | Half on approval, when its conditions hold; half on first outside use |
| 2. Per-application series | 533,360 | 45,200 | Reader 127,440 CC on approval if its capture condition holds, or else with the rest; 405,920 CC on acceptance |
| 3. The CIP-0104 switch, side by side | 159,300 | 13,500 | Committee acceptance |
| 4. Upkeep, 12 months | 371,700 (92,925 a quarter) | 31,500 (7,875 a quarter) | Quarterly, in arrears |
| **Milestones 1 to 4** | **1,404,200** | **119,000** | |
| 5. Sustained outside use | 955,800 (39,825 per consumer per quarter, up to 6 a quarter for 4 quarters) | 81,000 | Per qualifying consumer, each quarter |
| **Total** | **2,360,000** | **200,000** | |

Built work: 467,280 CC (US$39,600), Milestone 1 and the reader. Still to build: 1,892,720 CC (US$160,400), of which 955,800 CC is Milestone 5.

### Cost basis

Hours are priced at US$130, Canton Index's blended rate (#319), as contractor-equivalent estimates. Milestone 1's US$28,800 is 222 hours, the low end of the 220 to 340 estimated; the reader's US$10,800 is 83 hours, within its 60 to 100. Paying delivered work on approval has precedent in Noders ([#38](https://github.com/canton-foundation/canton-dev-fund/pull/38)) and Digital Asset's Contract Keys proposal ([#75](https://github.com/canton-foundation/canton-dev-fund/pull/75)).

The rest of Milestones 2 to 4 is estimated at 816 to 1,298 hours: 376 to 638 for Milestone 2, including network history back to 2024 (40 to 70) and the check across operators (120 to 200), with the comparison of both methods moved out; 140 to 240 for Milestone 3, which computes each application's allowance under the amended method, compares it with the dry run, reports before the vote and moves the series at the switch; and 300 to 420 for upkeep. US$79,400 pays about 611 hours at US$130, 58% of the 1,057-hour midpoint and 75% of the low estimate; CCTools carries the rest and all infrastructure. Milestone 5 stays below the 260,000 CC per adopter that Canton Venues ([#778](https://github.com/canton-foundation/canton-dev-fund/pull/778), open) asks since its 2026-11-24 revision; Kaiko's approved Data Standard proposal ([#113](https://github.com/canton-foundation/canton-dev-fund/pull/113)) pays 100,000 CC per client once at go-live, about US$15,558 at the Super Validators' voted price on its merge date; here a consumer releases at most 159,300 CC, US$13,500 at sizing, and only if its use lasts four quarters.

### Volatility Stipulation

The project runs longer than 6 months. The grant is in fixed Canton Coin and is re-evaluated at the 6-month mark without rebasing delivery milestones. Only tranches not yet minted 9 months after approval may be renegotiated, by mutual agreement with the Committee, if the CC/USD price has moved significantly.

---

## Co-Marketing

Upon release, the implementing entity will collaborate with the Foundation on:

- Announcement coordination
- A technical post on how a per-application day is built, reconciled and checked
- Developer and ecosystem promotion through the forum's SIG categories

---

## Motivation

**Half the issuance, no open file per application.** About half of each day's issuance goes to featured applications (147 rights in force on 2026-11-22), and #107 names the need: to let app providers "track the source of their rewards in each round".

**Short or closed history.** The Tie shows app rewards per party over 30 days and CCView's featured-app API 31 days per query; longer histories need paid keys, and Noves labels its per-application burn splits estimates.

**A closing window.** The pruning tracker ([splice#6248](https://github.com/canton-network/splice/issues/6248)) targets update history pruning on MainNet for 2026-12-07 and requires it by 2027-01-31, and per-round reward accounting is already kept only about a week. After that, an old day is checkable only where someone kept the inputs, or through the bulk history API, which is pre-alpha.

**Missing burn.** Traffic purchases were 94.8% of all CC burned from 2025-05-14 to 2025-08-14 (CIP-0078), which then removed transfer fees; a traffic burn series back to 2024-06-26 is part of Milestone 2.

**Who benefits.** Featured-app rights holders, validator operators, the Foundation and its committees, researchers, and explorers that can read the files instead of rebuilding them. We aim for six outside organizations using the record each quarter.

---

## Rationale

**Why a record.** A dashboard or query engine leaves the definitions to each reader; a record publishes one set of definitions, the source of each value and a way to check it. Scan runs only inside a Super Validator node, so the record reads it rather than extending it, and would reconcile against per-application aggregates if Scan adds them. A keyed feed cannot be republished, so nobody could check it.

**Relationship to grant 1.** Grant 1 ([#159](https://github.com/canton-foundation/canton-dev-fund/pull/159), merged 2026-04-15, 500,000 CC, all three milestones paid) funded the CCTools product, including featured-app pages (its Milestone 1) and the `cctools.network/network` page with its asset tracker (its last milestone, delivered on 2026-09-10, [#221](https://github.com/canton-foundation/canton-dev-fund/issues/221)). As delivered under grant 1, those pages showed lifetime totals, with no daily series, file, method or verifier; the record's day pages were added to /network later, from code first written on 2026-09-25, after that delivery. CIP-0104 data exists on Scan only since June 2026, and RFP 20 was published on 2026-08-25.

| Work | What it does | How this differs |
|---|---|---|
| Traffic-Based App Rewards ([#107](https://github.com/canton-foundation/canton-dev-fund/pull/107)) | Computes CIP-0104 rewards and publishes activity records | Publishes the outcome per application and day, and both methods side by side through the switch |
| User-paid traffic accounting ([#527](https://github.com/canton-foundation/canton-dev-fund/pull/527)) | Node-local traffic accounting | Public network data only; complementary |
| Canton Index ([#319](https://github.com/canton-foundation/canton-dev-fund/pull/319)) | A query engine a team deploys; a Scan connector is planned for its separately funded Phase 2 | A published dataset with fixed definitions and a verifier, which Phase 2 could check against |
| Explorers: CCView, The Tie, CC Space, Loop Data, Noves | Short per-application views; longer histories behind paid keys | Keyless daily files with provenance, which they can consume |

---

## Team

We delivered grant 1, with all three milestones paid, and run the record pipeline, the per-application reader, our own MainNet validator (onboarded 2026-10-02) and a public API in production. DefiLlama's adapters for Temple, Alpend, Tradecraft and Ibex read our keyless market feeds, which republish each protocol's own data.

| Role | Who |
|---|---|
| Technical lead, pipeline and validator operations | João Matheus (Scoutr), founder |
| Head of Data, second maintainer of the record | Lari |
| Curators, CCTools application directory | Erick, Rhulyo |
| Social and community moderation | Avocado |
| Support and community moderation | Jove |

---

## Sustainability

CCTools runs and pays for the record after the grant from its paid data products, sold on freshness and support, never on access to the daily facts, so the daily files stay free and keyless. A runnable example, a daily check and a second maintainer, Lari, keep it from depending on one person. If CCTools stops, the data is CC BY 4.0, the code is Apache-2.0, and we will hand the repository to the Foundation or a designee on request.

---

## Licensing

- **Code** (pipeline, reader, verifier): Apache-2.0.
- **Published data and methodology:** CC BY 4.0, covering the daily aggregates CCTools derives, not the underlying Scan data.
- **Test fixtures** (recorded Scan answers) stay under the terms of the host that served them, as the repository's NOTICE states.

Canton is a registered trademark of Digital Asset (Switzerland) GmbH. Digital Asset is not affiliated with, and has not sponsored or endorsed, CCTools.
