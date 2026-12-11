## Development Fund Proposal

| Field | Details |
|---|---|
| **Author** | Nick Payiatis |
| **Organization** | Ingest (ingestdata.ai) |
| **RFP** | RFP 20, Indexers (node-local and network-wide) |
| **Champion** | Needs Champion |
| **Total Funding Request** | Up to 1,750,000 CC |
| **Project Duration** | 12 weeks of delivery, a 9-month adoption window, 12 months of upkeep |
| **Status** | Submitted |
| **Created** | 2026-12-10 |

---

# Open Reward and Traffic Tables

## Abstract

A Featured App team cannot answer a simple question from one place: what did we earn, what did we spend on traffic, and what rewards did we net? Rewards are on Scan. Traffic cost sits partly on Scan and partly on each validator the team runs. Teams that run more than one validator have to reconcile the data themselves.

We will build open-source software that a team runs in its own network. It pulls the public network data from Scan and the team's own validator data into one database, and builds a small set of SQL tables: rewards, traffic cost and net rewards, per mining round, for each validator and for all of the team's validators combined. It is built for traffic-based app rewards (CIP-0104), not for activity markers.

The request is up to 1,750,000 CC. 350,000 CC pays for a working deployment on a test network, 525,000 CC pays for the full build and twelve months of upkeep, and up to 875,000 CC is paid only on adoption by independent teams.

---

## Specification

### 1. Objective

One set of tables, in the team's own database, that shows for every round, for each validator the team runs and for all of them combined:

- what the team earned in app and validator rewards
- what traffic it used and what that cost in CC and USD at the round's rate
- what rewards were netted

Traffic is also shown split into free base-rate and paid traffic, which only the node can report.

**In scope:** two connectors, the SQL tables, a rules file that records which reward and fee rules applied in which round, documentation, and twelve months of upkeep.

**Out of scope:** a public dataset or explorer, a dashboard product, a query API, accounting journals, activity-marker compliance figures, and any data about parties the team does not host.

### 2. Implementation Mechanics

**Public-data connector.** Connects to the Scan service that the team's validator already uses. It loads reward coupons per provider and round, round totals, traffic purchases (`AmuletRules_BuyMemberTraffic`), member traffic status, Featured App rights, the traffic parameters on `AmuletRules`, and the CIP-0104 activity records that Scan serves on `/v0/events`. Loads are incremental and resumable, keyed on `update_id` and `contract_id`.

**Validator-data connector.** Reads two things on the team's own node, both read-only. First, the participant's ledger store (PQS, Postgres) through a role with `SELECT` only. Second, the node's traffic metrics. Paid traffic over a window is the change in `extra-traffic-consumed`. Free traffic is total charged traffic (`event-delivered-cost` plus `event-rejected-cost`) minus paid. The counters reset on restart and across synchronizer migrations, so the connector samples them on a schedule and stores the samples.

**Tables.** Plain SQL models, shipped as a dbt package, with Postgres as the default destination. Snowflake, BigQuery and Databricks are also supported destinations. Four tables: rewards by round, traffic by round, net by round, and rule versions. Every figure carries the round, the validator, the source it came from and the rule version in force.

**Rules file.** A versioned file that records reward and fee rule changes by effective round, starting with the CIP-0104 switch. A rule change is a new entry in the file, not a code change.

**Where it runs.** Inside the team's network, as a container. Nothing leaves the team's network. Ingest hosts nothing and sees no data.

**What it looks like.** A clickable mock of the setup screen and the tables, with example figures, is at [ingestdata.ai/products/canton](https://ingestdata.ai/products/canton).

### 3. Architectural Alignment

No change to Canton, Splice, Daml or any API is needed. The software only reads.

RFP 20 asks four questions.

| Table input | Data required | Class | If involved-party metadata stops being public |
|---|---|---|---|
| Rewards per provider and round | Reward coupons, round totals | Publicly observable (DSO-visible) | Unaffected |
| Traffic purchases and prices | `AmuletRules_BuyMemberTraffic`, member traffic status, `AmuletRules` parameters | Publicly observable (DSO-visible) | Unaffected |
| Attributed traffic per provider | CIP-0104 activity records on Scan | Publicly observable, an intended CIP-0104 output | Unaffected if Scan keeps publishing per-provider records. Otherwise the table falls back to the node's own data for the team's parties |
| Traffic per validator, with the free and paid split | The node's traffic metrics | Node-local | Unaffected |
| Detail for the team's own parties | The team's PQS | Node-local | Unaffected |

**Privacy and access.** The software reads only the team's own node and public Scan data. It holds no signing keys, submits no transactions and cannot write to the ledger. It does not read informees, confirmers or submitters of other parties' transactions. Node access is a read-only database role and a metrics endpoint that the team grants and can revoke. Who can see the tables is controlled by the team's own database permissions.

### 4. Backward Compatibility

No backward compatibility impact.

---

## Milestones and Deliverables

### Milestone 1: Test network deployment

Estimated delivery: week 4 from approval. Payable upon completion, once the Committee accepts it, including if it is delivered earlier.

Deliverables:

- Public Apache-2.0 repository, `github.com/Ingest-data-AI/canton-reward-tables`, with the public-data connector, the rules file and the rewards table.
- A working deployment on LocalNet (Canton Network Quickstart), started from a single documented command.
- Automated tests, run in public CI.

Acceptance:

- For 100 consecutive rounds on LocalNet, the sum of app reward amounts in the table equals each round's total as reported by Scan.
- A stopped and restarted load produces the same table as an uninterrupted one.
- A reviewer can reproduce both results from the repository's instructions.

### Milestone 2: Full build

Estimated delivery: week 12 from approval.

Deliverables:

- The validator-data connector, the traffic and net tables, and reporting across more than one validator.
- The public-data connector running against DevNet Scan.
- A hosted documentation site with the install guide for a MainNet validator, including the read-only role, and a description of every table.
- Tests for the traffic calculations, including counter resets, in the same CI.

Acceptance:

- On DevNet, for 500 consecutive rounds, the sum of app reward amounts in the table equals each round's total as reported by Scan.
- On a running validator, paid traffic in the table over a 7-day window equals the change in Scan's `total_consumed` for that member over the same window.
- The free and paid split stays correct across a node restart during the test window.
- The net table reports two validators under one team separately and combined.

### Milestone 3: Adoption

Window: 9 months from Milestone 2 acceptance.

Paid per independent adopter, up to five. An adopter qualifies when a Featured App team or validator operator runs the open-source release against MainNet data. Ingest and its affiliates do not qualify.

---

## Acceptance Criteria

Acceptance criteria are listed under each milestone. Milestones 1 and 2 are checked against Scan's own figures. Milestone 3 is adoption on MainNet by independent teams and holds half of the grant.

---

## Funding

Up to 1,750,000 CC, fixed in CC. About USD 123,000 at USD 0.0703 per CC on 2026-12-10.

### Payment Breakdown

| Milestone | CC | Trigger |
|---|---:|---|
| 1. Test network deployment | 350,000 | Upon completion and Committee acceptance |
| 2. Full build, with 12 months of upkeep | 525,000 | Committee acceptance |
| 3. Adoption | up to 875,000 (175,000 per adopter, up to five) | Per qualifying adopter |
| **Total** | **1,750,000** | |

Without adoption, the Fund pays at most 875,000 CC.

### Volatility Stipulation

The grant is denominated in Canton Coin. If CC volatility materially changes its real value between acceptance and payment, Ingest and the Tech and Ops Committee will re-evaluate the affected amount.

---

## Co-Marketing

Ingest will coordinate the release announcement with the Foundation.

---

## Motivation

The forum shows the problem directly:

- A Featured App team found that two explorers gave different figures for the same app and did not know which to use. One of the causes named was that multi-validator setups are not captured ([forum 9466](https://forum.canton.network/t/9466), November 2026).
- An operator asked for programmatic access to the base-rate and paid traffic its node consumed. The answer was that the metrics do not split the two and the operator has to diff cumulative counters ([forum 9027](https://forum.canton.network/t/9027)).

The Foundation's Q2 2026 DevRel survey listed as a new request "a first-class reward/traffic attribution query API, replacing the per-team indexing pipelines Featured Apps build today." The Q3 survey shows more teams working from their own node's data: regular PQS use rose from 31% to 44%.

CIP-0104 raises the stakes. Once rewards follow traffic, a team's traffic cost and its reward are two sides of one calculation. The dry run on MainNet was scheduled to begin on 2026-12-08. App teams study the results through January, and a go-live vote is expected in late January or early February 2027 ([forum 9541](https://forum.canton.network/t/9541)). This software will ship after that study window. Its value is the ongoing reporting once rewards follow traffic.

---

## Rationale

**Why tables in the team's database.** Finance and operations teams already work in SQL and a warehouse. Tables need no new service to run or query language to learn.

**Why it runs in the team's network.** Traffic per validator comes from node data. Keeping the software next to the node means no private data moves and no one needs to trust Ingest.

**Overlap with other proposals.**

| Work | What it does | What this adds |
|---|---|---|
| Canton Index ([#319](https://github.com/canton-foundation/canton-dev-fund/pull/319), approved) | A query engine over PQS. Aggregations and roll-ups are out of scope for its grant | The aggregated reward and traffic tables, joined to Scan data |
| User-paid traffic accounting ([#527](https://github.com/canton-foundation/canton-dev-fund/pull/527), approved) | Node primitives to attribute traffic to users | Reporting on top. We will read those primitives when they ship |
| CCTools Network Record ([#1119](https://github.com/canton-foundation/canton-dev-fund/pull/1119), open) | A public daily file of per-application figures from public data | Node-local data a public file cannot hold: traffic for each of a team's validators, in the team's own database. No markers |

**Risks.** The CIP-0104 activity records are still marked experimental on Scan and may change, which is why twelve months of upkeep is included. The switch date may move, and the rules file handles either order. Milestone 2 needs read access to a DevNet Scan, which we will arrange through a sponsoring validator. Milestone 1 runs on LocalNet and needs no access. Adoption may be slow, and in that case half of the grant is not paid.

---

## Team

Ingest builds and runs data pipelines into customer warehouses as its business. The founders, Nick Payiatis and Ryan Loofbourrow, previously worked on blockchain data at Flipside Crypto. Nick also worked on crypto data at Squid.

No Canton code exists yet. The demo linked above is a mock with example figures. Milestone 1 is the first working software, and nothing is paid before it is accepted.

### Maintenance

Ingest maintains the software for twelve months after Milestone 2 acceptance, at no extra cost. That means a compatible release within 30 days of any Splice release or approved rule change that affects an input, including the CIP-0104 switch, and issues from adopters answered within five working days. After that, Ingest keeps maintaining it because it plans to offer a paid managed service for teams that do not want to run it themselves. No grant money funds that service, and the service uses the same open-source code. If Ingest stops maintaining the software, the Apache-2.0 code stays public, we will give 90 days notice, and we will offer the repository to the Foundation or an agreed successor.
