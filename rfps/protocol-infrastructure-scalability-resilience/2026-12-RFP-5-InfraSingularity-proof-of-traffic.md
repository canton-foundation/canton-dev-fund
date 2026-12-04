## Proof of Traffic: dSync Traffic Parameter Checks and Burn Reconciliation

**Organization:** InfraSingularity
**Author / Primary Contact:** Jitin Jain (tech@infrasingularity.com)
**Status:** Submitted
**Created:** 2026-12-01
**Proposal Type:** RFP-aligned
**RFP / Roadmap Area:**

- RFP #5: Multi-synchronizer support for protocol, application development and operations
- RFP #27: Security monitoring, auditability and evidence
- RFP #20: Indexers and observability

**Champion:** `Needs Champion`

**Total Funding Request:** 300,000 CC (240,000 CC delivery, 60,000 CC adoption-contingent)

**Project Duration:** 8 weeks for delivery (Milestones 1 to 4); adoption milestone (Milestone 5) up to 12 months after grant approval

**Label:** canton-protocol-multi-synchronizer

---

## Abstract

Under CIP-0132 Phase 1, a dedicated synchronizer (dSync) operator exposes a traffic report and a paymaster burns CC on the Global Synchronizer to pay for it. The link between the two is off-ledger and both parties are trusted. CIP-0132 already guarantees that rewards can't exceed what was burned, so the open risk is the other direction: traffic that is under-reported, under-burned, or metered with cost parameters that differ from the Global Synchronizer's. Universal Burn Phase 1 (#1107) builds the report and the burn, and leaves comparing the two to the operator. Right now nobody outside the operator can check any of this. Proof of Traffic is an open-source CLI that checks a dSync's traffic cost parameters, compares the operator's traffic report with what connected participants were charged, and matches paymaster burns on the Global Synchronizer against both. It only reads data, and it produces a report that operators and SVs can rerun.

---

## Specification

### 1. Objective

Give dSync operators and SVs a shared tool to detect traffic cost parameter drift, under-reported traffic and missing or short burns on dedicated synchronizers registered under CIP-0132.

### 2. Implementation Mechanics

Background from CIP-0132, Splice `main` and #1107 that shapes the design:

- The dSync operator app returns traffic consumed on the whole synchronizer, in bytes, per 10-minute interval (`XX:00`, `XX:10`, ...), measured on the sequencer clock. Under #1107 the API is authenticated, an in-progress interval is never reported as final, totals are kept across sequencer pruning and LSUs for at least one month, and every node's operator app on a multi-node synchronizer returns the same totals.
- There is no traffic enforcement on dSyncs in Phase 1. #1107 keeps traffic control on with no free traffic and sets every member's balance to `MAX_LONG`, so sequencers meter all traffic but never refuse any. The parameters still matter, because they decide the cost of each event, and that cost is what ends up in the report.
- A dSync is registered by SV vote (`DsoRules_RegisterSynchronizer`), which creates a `Splice.Amulet.DedicatedSynchronizer:DedicatedSynchronizer` contract (called `RegisteredSynchronizer` in the CIP-0132 text) holding the `synchronizerId`, the `paymaster` party and `maxAppActivityWeight` / `maxAssetActivityWeight`. An update vote replaces the contract, so its contract ID changes. Nothing on-ledger stops the same synchronizer being registered twice; #1107 lists this as a residual risk.
- The paymaster pays through `AmuletRules_BuyMemberTraffic` with a `PaymasterTrafficPurchase` argument pointing at that contract. The Daml code already checks that the buyer is the registered paymaster and that the synchronizer id matches. The CC cost comes from `extraTrafficPrice` in `AmuletConfig` ($/MB, set through CIP-0084, currently $60) and the open round's `amuletPrice`, and purchases are subject to `minTopupAmount`.
- Discounts and permitted burn delays (CIP-0132 gives 7-day continuous and 14-day stepwise smoothing as examples) are agreed off-ledger between the SVs and the operator.

The tool has four parts. Each one can run on its own, so an operator can start with the parameter checker and add the others as data access allows.

#### Parameter checker

Reads the dSync's `DynamicSynchronizerParameters.trafficControl` through the topology admin API and compares it with a reference profile. The fields checked are the ones in Canton's `TrafficControlParameters`:

| Field | Expected on a dSync | Why it matters for the report |
| --- | --- | --- |
| traffic control present | present | without it the sequencer doesn't compute event cost, so there is nothing to report |
| `readVsWriteScalingFactor` | Global Synchronizer value | scales the read cost per recipient; a lower value means fewer reported bytes |
| `baseEventCost` | Global Synchronizer value | fixed cost added per event |
| `freeConfirmationResponses` | Global Synchronizer value | excludes confirmation responses from cost |
| `maxBaseTrafficAmount` / `maxBaseTrafficAccumulationDuration` | no free traffic, as #1107 bootstraps dSyncs | free base traffic per member |
| `enforceRateLimiting` | recorded, not flagged | Phase 1 meters through `MAX_LONG` balances rather than by turning traffic control off |

The Global Synchronizer values come from two places. `readVsWriteScalingFactor` is set by the SV app from the on-ledger `AmuletConfig` (`decentralizedSynchronizer.fees`) through `ReconcileDynamicSynchronizerParametersTrigger`, so the checker reads that config from Scan. `baseEventCost` and `freeConfirmationResponses` are not in `AmuletConfig` (the second is an SV app setting), so the checker reads them from the Global Synchronizer's current dynamic parameters through a Global Synchronizer participant's topology API. The profile is a versioned YAML file with effective-from timestamps, so a later change to the agreed values doesn't flag older periods. It supports per-dSync exceptions agreed with the SVs and a grace window after a change. Exceptions and grace windows will be agreed with the Multi-Synchronizer SIG and the CIP-0132 maintainers in Milestone 1.

#### Participant evidence adapter

Runs next to a participant node connected to the dSync. Canton returns a `TrafficReceipt` (`consumedCost`, `extraTrafficConsumed`, `baseTrafficRemainder`) with each sequenced event the member sent, and the participant admin `TrafficControlService` exposes the member's current `TrafficState`. The adapter sums `consumedCost` per 10-minute interval on the sequencer clock and writes a signed record with the participant ID, key fingerprint, interval bounds, total cost, receipt count and a hash of the receipts. Raw events never leave the participant.

The operator report covers every member of the synchronizer, so the sum of deduplicated participant records for an interval is a lower bound on what the report should show. Because #1107 keeps traffic control on and meters through `MAX_LONG` balances, receipts should carry costs; Milestone 1 confirms this on the #1107 build. If they don't, the adapter falls back to sampling `TrafficState`, and the scope change goes to the Committee before Milestone 3.

The report lists which participants supplied evidence and who runs them, as declared when the adapter is set up, so a reader can see whether any of the evidence is independent of the operator.

#### Reconciler

Lines up three inputs per dSync:

1. Operator traffic reports, read with a read-only credential the operator issues for the authenticated report API, or from report exports the operator signs. The tool reads every node's operator app and archives each report with its hash, so the evidence outlives #1107's one-month retention.
2. Participant interval records.
3. Paymaster burns and registrations from Scan (`/v2/updates`, `/v0/events`, `/v2/state/acs`): `AmuletRules_BuyMemberTraffic` exercises whose `PaymasterTrafficPurchase` references one of the dSync's `DedicatedSynchronizer` contracts.

Checks:

- **Report vs report:** on a multi-node dSync, every node's operator app must return the same total for a final interval. A difference is a mismatch.
- **Report vs participants:** a final interval is flagged when the deduplicated participant total is higher than the reported bytes.
- **Report vs burns:** expected burn = reported bytes × (1 − agreed discount) × `extraTrafficPrice` ÷ `amuletPrice` of the round each purchase used. Because paymasters are allowed to smooth, the check compares cumulative expected burn with cumulative actual burn over the agreed delay window, not interval by interval, with a tolerance of one `minTopupAmount`.
- **Registration:** burns are only counted when the buyer matches the paymaster on a `DedicatedSynchronizer` contract for that synchronizer that was active at the time, following update votes through contract ID changes. Two active registrations for the same synchronizer are flagged.

#### Evidence states and finality

The tool keeps a real mismatch apart from evidence that is late or incomplete. A check only turns red when all of its inputs are final:

| Input | Final when |
| --- | --- |
| Operator report interval | the report marks the interval final and every node's operator app has been read |
| Participant record | the participant's sequencer subscription has processed events past the interval end plus a set lag |
| Burns | the agreed burn delay for the interval has passed |
| Discount terms and price data | the terms have been supplied by the operator or SVs, and the round's price is on Scan |

Until then a check is amber (waiting for final inputs) or `unknown` (an input is missing). A missing report is `unknown`, never red. Every result records when it was computed. A later run recomputes earlier intervals when late evidence arrives, so a status can move from amber to green or red, and the earlier result stays in the report history.

#### Report and CLI

Each run outputs a JSON report and a short human-readable summary. Every check has a status:

| Status | Meaning |
| --- | --- |
| green | all inputs final and values match |
| amber | inputs not final yet: interval in progress, participant catching up, inside the burn delay or a grace window |
| red | a confirmed mismatch on final inputs |
| unknown | a required input is missing |

The report lists the data sources, Splice and Canton versions, timestamps and tool version used, so anyone with the same access can rerun it and get the same result. Nothing about individual participants is published by default. Operators decide what to share.

### 3. Architectural Alignment

- RFP 5: Multi-synchronizer support for protocol, application development and operations
- RFP 27: Security monitoring, auditability and evidence
- RFP 20: Indexers and observability
- **CIP-0129 / CIP-0132:** the tool checks the Phase 1 universal burn and paymaster model as specified. It does not propose a new CIP.
- **Existing work:** uses Splice topology, Scan and participant admin APIs, and the operator traffic report being built under Universal Burn Phase 1 (#1107). #1107 leaves comparing burns with reported traffic to the operator and keeps checking it on-ledger out of scope. This tool does that comparison off-ledger and changes nothing in #1107. Contract and API names above are from Splice `main` as of December 2026; Milestone 1 pins them against the release #1107 ships.

Answers to the questions RFP 20 and RFP 27 ask of proposals:

| Question | Answer |
| --- | --- |
| Threats monitored | under-reported traffic, missing or short burns, cost parameter drift, burns by a party that isn't the paymaster, duplicate registrations |
| Scope | entity level: one dSync and its paymaster per run; reports use one format so they can be compared across dSyncs |
| Data required | dSync topology parameters, operator traffic reports, participant traffic receipts, Scan burn and registration data, Global Synchronizer parameters and `AmuletConfig` |
| Node-local, application-provided or public | receipts are node-local, reports are provided by the operator, burns, registrations and `AmuletConfig` are public on Scan |
| If involved-party metadata stops being public | no effect: the tool uses no mediator metadata, only each party's own data and public Scan data |
| Privacy, access control and selective disclosure | participant records hold totals and hashes only; operators issue read-only report access; each party chooses what to publish; the report says which evidence it used |

### 4. Backward Compatibility

*No backward compatibility impact.* The tool only reads data. The participant adapter uses existing admin APIs and runs as a separate process.

---

## Milestones and Deliverables

Four delivery milestones over 8 weeks, then one adoption milestone. Delivery dates are measured from grant approval.

### Milestone 1: Feasibility and Reference Profile

**Committed Date:** Week 2 after approval
**Focus:** Confirm which data is available and agree the reference profile.

**Deliverables / Value Metrics:**

- Data source map covering dSync topology history, the #1107 traffic report (format, finality, retention and authentication), participant `TrafficReceipt` / `TrafficState` data and Scan burn and registration data, with what each exposes and how long it is retained.
- First version of the reference profile, built from the Global Synchronizer's values and #1107's dSync settings, reviewed by at least two people from the Multi-Synchronizer SIG, CIP-0132 maintainers or dSync operators.
- An access pattern for operator reports (read-only credential or signed export), agreed with the Multi-Synchronizer SIG.
- LocalNet demo with a dSync whose `readVsWriteScalingFactor` is changed and the change detected.
- Short threat and privacy note covering what data the tool reads, stores and outputs.

### Milestone 2: Parameter Checker

**Committed Date:** Week 4 after approval
**Focus:** First release that operators can run.

**Deliverables / Value Metrics:**

- Tagged CLI release of the parameter checker with LocalNet examples.
- Handles reference profile versions, grace windows and per-dSync exceptions.
- Operator guide and tests.
- At least one dSync operator or maintainer outside InfraSingularity runs it and gives feedback.

### Milestone 3: Participant Evidence and Reconciliation

**Committed Date:** Week 6 after approval
**Focus:** Compare reported traffic and burns against participant data.

**Deliverables / Value Metrics:**

- Participant evidence adapter and versioned record format.
- Report reader for every node's operator app, with a hashed archive that keeps reports past #1107's one-month retention. It is built against #1107's report format, with a stub API on LocalNet if #1107 hasn't shipped yet.
- Reconciler for operator reports, participant records and `AmuletRules_BuyMemberTraffic` burns, with the evidence states and finality rules above.
- LocalNet scenarios for under-reported traffic, nodes reporting different totals, a missing report, a burn from a non-paymaster party, a burn delayed within the allowed window, a late participant record, a registration update and a duplicate registration.
- At least one participant operator outside InfraSingularity reviews the output.

### Milestone 4: Validation and v1.0 Release

**Committed Date:** Week 8 after approval
**Focus:** External validation and stable release.

**Deliverables / Value Metrics:**

- v1.0 release with docs and a quickstart.
- Code review of the participant adapter and reconciler by a reviewer outside InfraSingularity, agreed with the Committee or the Multi-Synchronizer SIG, with findings fixed or with an agreed plan. If the Committee wants a paid third-party audit, its scope and cost are agreed separately against a vendor quote.
- At least two dSync operators or SV reviewers run the tool on LocalNet or an agreed test environment, and their feedback is published (anonymized if requested).

### Milestone 5: Adoption

**Committed Date:** each part is paid once its criteria are met, and forfeited if they are not met within 12 months of grant approval.
**Focus:** The tool runs on real dSync reports and burns.

**Deliverables / Value Metrics:**

- **5a, live test network:** the tool runs against a live DevNet or TestNet dSync's real traffic reports and paymaster burns (for example the DevNet dSync #1107 deploys) for four consecutive weeks, and the weekly reports are published.
- **5b, Mainnet:** either operators outside InfraSingularity run the tool on at least two registered Mainnet dSyncs for three consecutive months and publish the reports (anonymized if requested), or the SVs use a Proof of Traffic report in a registration or discount discussion or vote.

---

## Acceptance Criteria

### Milestone 1

- Reference profile reviewed by at least two people outside InfraSingularity, with their comments and our responses recorded.
- LocalNet demo detects a changed traffic cost parameter.
- Data source map shows which checks are possible with current APIs and the #1107 report, including whether receipts carry costs on the #1107 build.

### Milestone 2

- An external operator or maintainer reproduces the documented workflow.
- The checker gives the correct status for a matching profile, a mismatch, a change inside the grace window and missing data.

### Milestone 3

- On LocalNet, the reconciler flags under-reported traffic and nodes that report different totals, returns `unknown` for a missing report, ignores a burn from a party that isn't the registered paymaster, follows a registration update, flags a duplicate registration, and does not flag a burn within the permitted delay or a participant record that arrives late.
- An external participant operator reviews the results.

### Milestone 4

- At least two dSync operators or SV reviewers have used the tool and given feedback.
- Code review findings are fixed or have an agreed plan.

### Milestone 5

- 5a: four consecutive weeks of published reports from a live DevNet or TestNet dSync.
- 5b: three consecutive months of published reports from at least two registered Mainnet dSyncs run by operators outside InfraSingularity, confirmed by those operators or the Foundation, or a registration or discount discussion or vote by the SVs that uses a Proof of Traffic report.

---

## Dependencies and Risks

- **#1107 is not approved yet.** The sync operator app and its report API aren't in Splice `main`, and #1107 commits to its report API three months after its own approval. Milestones 1 to 4 don't wait for it: Milestone 3 is built and tested against #1107's published report format, with a stub API on LocalNet. Checks on real reports are in Milestone 5, on #1107's DevNet dSync and on Mainnet dSyncs after it.
- **Report format changes.** If #1107's report format changes during review or delivery, the report reader changes with it. A change that affects scope goes to the Committee.
- **Operator access.** The report API is authenticated. Without a read-only credential or signed exports from the operator, report checks return `unknown`.
- **Off-ledger terms.** Discounts and burn delays are agreed off-ledger. If they aren't shared, burn checks return `unknown`.

## Constraints, Limitations and Out of Scope

- The tool can't prove an operator report is complete. Participant evidence is a lower bound and only covers participants that run the adapter.
- If the operator also runs every participant that supplies evidence, the report vs participants check isn't independent. The report shows who runs each participant.
- It can't check that an agreed discount is right, only that burns match the terms it's given.
- It doesn't enforce anything, change burn logic or add on-ledger checks. Enforcement is left to later CIP-0132 phases.

---

## Funding

**Total Funding Request:** 300,000 CC (240,000 CC delivery, 60,000 CC adoption-contingent)

### Payment Breakdown by Milestone

| Milestone | Committed Date | Payment | Payment Trigger |
| --- | --- | --- | --- |
| Milestone 1: Feasibility and Reference Profile | Week 2 | 40,000 CC | Committee acceptance of Milestone 1 |
| Milestone 2: Parameter Checker | Week 4 | 60,000 CC | Committee acceptance of Milestone 2 |
| Milestone 3: Participant Evidence and Reconciliation | Week 6 | 80,000 CC | Committee acceptance of Milestone 3 |
| Milestone 4: Validation and v1.0 Release | Week 8 | 60,000 CC | Committee acceptance of the v1.0 release |
| Milestone 5a: Live test network | Within 12 months | 20,000 CC | Four weeks of published reports from a live DevNet or TestNet dSync |
| Milestone 5b: Mainnet | Within 12 months | 40,000 CC | Mainnet use as defined in Milestone 5 |
| **Total** | | **300,000 CC** | |

### Cost Basis

TODO: team size and roles, person-weeks per milestone, and the USD value of 300,000 CC at the CC price on the submission date.

### Volatility Stipulation

The delivery milestones complete within 8 weeks. Milestone 5 depends on dSyncs going live, which this grant doesn't control, so it has a deadline of 12 months after grant approval and is forfeited if not met by then. The grant is denominated in fixed Canton Coin. Because the project can run past six months, the remaining milestones are re-evaluated at the six-month mark and renegotiated for significant USD/CC price volatility.

---

## Maintenance

We maintain the tool at no extra cost for 6 months after v1.0 is accepted:

- a compatible release within 30 days of a Splice release that changes the traffic report, traffic parameters, Scan endpoints or the `DedicatedSynchronizer` and `PaymasterTrafficPurchase` types;
- fixes for Critical or High security issues within 7 days;
- a reply to issues within 7 days, and a review of external PRs within 7 days.

After that, we ask for a separate maintenance grant only if usage justifies one.

## License

All code is released under Apache-2.0.

---

## Co-Marketing

Upon release, we will work with the Foundation on:

- an announcement of v1.0;
- a technical blog post on checking dSync traffic and burns, with a sample report;
- a demo at a Multi-Synchronizer SIG call.

---

## Motivation

CIP-0129 brings every production synchronizer into universal burn, with Phase 1 targeted for Q1 2027, and the roadmap expects 100+ dedicated synchronizers by 2028. Under CIP-0132 each one reports its own traffic and pays through a paymaster, with discounts and burn delays agreed off-ledger. SVs can't see traffic on synchronizers they don't operate, so today they have to take the operator's numbers as given. That works with a handful of dSyncs. It won't work at 100.

This tool is useful to three groups:

- **dSync operators** can check their own setup before they report, and show SVs evidence instead of assurances.
- **Participants on a dSync** can confirm the traffic they generated is being reported and paid for.
- **SVs** can look at reproducible evidence when they vote on registrations and discounts.

Every registered dSync can use it, and so can every SV that votes on registrations and discounts. We don't yet know how many operators will run it. The external reviewer targets in Milestones 1 to 4 are the first real signal, and Milestone 5 is paid only if dSyncs use the tool. We will be talking to the Multi-Synchronizer and Tokenomics SIGs from week one.

---

## Rationale

- **Focus on under-burn.** CIP-0132 already ensures on-ledger that rewards can't exceed the burn, so over-reporting can't mint extra. The gap is under-reporting and under-burning, and that's what this tool checks.
- **Check before enforcing.** Phase 1 is trust-based by design. Before anyone builds enforcement, the ecosystem needs to know what can actually be measured. This tool answers that question.
- **No protocol changes.** Everything is read-only, so it can be used right away without a CIP, an upgrade or SV coordination.
- **Can't cause outages.** The tool never blocks traffic and adds no dependency on the Global Synchronizer, so a wrong result can't take a dSync down.
- **Uses what exists.** It's built on topology, Scan and participant admin APIs plus the #1107 traffic report. #1107 builds the report and the burn path and leaves comparing them to the operator. This tool does that comparison and doesn't touch burn logic, so it doesn't overlap with #1107.
- **Keeps the evidence.** #1107 keeps report totals for at least a month. The tool archives each report with its hash, so there is still something to audit after that.
- **Says when it doesn't know.** Missing data, including off-ledger discount terms, is reported as `unknown`, and nothing is flagged until its inputs are final, so operators aren't flagged because an API didn't return something or a burn is still inside its delay.
- **Participant data stays local.** The adapter publishes totals and hashes, not events, and operators choose what to share.
- **Usable early.** The parameter checker ships in week 4 and works without the rest, so operators get value before the full release.
- **Why not ZK or TEE proofs:** they give stronger guarantees but are a much bigger, research-heavy project. They make more sense once this tool has shown which data can be trusted.
- **Why not protocol enforcement:** it needs a CIP and protocol changes, and CIP-0132 explicitly leaves stricter enforcement to later phases.
- **Why not per-operator scripts:** they don't give SVs a consistent format to compare across dSyncs.
- **Why not manual SV review:** it doesn't scale to 100+ dSyncs and gives no independent check.

---
