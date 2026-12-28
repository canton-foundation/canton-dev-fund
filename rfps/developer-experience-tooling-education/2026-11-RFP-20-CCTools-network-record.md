# CCTools Network Record: a public daily record of Canton activity, open daily checks of reward issuance and shared metric definitions

## Development Fund Proposal

| Field | Details |
|---|---|
| **Author** | Scoutr, GitHub `0xScoutr` |
| **Organization** | CCTools |
| **RFP** | RFP 20 (rfp-20), Indexers: network-wide visibility (Developer Experience, Tooling & Education) |
| **Champion** | Needs Champion |
| **Total Funding Request** | 1,311,540 CC, fixed in CC (about US$97,300 at US$0.07416, the 30-day mean of the Super Validators' voted CC/USD price to 2026-12-14). 339,840 CC is for work already built. 935,120 CC (71%), including half of Milestone 1 and the repeat-use part of each upkeep quarter, pays only on written use or adoption by a named party outside CCTools. |
| **Project Duration** | 12 months |
| **Status** | Submitted |
| **PR** | [#1119](https://github.com/canton-foundation/canton-dev-fund/pull/1119) |
| **Created** | 2026-11-09 |
| **Approved** | |
| **Label** | tokenomics |

---

## Abstract

Two parts of Canton Coin issuance are split among their recipients by decisions made off-ledger. Super Validator rewards, 19% of each day's issuance in the 30 days to 2026-12-14 (the record's daily.csv), reach their beneficiaries through coupons each node creates from its own configuration; the Daml model checks the node's total, not the split, and CIP draft [#273](https://github.com/canton-foundation/cips/pull/273) notes that each node "can arbitrarily change the distribution of its reward allocation every round". Featured-application rewards, 55% of issuance in the same days (the record's daily.csv), are targeted to move in February 2027, subject to the go-live vote, to CIP-0104 allowances the Super Validators compute off-ledger, now in a dry run that the Featured Application Accountability Committee (FAAC) and app providers are studying. We know of no open, daily check of either.

CCTools already publishes the network record: one row per UTC day since 2026-03-26, keyless, CC BY 4.0, with the source of every value, gap reasons, revisions and a public verifier.

This proposal pays for that record and funds two open daily checks: whether each Super Validator node created the reward coupons the approved configuration says it should, ghost (escrow) parties included, read from DSO contracts and the public configuration, and later against the on-ledger assignments of Dev Fund [#777](https://github.com/canton-foundation/canton-dev-fund/pull/777); and an open recompute of CIP-0104 app reward allowances for the FAAC, from the DSO's reward batches and, where Scan serves them, CIP-0104's activity records, during the dry run and after the switch. Each check's milestone pays only on written use by a named consumer. The record and both checks are maintained for 12 months, and part of each upkeep quarter pays only while a named consumer keeps using the files.

It also funds shared definitions for the network counts and for featured-application activity under CIP-0104 (which featured applications are live, how many transactions each drives, how much CC its traffic burns), with a conformance kit any publisher can run on its own numbers. That milestone pays only once the Foundation, one of its committees or Digital Asset, or two independent publishers, adopt the definitions in writing.

The first version's per-application marker series and side-by-side comparison are removed, since with traffic-based app rewards coming markers are not going to be useful, and so are its validator rewards per validator party and traffic purchases per node.

---

## Specification

### 1. Objective

Make the numbers published about Canton's issuance and activity checkable against one open method: a public daily record of Canton activity, open daily checks of the two parts of Canton Coin issuance whose split is decided off-ledger, and shared definitions that any publisher can test its own numbers against.

It is one outcome, numbers about Canton's issuance and activity that anyone can rerun: the record publishes each day's round totals, Super Validator and featured-application issuance among them; the two checks test, round by round, how those totals reach their recipients; and Milestone 5 turns the record's own published method into shared definitions, so that other publishers' counts and per-application figures can be tested the same way. The Super Validator coupon check compares the coupons each node created with the approved configuration, and later with the on-ledger assignments; the CIP-0104 recompute compares the allowances the Super Validators confirm with CIP-0104's computation and, after the switch, follows them to the coupons the DSO creates. A difference is a question for the operator, the computation or the publisher, never a finding about anyone. Every value names its source and method, is kept after Scan's online history is pruned, and can be rerun with public code while Scan serves the day.

**Non-goals:** a query engine, a dashboard or CCTools' own pages; per-user activity profiles; the first version's per-application series from markers, its validator rewards per validator party and its traffic purchases per node; a daily per-application series as a funded output (Milestone 5 defines the per-application metrics and publishes reference values for its test days only; after the switch the DSO creates one coupon per provider and round, which any explorer can list, and node-local tables per Featured App team are proposed separately in [#1365](https://github.com/canton-foundation/canton-dev-fund/pull/1365)); new definitions of CC supply, burn, issuance and net emission (the record's published definitions stand, and [#1360](https://github.com/canton-foundation/canton-dev-fund/pull/1360) proposes a definition set for them); per-provider allowances appear only as rows of the CIP-0104 recompute; volume, users or TVL per application; judging Super Validators or applications; the preview activity records Scan served before the amended calculation took effect.

### 2. Implementation Mechanics

#### 2.1 Delivered: the network record (Milestone 1, retroactive)

**The record.** 270 final days, 2026-03-26 to 2026-12-20, in 21 series: eight round and snapshot series (rounds, the Super Validators' voted reference price, Super Validators and their voting threshold, featured-app rights and validator licenses) from 2026-03-26; supply from 2026-09-02; issuance by category and reward coupons from 2026-10-01; and, since schema 1.1.0, featured-asset reward issuance, which the rounds carry from 2026-12-01 14:00 UTC and which has been 0 in every round to 2026-12-20. The issuance and coupon days before 2026-10-01 were filled from the `StartIssuing` exercises captured from Scan's update history, published as 1,860 revisions on 2026-11-24, and three days whose rounds had been missed (2026-04-01, 2026-04-22 and 2026-05-12) as 33 revisions on 2026-12-21; supply and its daily change before 2026-09-02 were summed from end-of-day ACS snapshots as the token registry sums them, published as 321 revisions on 2026-12-19. On 2026-12-21 none of the 5,670 values was empty, and every gap logged in gaps.csv is resolved.

Files: [daily.csv](https://api.cctools.network/api/open/network-record/v1/daily.csv) and [daily.json](https://api.cctools.network/api/open/network-record/v1/daily.json), one row per day; [values.csv](https://api.cctools.network/api/open/network-record/v1/values.csv) and [days/2026-11-12.json](https://api.cctools.network/api/open/network-record/v1/days/2026-11-12.json), each value with its host and method; [gaps.csv](https://api.cctools.network/api/open/network-record/v1/gaps.csv); [revisions.csv](https://api.cctools.network/api/open/network-record/v1/revisions.csv); [methodology.json](https://api.cctools.network/api/open/network-record/v1/methodology.json), [datapackage.json](https://api.cctools.network/api/open/network-record/v1/datapackage.json) and [status.json](https://api.cctools.network/api/open/network-record/v1/status.json), with freshness and sha256.

**How a day is made.** Collectors capture each round's `StartIssuing` exercise every five minutes and the supply every 15 minutes. A value that fails a sanity gate is held, and a final value changes only through a logged revision. Since 2026-11-07 the record reads Super Validators' Scans first, with an automatic fallback to the public proxy `api.cantonnodes.com`. Every value names the host that served it, so a day that needed the fallback says so.

**The verifier.** `verify` checks each file against its sha256, re-renders it and re-derives every series except supply from Scan with the collector's own code; on 2026-11-06 it re-derived 2026-11-04 through the public proxy with 18 series equal. The code is public under Apache-2.0 at [github.com/0xScoutr/cctools-network-record](https://github.com/0xScoutr/cctools-network-record), and its daily check (file hashes and re-render) passed every day from 2026-11-14 to 2026-11-23. From 2026-11-24 it failed on one file: the re-render of revisions.csv ordered rows that share a second differently from the published file. The fix (d758e2e) is in the repository and in production since 2026-11-27; every scheduled check from 2026-11-28 to 2026-12-20 passed.

**Network history.** Daily counts (Super Validators, voting threshold, validator licenses, featured-app rights, nodes with traffic) and the CC and dollars spent on traffic, for every UTC day from 2024-06-24, are already open in a separate file, [network-history/v1/daily.csv](https://api.cctools.network/api/open/network-history/v1/daily.csv), CC BY 4.0, and each round's issuance since 2026-03-26 in [round-issuance.csv](https://api.cctools.network/api/open/network-history/v1/round-issuance.csv). They are not part of this request.

**Consumers.** Any file can be read through a free, registered path per consumer, and a public daily usage file, [reads.csv](https://api.cctools.network/api/open/usage/v1/reads.csv), lists which registered paths read each family of files on which days; the first path, CCPedia's, was registered on 2026-12-22. A read count alone never qualifies a consumer.

#### 2.2 Super Validator reward coupon check (Milestone 2)

**The question.** For every round and Super Validator node: did the node create the `SvRewardCoupon`s that the approved configuration says it should, at its on-ledger weight, ghost (escrow) parties included? `DsoRules_ReceiveSvRewardCoupon` requires that a node's coupons add up to its weight and that it collects once per round; how it splits that weight among beneficiaries is left to the node.

**Inputs, all DSO-visible or public.** Each `SvRewardCoupon` the DSO creates (round, the node that created it, beneficiary, weight); each node's `svRewardWeight` in `DsoRules` and the `SRARC_UpdateSvRewardWeight` votes that change it; and the version of [approved-sv-id-values.yaml](https://github.com/canton-foundation/configs/blob/main/configs/MainNet/approved-sv-id-values.yaml) in force at each round, from the public canton-foundation/configs repository (13 nodes and 81 beneficiary entries, 27 of them flagged as ghost parties, at commit bba84989 of 2026-12-16).

**Expected split.** A port of Splice's own rule (`SvUtil.weightDistributionForSv`): the beneficiaries in configuration order, each capped at the weight that remains, the remainder to the node's own party, run at the node's on-ledger weight. Splice leaves out a beneficiary whose participant cannot receive its coupon, and its share goes first to beneficiaries after it that the cap had cut, then to the node's own party; the check classes that pattern as such, not as a difference.

**Output.** Per round and node, the expected and created weight of every beneficiary and one class: matches the version in force; matches an older version (the node has not applied a newer commit yet); matches only a later version (the node ran a change before the file showed it); a change approved but not yet in the file, as an announced Tokenomics Committee outcome, the node's operator or CF Operations shows, which the row names; a beneficiary left out, its share falling through; or a difference. Weights are written in the configuration's bps notation (2_0000 for a weight of 2), never as plain integers. The check also lists rounds a node skipped and whether each escrow coupon expired unclaimed, as CIP draft #273 expects, or was minted. New files go under the record's `/v1/` path (schema 1.x, additive), one row per round, node and beneficiary, and one per round and node with its class; a day is final once every round in it is classed.

**A difference is a question, not a finding.** The public file is approved intent and can lag a change the Tokenomics process approved. When a node shows a new kind of difference (a class of difference, as defined in the check's methodology, not published before for that node), its operator, CF Operations and the Tokenomics Committee are told and given seven days to answer; until then that node's rows for those rounds stay provisional. A difference the answer traces to an approved change is published in that class; any other is published with the answer, when one is given.

**Later: the on-ledger assignments.** When Super Validator weights move on-ledger (CIP draft [#273](https://github.com/canton-foundation/cips/pull/273), implemented under [#777](https://github.com/canton-foundation/canton-dev-fund/pull/777), first milestone [#930](https://github.com/canton-foundation/canton-dev-fund/issues/930), MainNet roll-out estimated for 2027-06-09), the check reads the on-ledger assignments instead of the file. The Daml model will then guarantee each assignment's weights, and CIP draft #273 says that "making sure that each such coupon actually gets created will not be enforced by the Daml model". So the check moves to that question, every assignment's coupons in every round, and, across the migration, that no beneficiary lost or doubled a round, as #777 requires ("Migration should not result in any loss or duplication of rewards").

The method has been run once, over the rounds of 2026-11-10 to 2026-12-09, from data CCTools already held and with no new Scan calls.

#### 2.3 Open CIP-0104 recompute for the FAAC (Milestone 3)

**The question.** Under [CIP-0104](https://github.com/canton-foundation/cips/blob/main/cip-0104/cip-0104.md) the Super Validators compute each provider's minting allowance off-ledger from traffic, agree on it on-ledger and, after the switch, the DSO creates one coupon per provider and round. Before the go-live vote, the FAAC and app providers will "study the data generated during the TBAR dry run" to decide whether rewards are computed as expected ([forum topic 9541](https://forum.canton.network/t/9541)). This check gives them an open, second computation from public data. Super Validators agreeing on a root hash shows they ran the same code on the same inputs; a computation written from CIP-0104's text tests whether that code computes what the CIP says. No one has asked for it yet: it is offered to the FAAC, the Tokenomics Committee and app providers.

**DSO checks, every round.** From DSO contracts alone, for every round from round 125071, opened on 2026-12-08 at 15:00 UTC: whether the round's `CalculateRewardsV2` reached a root hash and every `ProcessRewardsV2` batch under it was processed, or the round was left incomplete; the per-provider allowances in the batches against the round's app issuance and the coupon threshold; which providers the batches flag with a wrong vetting state (after the switch their coupons are created hidden from them); and, after the switch, whether each provider's `RewardCouponV2` was minted or expired unclaimed. CCTools already holds the per-provider allowances for every round from round 125071, read from Super Validators' reward-accounting routes; since 2026-12-19 the on-ledger confirmations are captured as each round is processed, and the rounds from 125071 to that date are being filled by a re-read of a Super Validator's Scan, running since 2026-12-20 and expected to finish before the end of December. The amended calculation applies to rounds opened at or after 2026-12-18 16:00 UTC ([MainNet configuration](https://github.com/canton-foundation/configs-runtime/commit/d6452f64)), round 126480 being the first; rows of earlier rounds are labelled as computed before the amendment.

**Formula step, where Scan serves the records.** Sums the activity records Scan publishes for each confirmation request under CIP-0104 into per-provider totals for the round, applies CIP-0104's computation (traffic price, `featuredAppRewardCap`, round allowance and threshold) with Daml decimal precision, and compares each result with the allowance in the batches. It starts at round 126480, the first under the amended calculation. Only per-provider sums per round are published.

**Across operators.** Each round's activity totals and root hash are read from two Super Validator operators' reward-accounting routes and compared with each other and with the on-ledger batches; a difference holds the round and is logged in public. Scan tags these routes internal and subject to change; if they change or close, this comparison stops with a gap reason.

**Output.** One file with a row per round (dry run or live, completion, totals and each check's result) and one with a row per round and provider (the confirmed allowance, the recomputed one where the formula step ran, and the difference), under the record's `/v1/` path; and a report before the go-live vote, posted in the forum's Tokenomics category. A dry-run row is labelled as the allowance the computation gives, never as a reward paid. A difference is a question for the computation, never a finding about an application.

#### 2.4 Checked across operators (from the first quarter of Milestone 4)

For each day the record also reads the round inputs and the snapshot series from a second Super Validator operator and compares them exactly, as the CIP-0104 recompute does for each round's totals. A host behind on the snapshot is `lagging` and retried; a real difference is held under `sources_disagree` and logged in public, never averaged. Every final day carries `scan_agreement` (`single` or `cross`, which needs two different operators, never the public proxy), and `freshness.csv` records when each day of each file became final.

#### 2.5 Upkeep (Milestone 4)

Compatibility with Splice releases, method versions when reward or fee rules change (the CIP-0104 switch and the move of Super Validator weights on-ledger among them), issue triage, support for readers and a quarterly public report, for the record and both checks. Each new file gets a row in `methodology.json`, counts in the usage file, and `verify` and the public repository cover it.

#### 2.6 Shared metric definitions and a conformance kit (Milestone 5)

**The question.** Explorers, data providers and the network's own posts publish different numbers for the same things (Motivation), and a reader cannot tell a difference of definition from an error. Under CIP-0104 the activity behind the ecosystem's per-application questions (which featured applications are live, how many transactions each drives, how much CC its traffic burns) is in Scan's activity records, and no shared definition exists for it.

**What version 1 defines.** Network counts: Super Validator nodes and the parties and beneficiaries behind them; validators, as licenses and as nodes that bought traffic in the day; featured applications, as rights, as providers with activity records in the day and as providers with an allowance in the day. Per-application metrics under CIP-0104, for featured applications, the only ones whose activity CIP-0104 records: a live featured application; transactions per application per day (confirmation requests that carry the provider's activity record, and how a request that carries several providers counts); traffic per application per day and the CC it represents at the round's traffic price, stated as an attribution, since validators buy and burn the traffic. Each definition gives its name, unit, UTC window, inputs (contract or record and Scan endpoint), computation, edge cases, what it leaves out and the RFP 20 data class of its inputs. CC supply, burn, issuance and net emission are not defined again: the record's definitions in `methodology.json` stand, and if [#1360](https://github.com/canton-foundation/canton-dev-fund/pull/1360) is funded, the kit maps them to its definition set.

**The conformance kit.** An Apache-2.0 command-line tool with its input shape, comparison and tolerance rules per metric, tests and documentation. A publisher exports its numbers for the test days in a documented CSV shape, and the kit compares each value with the reference value and reports it as equal, different (with the size of the difference) or not comparable, when the publisher declares another definition. It runs on the publisher's machine, sends nothing to CCTools, and its results are published only by the publisher that ran it.

**Reference values for test days.** At least 30 test days, chosen and published before their values are computed, across the CIP-0104 dry run and, if it has happened, after the switch, with at least 10 of them within the 30 days before submission. Each value names its inputs and is rerunnable from Scan with one command while Scan serves the day, and the inputs are kept after pruning, as the checks keep theirs. This is not a new daily series.

**Where the definitions live.** Drafted in the public repository, posted in the forum's Tokenomics category for comment and offered to the Tokenomics (Modeling & Monitoring) SIG as their home. A published definition never changes meaning: a change of meaning gets a new name, every reference value names the version it was computed under, and each version ships with a note, as in Canton Asset Data Feed ([#890](https://github.com/canton-foundation/canton-dev-fund/pull/890)). Version 1 is also offered to CADF's review group as a profile for its `recomputed` tier, if its process takes figures with no issuer.

### 3. Architectural Alignment

RFP 20 asks four questions: the table answers the first three per output, and Privacy answers the fourth.

| Output | Data required | Class | If involved-party metadata stops being public |
|---|---|---|---|
| Network record (Milestone 1) | DSO round and rules contracts, `StartIssuing` summaries, `FeaturedAppRight`, `ValidatorLicense`, registry supply | Publicly observable (DSO-visible) | Unaffected |
| Super Validator coupon check (Milestone 2) | `SvRewardCoupon` creates and their expiry or minting, `DsoRules` weights, `SRARC_UpdateSvRewardWeight` votes, rounds; the approved configuration in a public repository, later the on-ledger assignments | Publicly observable (DSO-visible), plus a public governance file | Unaffected |
| CIP-0104 recompute, DSO checks (Milestone 3) | `CalculateRewardsV2`, `ProcessRewardsV2` batches, round contracts and Amulet config; after the switch, `RewardCouponV2` | Publicly observable (DSO-visible) | Unaffected |
| CIP-0104 recompute, formula step (Milestone 3) | Per-request CIP-0104 activity records on Scan's events API, published only as per-provider sums per round | Publicly observable on Scan (CIP-0104 output), computed from Mediator data | That step stops with a gap reason; the DSO checks continue |
| Round inputs and snapshot series across operators (Milestone 4) | DSO round and rules contracts and snapshots, from two Super Validator Scans | Publicly observable (DSO-visible) | Unaffected |
| CIP-0104 round totals across operators (Milestone 3) | Per-round totals and root hash from two Super Validator operators' reward-accounting routes | Held by each Super Validator's Scan for about seven days, on internal Scan routes that the Super Validator serves without credentials to the IP addresses it allowlists (validator nodes) | Unaffected: round totals, no party data |
| Metric definitions and conformance kit (Milestone 5) | None: documents and code | Not applicable | Unaffected |
| Reference values, network counts (Milestone 5) | DSO round and rules contracts, `FeaturedAppRight`, `ValidatorLicense`, traffic purchases; CIP-0104 activity records for the count of providers with activity | Publicly observable (DSO-visible), and on Scan for the activity count | That count stops with a gap reason; the others are unaffected |
| Reference values, per-application metrics (Milestone 5) | Per-request CIP-0104 activity records on Scan's events API, published only as per-provider sums per test day | Publicly observable on Scan (CIP-0104 output), computed from Mediator data | Those metrics stop with a gap reason; the definitions and the network counts continue |

Every input of the record, of the Super Validator coupon check and of the DSO checks is a DSO contract (coupons, `DsoRules`, rounds, votes) or a public configuration file, and none depends on involved-party metadata. Two steps, the per-provider CIP-0104 formula and Milestone 5's per-application reference values, read the activity records CIP-0104 publishes; without them they stop with a gap reason and the rest of the work continues.

**Privacy.** Rows are per Super Validator node and beneficiary party, as the public configuration and the DSO's coupons already name them, or per featured-application provider, a right granted by public Super Validator vote. Nothing in the files names a party to a transaction other than Super Validator nodes, their configured beneficiaries and featured-application providers, and the formula step and Milestone 5 publish only per-provider sums per round or per test day. Everything in the files is already public on Scan or in the configuration repository, except per-round totals read from internal routes of Super Validators' Scans, which hold no party data, so there is no access tier and nothing to disclose selectively; the usage file lists only the paths consumers choose for themselves.

**What we keep.** To build the files, CCTools keeps on its own server, with no expiry, a copy of what Scan serves to anyone: the update history from 2024-06-24, with each Canton Coin transfer's sender, receiver and amount; from 2026-06-12, each confirmation request's verdict, submitting participant, traffic cost and CIP-0104 activity records; daily contract snapshots; and per-party and per-participant daily sums. It also keeps each round's totals, root hash and per-provider allowances as read from Super Validator operators' reward-accounting routes. The readers that build these files never keep an informee, observer, witness list, contact point or memo text; the copy is not published, and no file in this proposal uses the submitting participant. Separately, the CCTools site serves per-party views built from the same public Scan data, as other explorers do; this grant funds none of them.

**Why one step uses activity records.** They are intended: CIP-0104 extends the Scan API to make "the activity records themselves available", and its roll-out plan runs a dry run on MainNet first so that "the Tokenomics committee will make a final go-live decision" on that preview. The checks lead with what does not depend on them.

`/v0/migrations/last` and the reward-accounting routes (`/v0/internal/reward-accounting-process/...`) are tagged internal; shape checks fail loudly rather than publish a wrong value.

**Load on Super Validator nodes.** Our checks call only Scan's API, including Super Validator Scans' internal reward-accounting routes, and never send credentials; those routes are reachable only because each Super Validator's IP allowlist admits our validator node. They read from the Super Validator Scans and from a public Scan mirror. Each Super Validator Scan gets at most one request in flight from us, with a fixed floor of 2 seconds between two starts on the same host, and reads are spread across hosts. The first 429 from a host closes it to every caller for at least 1 hour (then 6, then 24), and any other failure takes it out of rotation for 60 seconds; a failed call is never repeated on that host, and the read moves to another host or to the next run. Nothing writes to Super Validator nodes or holds a connection open on them.

### 4. Backward Compatibility

*No backward compatibility impact.* New files are additive under schema 1.x on the same `/v1/` path, and existing files keep their columns.

---

## Milestones and Deliverables

### Milestone 1: Delivered network record (retroactive)

- **Committed Date:** Half on approval; half on written use of the network series.
- **Focus:** Recognize the network record, its verifier and the move to Super Validator Scans, delivered before this proposal.
- **Deliverables / Value Metrics:** The record in 2.1, published daily since 2026-09-30 with a row for every day since 2026-03-26, with its pipeline and verifier public under Apache-2.0; one outside organization using the network series.
- **Conditions:** The record is published for every day up to approval and complete since 2026-10-01; the repository's daily check is green; a reviewer re-derives a day Scan still serves with one documented command, which reports PASSED or names the failing value.
- **Payment:** 169,920 CC on approval when the conditions above hold; 169,920 CC on the first use of the network series that meets the use tests below, by the end of Milestone 4, or it lapses and stays in the Fund. If that use is shown before approval, it is paid on approval.

### Milestone 2: Super Validator reward coupon check, daily

- **Committed Date:** 8 weeks after approval
- **Focus:** Show, every round, whether each Super Validator node created the reward coupons the approved configuration says it should, ghost (escrow) parties included.
- **Deliverables / Value Metrics:** The check in 2.2 as a daily job; its files, a row in `methodology.json` for each class, and `verify` and the public repository extended to cover it; the notice to operators before a new kind of difference is published (2.2); the design posted in the forum's Tokenomics category first, with every comment answered.
- **Acceptance tests:**
  - Every round from approval to acceptance is classed for every node, rounds a node skipped included, and every day since then is final with no round missing; a missing round is a defect, fixed through `revisions.csv`.
  - A reviewer re-derives any day Scan still serves, for any node, with one documented command, from Scan, the public configuration repository and the confirmation a row names, with no help from CCTools.
  - Every new kind of difference published went to its operator, CF Operations and the Tokenomics Committee first, as 2.2 sets out.
  - A named consumer's written use, under the use tests below.
- **Payment:** 150,000 CC on committee acceptance.

### Milestone 3: Open CIP-0104 recompute for the FAAC

- **Committed Date:** The report before the go-live vote on the switch, even if that vote comes before approval; the rest 12 weeks after approval.
- **Focus:** Give the FAAC, the Tokenomics Committee and app providers an open, second computation of CIP-0104 allowances, during the dry run and after the switch.
- **Deliverables / Value Metrics:** The files in 2.3 for every round since 2026-12-08 15:00 UTC; the report before the go-live vote, posted in the forum's Tokenomics category and sent to the FAAC; the same checks on live coupons after the switch; `verify` and the public repository extended to cover them.
- **Acceptance tests:**
  - Every round from round 125071, the first round opened after 2026-12-08T15:00Z, to acceptance has its DSO checks, rerunnable with one documented command; every round from round 126480, the first under the amended calculation, for which Scan served the activity records has the formula step, and every other round a gap reason.
  - Every round read from two operators is compared, and every difference is in the public log with its resolution; if the internal routes change or close, the comparison stops with a gap reason and the milestone is accepted on the other tests.
  - The report is in the forum and linked in the milestone issue before the go-live vote, or at acceptance if no vote has happened.
  - If the switch happened at least 30 days before acceptance, 30 consecutive days of live coupons are checked; if not, the cutover ships under Milestone 4's rule for rule changes.
  - A named consumer's written use, under the use tests below.
- **Payment:** 100,000 CC on committee acceptance.

### Milestone 4: Twelve months of upkeep

- **Committed Date:** Quarterly for 12 months from approval
- **Focus:** Keep the record and both checks true and on time as the network changes.
- **Deliverables / Value Metrics:** Compatibility updates, method versions, issue triage, support for readers, and one public report each quarter; in the first quarter, `scan_agreement`, the disagreement log and `freshness.csv` (2.4).
- **Acceptance tests, each quarter:**
  - From the second quarter, at least 95% of the quarter's days are final by D+1 03:00 UTC in the record and in each live check, as `freshness.csv` shows; days held under the notice in 2.2 do not count against it.
  - Every empty value in a final row has a reason, and every change to a final value is in `revisions.csv`.
  - From the second quarter, at least 90% of the quarter's final days are graded `cross`, and the rest are `single` with a stated reason.
  - A change to the network's reward or fee rules, including the CIP-0104 switch and the move of Super Validator weights on-ledger, ships as a new method version within 30 days.
- **Payment:** 92,925 CC a quarter, in arrears, when the tests above hold: 51,625 CC for upkeep, and 41,300 CC for repeat use when a named consumer that meets the use tests below read the record's or a check's files through its own path on at least 30 distinct days in the quarter, with reads in each of its three months, as the public usage file shows, and confirms in writing that its output used them in that quarter. A consumer already counted for another payment counts again here. A quarter with no repeat use pays its upkeep part only, and the repeat-use part lapses. A quarter that misses only the 95% line pays half of each part, and the other half lapses.

### Milestone 5: Shared metric definitions and a conformance kit

- **Committed Date:** 16 weeks after approval; adoption by the end of Milestone 4.
- **Focus:** One open set of definitions for the network counts and the per-application metrics for featured applications under CIP-0104, and a kit any publisher runs to test its own numbers against them.
- **Deliverables / Value Metrics:** Definitions version 1 (2.6) in the public repository; the conformance kit under Apache-2.0 with its documented input shape; reference values for at least 30 test days; the definitions posted in the forum's Tokenomics category and offered to the Tokenomics (Modeling & Monitoring) SIG, with every comment answered; a versioning note.
- **Acceptance tests:**
  - Version 1 has been open for comment in the forum's Tokenomics category for at least 30 days, and every comment is answered or reflected in a version.
  - A reviewer reproduces the reference values of any test day Scan still serves with one documented command, and runs the kit on a sample publisher file, which reports each value as equal, different or not comparable.
  - Written adoption: the Foundation, one of its committees or Digital Asset states that it uses the definitions in its own reporting, and where; or two publishers that published Canton network figures before 2026-12-21, with no common ownership with CCTools or with each other, each label the figures they publish with the definition and version they follow for at least 30 days, and publish their kit result for at least one test day. CCTools paid nothing for the adoption, and it is not a term of a commercial agreement with CCTools.
- **Payment:** 350,000 CC on committee acceptance, which requires the written adoption above. If no adoption is shown by the end of Milestone 4, the milestone lapses and stays in the Fund.

### Use tests (Milestone 1's second half, Milestones 2 and 3, and the repeat-use part of Milestone 4)

- A named organization, or a Foundation committee, with no common ownership with CCTools, states in writing that it used the output and what for: in the milestone issue, or, when the use is private, in a statement to the Committee with a contact.
- The use relies on values from the files or the check, not only a link to them: its own reconciliation, a configuration or migration check, a committee document, an application page or dashboard, or a report or paper.
- A continuing output read the files on at least 30 distinct days within 90 days, as the public usage file shows for the consumer's own path; a one-off output counts when it is published.
- CCTools paid nothing for it, and it is not a term of a commercial agreement with CCTools.
- Market feeds, including the DefiLlama adapters on CCTools' market endpoints, do not count, nor do copies of the files with no use of their values. One consumer releases one milestone payment, and use by the Foundation and its committees releases one milestone payment in total; the repeat-use part of each upkeep quarter follows its own rule, and Milestone 5 follows its own adoption test, outside that limit.
- A milestone payment whose use is not shown by the end of Milestone 4 lapses and stays in the Fund.

---

## Acceptance Criteria

The Tech & Ops Committee will evaluate completion based on:

- Deliverables completed as specified for each milestone
- Demonstrated functionality or operational readiness
- Documentation and knowledge transfer provided
- Alignment with stated value metrics

Project-specific conditions:

- Every test can be run outside CCTools from public code, files, Scan and the public configuration repository for days Scan still serves, except a consumer's or adopter's written statement, an announced Tokenomics Committee outcome, or an operator's or CF Operations' confirmation, that a row cites where it is not public, the notice to operators before a new kind of difference (confirmed by its recipients), and two checks on internal Super Validator Scan routes, which each Super Validator serves without credentials to the validator IPs it allowlists (the `cross` grade and the comparison of CIP-0104 round totals).
- Each milestone's code is public when submitted, and each review named as a deliverable has taken place and is linked.
- Milestones 2, 3 and 5, half of Milestone 1 and the repeat-use part of each upkeep quarter pay only on written use or adoption: 935,120 CC, 71% of the request.

---

## Funding

**Total Funding Request:** 1,311,540 CC, fixed in CC, down from 2,360,000 CC in the first version, whose Milestones 2, 3 and 5 (the per-application marker series, the side-by-side comparison and the external-use pool) are removed; Milestones 2, 3 and 5 here are new. Milestones 1 and 4 keep the amounts of the first version, sized at 11.8 CC per US dollar, rounded from US$0.08487, the mean of the Super Validators' voted CC/USD price over the 30 days to 2026-11-29 (the record's `reference_price_usd`); Milestones 2, 3 and 5 are 150,000, 100,000 and 350,000 CC. At the 30-day mean to 2026-12-14, US$0.07416, the request is about US$97,300.

### Payment Breakdown by Milestone

| Milestone | CC | US$ at 11.8 CC per US$ | Trigger |
|---|---:|---:|---|
| 1. Delivered network record (retroactive) | 339,840 | 28,800 | Half on approval, when its conditions hold; half on written use of the network series |
| 2. Super Validator reward coupon check, daily | 150,000 | 12,712 | Committee acceptance, which requires a named consumer's written use |
| 3. Open CIP-0104 recompute for the FAAC | 100,000 | 8,475 | Committee acceptance, which requires a named consumer's written use |
| 4. Upkeep, 12 months | 371,700 (92,925 a quarter) | 31,500 (7,875 a quarter) | Quarterly, in arrears, when the quarter's tests hold: 51,625 CC for upkeep, 41,300 CC on written repeat use |
| 5. Shared metric definitions and a conformance kit | 350,000 | 29,661 | Committee acceptance, which requires written adoption |
| **Total** | **1,311,540** | **111,147** | |

Rows are rounded; totals are computed from the CC amounts.

Built work: 339,840 CC (US$28,800), Milestone 1. Still to build: 971,700 CC (US$82,347 at 11.8 CC per US$), of which 765,200 CC pays only on written use or adoption. On approval: 169,920 CC.

### Cost basis

Hours are priced at US$130, Canton Index's blended rate ([#319](https://github.com/canton-foundation/canton-dev-fund/pull/319)), as contractor-equivalent estimates. Milestone 1's US$28,800 is 222 hours, the low end of the 220 to 340 estimated. Paying delivered work on approval has precedent in Noders ([#38](https://github.com/canton-foundation/canton-dev-fund/pull/38)) and Digital Asset's Contract Keys proposal ([#75](https://github.com/canton-foundation/canton-dev-fund/pull/75)).

The work still to do is estimated at 860 to 1,300 hours: 140 to 220 for the Super Validator coupon check (the method and one 30-day run exist; the daily job, its files, the verifier, the notice to operators, vote times from governance data and the later move to on-ledger assignments do not), 120 to 180 for the CIP-0104 recompute (including a reader for the on-ledger `CalculateRewardsV2` and `ProcessRewardsV2` batches, a re-read from 2026-12-08 and the comparison of round totals across operators), 320 to 460 for upkeep of the record and both checks, including the check across operators, and 280 to 440 for the shared definitions (80 to 120 for drafting and the forum review, 100 to 160 for the conformance kit, 70 to 110 for the reference values of the test days, including per-application sums from activity records, and 30 to 50 for versions and adopters' questions). US$82,347 pays about 633 hours at US$130, 59% of the 1,080-hour midpoint and 74% of the low estimate; CCTools carries the rest and all infrastructure.

The payment shape follows two merged proposals. FTP's Verify before sign ([#617](https://github.com/canton-foundation/canton-dev-fund/pull/617)) pays its engineering on acceptance and its adoption only once a named third party uses it, confirmed in writing with a contact for the Committee when the use is private. OS Ledger ([#866](https://github.com/canton-foundation/canton-dev-fund/pull/866)) ties its adoption milestones and the active-use part of each maintenance tranche to verified use. Here Milestones 2 and 3, which build the two checks, pay nothing until someone outside CCTools has used them, in writing; Milestone 5 pays nothing until the definitions are adopted in writing; and, as in OS Ledger, part of each upkeep quarter pays only while someone keeps using the files.

### Volatility Stipulation

The project runs longer than 6 months. The grant is denominated in fixed Canton Coin and will require a re-evaluation at the 9-month mark, without rebasing delivery milestones; only tranches not yet minted at that point may be renegotiated, by mutual agreement with the Committee, if the CC/USD price has moved significantly.

---

## Co-Marketing

Upon release, the implementing entity will collaborate with the Foundation on:

- Announcement coordination
- A technical post on how the coupon check, the CIP-0104 recompute and the conformance kit are built and rerun
- Developer and ecosystem promotion through the forum's SIG categories

---

## Motivation

**A fifth of issuance, split off-ledger.** In the 30 days to 2026-12-14, Super Validator reward issuance was 19% of each day's issuance, 152.1 million CC (the record's daily.csv). How each node should split its weight is set in a file in a public repository (13 nodes and 81 beneficiary entries, 27 of them flagged as ghost parties, on 2026-12-16), which each node applies off-ledger, and CIP draft #273 notes that rights owners, escrowed weights and beneficiaries "are not represented on the ledger". We know of no daily check that the coupons follow the file; Splice's own scripts answer part of it on request, for one beneficiary or one Super Validator at a time (Rationale). When the weights move on-ledger, CIP draft #273 still leaves the creation of each coupon to its node.

**Half of issuance changes method.** Featured applications were allotted 55% of issuance in the same days. The CIP-0104 switch, targeted for February 2027 and subject to the go-live vote, moves that share from markers to allowances the Super Validators compute off-ledger, and the go-live vote is expected in late January or early February 2027 (forum topic 9541). An open, second computation lets the committees and app providers check what the Super Validators confirm, round by round.

**Published numbers that do not agree.** On 2026-12-18 the network's own account reported "67 SVs" and "over 700 total validators" ([post](https://x.com/CantonNetwork/status/2134057117011046610)); for that day the record's network history counts 13 Super Validator nodes, 1,625 validator licenses and 1,269 nodes that have bought traffic. The post's burn agrees with the same file (roughly 220 million CC "between Dec 1 and Dec 15"; 219.0 million CC for 1 to 14 December), so what differs is what each count counts. Each count can be right under its own definition, but the post states none, and no definition is shared. A featured-application team that monitors its marker compliance on two explorers got different results and asked which to use as the reference (forum topic [9466](https://forum.canton.network/t/9466)), and a Super Validator's treasury, reported in [#1376](https://github.com/canton-foundation/canton-dev-fund/pull/1376), reports that public explorers show differing data. Under CIP-0104, per-application activity becomes observable in Scan's activity records, and the questions the ecosystem asks of it (which featured applications are live, how many transactions each drives, how much CC its traffic burns) have no shared definition either.

**After pruning.** Super Validators are moving older Scan history to bulk storage, where it stays available one day at a time: [splice#8943](https://github.com/canton-network/splice/pull/8943), merged 2026-12-14 for the next Splice release, makes a Scan with bulk storage load its older update history from there by default, and the pruning tracker ([splice#6248](https://github.com/canton-network/splice/issues/6248)) requires update history pruning on MainNet by 2027-01-31. Per-round reward accounting is already kept only about a week. The checks keep the per-round inputs they use, so each published result can be traced to its inputs after the online routes drop them.

**Who benefits.** Super Validator rights owners and their beneficiaries, the teams moving Super Validator weights on-ledger, the FAAC and the Tokenomics Committee, featured-application providers, explorers that can read the files instead of rebuilding them, and every publisher of Canton numbers, who can show which definition each figure follows.

---

## How a dapp uses it

Everything below ships as Apache-2.0 code or CC BY 4.0 data with no key, and any day Scan still serves can be rerun without CCTools.

- **Check its own rewards (Milestone 3).** Featured applications were allotted 55% of issuance in the 30 days to 2026-12-14. After the CIP-0104 switch, each featured app's reward will be an allowance the Super Validators compute off-ledger. With Milestone 3, its team will find its provider party in the recompute's per-provider file and see, round by round, the confirmed allowance, the one recomputed from Scan's activity records where the formula step ran, and the difference. It can rerun the code while Scan serves the round.
- **Show numbers others can test (Milestone 5).** A featured app's team that reports its transactions, or the CC its traffic represents, to users, partners or a committee will export its figures for the test days, run the kit on its own machine, and show which shared definition they follow and whether they match the reference values. A team that monitors its own app on two explorers got different results and asked the forum which one to use as the reference ([topic 9466](https://forum.canton.network/t/9466)). That case was about markers; per-application activity under CIP-0104 has no shared definition yet either.
- **Show network figures without running an indexer (Milestone 1, live today).** A wallet or a dashboard reads supply, issuance, the reward split and the network counts of any day since 2026-03-26 from one CSV file, and can check the file with the public verifier. CCPedia's Vitals page already reads the network's per-round rewards from that file (Demand).

An app team's written use counts under the use tests for Milestones 1 and 3 and the repeat-use part of upkeep.

---

## Demand

- **Network record.** CCPedia, a Canton knowledge hub run by Unity Nodes, has shown the record's daily average app and validator rewards per round on its [Vitals page](https://ccpedia.xyz/vitals) since 2026-12-22, and names the record there as the source. It holds the first registered consumer path, and the public usage file lists each day that path reads the record. No payment rests on it until it meets the use tests, 30 days of reads included. Its use of CCTools' free API for assets and pools is separate and outside this proposal.
- **Super Validator coupon check.** No consumer has committed in writing yet. It is offered to Super Validator rights owners and their beneficiaries, CF Operations and the Tokenomics Committee, and its milestone pays only if one of them uses it.
- **Independent checks on the record.** defcron ran a consumer-side check of the network record and published it ([comment, 2026-11-30](https://github.com/canton-foundation/canton-dev-fund/pull/1119#issuecomment-7279204420), [runnable sample](https://gist.github.com/defcron/b0172f3e725ab4d99ece938082dc2c72)), and proposes a dashboard CI check whose first adapter reads the record ([#1126](https://github.com/canton-foundation/canton-dev-fund/pull/1126)).
- **Support for the first version.** cayvox, who built PartyLayer and Payvol on Canton, supported the first version on 2026-12-01, pointing to data kept beyond Scan's retention with a public verifier ([comment](https://github.com/canton-foundation/canton-dev-fund/pull/1119#issuecomment-7315267327)). The per-application series it also cited are not part of this revision.
- **Integrations.** DefiLlama's TVL adapters for Temple, Alpend, Tradecraft and Ibex read CCTools' keyless market feeds, which relay each protocol's own data. They are market feeds, not the record, and count toward no payment here.
- **CIP-0104 recompute.** No consumer has asked for it yet. It is offered to the FAAC, the Tokenomics Committee and app providers, and its milestone pays only if one of them uses it.
- **Shared definitions.** No organization has committed in writing yet. The need is stated in public (Motivation): the network's own post against the DSO's counts, forum topic 9466 and #1376. The definitions are offered to the Foundation, Digital Asset, the Tokenomics (Modeling & Monitoring) SIG and the publishers of Canton data, and their milestone pays only on written adoption.

---

## Rationale

**How this differs from an explorer.** CCView and Loop Data (formerly Lighthouse) show Canton's figures. The record publishes them as a daily file with each value's source, revisions and a verifier, kept after Scan prunes; the checks will test them against the rules, comparing Super Validator coupons with the approved configuration and recomputing CIP-0104 allowances from public records. We know of no explorer that runs either check; any explorer can read the files and, once Milestone 5 ships, run the kit on its own counts.

**Why open checks.** A dashboard leaves the definitions to each reader; a record and its checks publish one set of definitions, the source of each value and a way to rerun it, and the conformance kit lets any other publisher test its own numbers against them. Scan runs only inside a Super Validator node, so the record and the checks read it rather than extend it. A keyed feed cannot be republished, so nobody could check it.

**Why a grant and not a product.** Explorers fund themselves by selling access and depth, and so does CCTools, never for the daily facts (Sustainability). A check of the network's own reward split is worth something only if anyone can rerun it and cite it, so its files stay keyless and CC BY, and its value goes to rights owners, committees and the network rather than to a paying customer. Shared definitions are the same: no explorer's business pays for a method its competitors can test against, and a definition is useful only if it is open. That is also why each check's milestone pays only once someone outside CCTools has used it, and the definitions only once someone outside CCTools has adopted them.

**Relationship to grant 1.** Grant 1 ([#159](https://github.com/canton-foundation/canton-dev-fund/pull/159), merged 2026-04-15, 500,000 CC, all three milestones paid) funded the CCTools product, including featured-app pages (its Milestone 1) and the `cctools.network/network` page with its asset tracker (its last milestone, delivered on 2026-09-10, [#221](https://github.com/canton-foundation/canton-dev-fund/issues/221)). As delivered under grant 1, those pages showed lifetime totals, with no daily series, file, method or verifier; the record's day pages were added to /network later, from code first written on 2026-09-25, after that delivery. CIP-0104 data exists on Scan only since June 2026, and RFP 20 was published on 2026-08-25.

| Work | What it does | How this differs |
|---|---|---|
| Traffic-Based App Rewards ([#107](https://github.com/canton-foundation/canton-dev-fund/pull/107); its amendment under [#964](https://github.com/canton-foundation/canton-dev-fund/pull/964)) | Computes CIP-0104 rewards and publishes activity records | Recomputes and checks its output per round from public data, as a second computation for the FAAC |
| SV Weights on Ledger ([#777](https://github.com/canton-foundation/canton-dev-fund/pull/777)) | Moves Super Validator rights owners, weights and beneficiaries on-ledger | Checks coupon creation, which CIP draft #273 leaves to each node, against the file today and #777's assignments once they exist |
| Open Reward and Traffic Tables ([#1365](https://github.com/canton-foundation/canton-dev-fund/pull/1365), open) | Node-local reward and traffic tables a Featured App team runs on its own data | Network-wide and public; complementary |
| User-paid traffic accounting ([#527](https://github.com/canton-foundation/canton-dev-fund/pull/527)) | Node-local traffic accounting | Public network data only; complementary |
| Canton Index ([#319](https://github.com/canton-foundation/canton-dev-fund/pull/319)) | A query engine a team deploys; a Scan connector is planned for its separately funded Phase 2 | A published dataset with fixed definitions and a verifier, which Phase 2 could check against |
| Explorers: CCView, Loop Data (formerly Lighthouse), CantonScan, The Tie, CC Space (ITRocket), Noves CCData | Network, Super Validator and application views; since December 2026, CCView, Loop Data and Noves CCData show Super Validator locks per rights owner, read from the approved configuration; CC Space shows them as well | We know of none that compares, round by round, the coupons each node created with the configuration in force, or recomputes CIP-0104 allowances; they can read the check files instead of rebuilding them. Each publishes its counts under its own definitions; the kit lets each show which shared definition a figure follows |
| Splice's [`scan-txlog` scripts](https://github.com/canton-network/splice/tree/main/scripts/scan-txlog) (`unclaimed_sv_rewards.py`, `missed_rounds.py`) | On request: claimed, expired and unclaimed Super Validator rewards for one beneficiary at a weight the user supplies, and missed minting rights for one Super Validator, over a period | Reads every node's expected split from the configuration version in force and compares it with the coupons created, for every round, node and beneficiary, published daily |
| SuperScan ([#1366](https://github.com/canton-foundation/canton-dev-fund/pull/1366), open) | An explorer to be released as open source that values reward coupons, `RewardCouponV2` included, tracks them through issued, minted, expired and unclaimed, and shows featured-app activity from CIP-0104 activity records | Tests whether the coupons are the ones the configuration and CIP-0104 say they should be, and defines the per-application figures it shows; SuperScan could show the results and test its figures with the kit |
| Canton Aggregate Derivation Layer ([#1360](https://github.com/canton-foundation/canton-dev-fund/pull/1360), open) | A definition set, verifier and conformance suite for CC supply, burn, issuance and net emission | Milestone 5 leaves those terms to it and defines the network counts and per-application metrics it does not cover; complementary |
| Canton Asset Data Feed ([#890](https://github.com/canton-foundation/canton-dev-fund/pull/890), merged) and Issuer Data Gateway ([#1127](https://github.com/canton-foundation/canton-dev-fund/pull/1127), open) | Shared metric vocabularies and conformance checks for asset issuers' data | They carry figures that a publisher or an issuer declares, totals across a publisher in CADF's `equity` profile and per instrument in the gateway, and CADF has a `recomputed` tier for Canton Coin; network counts and per-application figures have no issuer, so Milestone 5 defines them and offers version 1 to CADF's review group as a profile, under #890's rule that a published definition never changes meaning and a revision is a new key |
| The Canton Evidence Record ([#1376](https://github.com/canton-foundation/canton-dev-fund/pull/1376), open) | A specification and conformance suite for a participant's own activity record, disclosed to a recipient it chooses | It covers each participant's private activity; this proposal covers what anyone can observe, as #1376 itself notes |
| Daml Shell ([#752](https://github.com/canton-foundation/canton-dev-fund/pull/752), approved) | Open-sources a REPL and investigation tool for a participant's own ledger, built on PQS | Node-local investigation; the record and the checks are network-wide public data; complementary |
| Proof of Traffic ([#1132](https://github.com/canton-foundation/canton-dev-fund/pull/1132), open) | Checks dedicated synchronizers' traffic parameters and reconciles their burns under CIP-0132 | The network history, outside this request, counts Global Synchronizer traffic purchases, and Milestone 5's validator counts read them; if dedicated-synchronizer burns are added, they will cite that work |
| Noves Open Source Canton Subledger ([#970](https://github.com/canton-foundation/canton-dev-fund/pull/970), open) | Open-source subledger whose records include Super Validator rewards | Tests reward coupons against the configuration and CIP-0104; complementary |
| 0xstack Canton Sentry ([#1362](https://github.com/canton-foundation/canton-dev-fund/pull/1362), open) | Node-local dry-run and rejection debugger, with node health metrics and a public Scan liveness feed (round progression and endpoint latency) | Both publish from public Scan data: its feed tracks liveness and latency, the record and the checks track issuance and how it is split; no overlap |

---

## Team

We delivered grant 1, with all three milestones paid, and run the record pipeline, a reader of Scan's update history, our own MainNet validator (onboarded 2026-10-02) and a public API in production.

| Role | Who |
|---|---|
| Technical lead, pipeline and validator operations | Scoutr, founder |
| Head of Data, second maintainer of the record | Lari |
| Curators, CCTools application directory | Erick, Rhulyo |
| Social and community moderation | Avocado |
| Support and community moderation | Jove |

---

## Sustainability

CCTools runs and pays for the record, both checks, the definitions and the kit after the grant from its paid data products, sold on freshness and support, never on access to the daily facts, so the daily files stay free and keyless. A runnable example, a daily check and a second maintainer, Lari, keep it from depending on one person. If CCTools stops, the data is CC BY 4.0, the code is Apache-2.0, and we will hand the repository to the Foundation or a designee on request.

---

## Licensing

- **Code** (pipeline, checks, verifier, conformance kit): Apache-2.0.
- **Published data, methodology and definitions:** CC BY 4.0, covering the daily aggregates CCTools derives, not the underlying Scan data.
- **Test fixtures** (recorded Scan answers) stay under the terms of the host that served them, as the repository's NOTICE states.

Canton is a registered trademark of Digital Asset (Switzerland) GmbH. Digital Asset is not affiliated with, and has not sponsored or endorsed, CCTools.
