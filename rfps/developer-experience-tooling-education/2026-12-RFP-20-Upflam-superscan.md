## Development Fund Proposal

### Proposal Information

| Field | Details |
|---|---|
| **Author** | Vinh |
| **Organization** | Upflam ([superscan.cc](https://superscan.cc)) |
| **RFP** | RFP 20, Indexers and Observability, network-wide (primary). RFP 5, Multi-Synchronizer Support (secondary). RFP 9, Governance Automation (secondary). |
| **Champion** | Brandon Young @beezybarg, Send |
| **Total Funding Request** | Up to 10,050,000 CC: 7,800,000 CC for delivery and maintenance, plus 750,000 CC for each dedicated synchronizer that adopts Superscan (up to 3) |
| **Project Duration** | Open-source release (M1) 4 weeks after grant approval; M2 and M3 delivered concurrently at 8 weeks; 12 months of service and maintenance from M3 acceptance |
| **Status** | Submitted |
| **PR** | [#1366](https://github.com/canton-foundation/canton-dev-fund/pull/1366/changes) |
| **Created** | 2026-12-10 |
| **Approved** | |
| **Label** | rfp-20:indexers-observability |

---

## Abstract

Today, Canton has no feature-rich open-source, network-wide explorer. Each Super Validator runs Scan app contains an API and a minimal UI. The scan app providing raw continous stream of data for programaticlly consumer. It's userful to see a stream of events, but limited when it come to daily practical user from an end user perspective. Almost all data is dervived from the contracts, and parse the content inside. As in, data isn't available on a quick make this request, see the result. Other explorers are closed-source and/or commercial, and often also being enrich by commercial third party API.

This also a bigger problem for **Dedicated synchronizers**. The roadmap targets 100+ dedicated synchronizers on MainNet. Each one has a sequencers, mediators, scan..similarly to the gSYnc, and their users and developer will expect an explorer. Today every dedicated synchronizer operator has two choices: build an explorer and monitoring stack from scratch, or pay a commercial vendor to integrate a closed product with its synchronizer.

A defitiontion of feature rich is to providing information that server end-user and developer on day to day basis:

- Comon on-ledger data operation: update, party, contract, real time CC balance, SV voting price, round info, network info(minting curve, DSO, serial)
- Total CC per validators
- CC Balancer per paty, party history
- Search: to be able to find anything: update, contract by their id, by the choice, or by the template
- Network wide traffic consumption
- Governance: voting data
- Staking: who lock what, for whom to when
- DevFund activities
- Basic CIP-56 tokens info (supply overtime, tx volume)
- Tx submiting vs confirming per validator/party
- Vetted DAR per validator.
- Serving raw batch scan data in a compression form for history retrieval, instead of hitting Scan API from genesis.

Besides exploring, metric-bases, operation insights data also userful:

- SV's Scan, sequencer and mediator health.
- Is CIP-56 registry actually settling transfers, or only answering health checks? 
- Where did this particular [round](https://superscan.cc/rounds)'s rewards go, how much traffic was burned during it?
- Traffic consumption: velocity, volume 
- Success/fail ratio of transactions?
- Are all SVs' price feeds in sync?
- How many validators, and which one has vetted a package?

**Superscan** is a Canton explorer and network monitor. It has run in production on MainNet at [superscan.cc](https://superscan.cc) since August 2026. It has five components:

- **Indexer:** a Go pipeline over the public Scan API and Utility Registry API. It handles updates, verdicts, ACS snapshots, rounds, rewards, governance, locks, dev-fund, traffic, contracts and more, stored in PostgreSQL/TimescaleDB.
- **Prober:** runs several kinds of active checks, from endpoint uptime to real token-standard transfer and allocation calls. It runs from multiple locations, so results are measured from more than one vantage point.
- **API:** a typed HTTP API. Also, a BFT-quorum-verified caching Scan proxy(can replace the validator scan proxy), and a CIP-56 Registry Router.
- **UI:** a React explorer we see on [superscan](https://superscan.cc) today.
- **Data Lake:** TimescaleDB that has been heavily tuned to support the workload on spinning disks (for cheap storage) as the primary datastore. Spinning disks are chosen so anyone can run it on commodity hardware.

Superscan rely on Canton Protocol only(Scan and Token Standard API), so it can be expaned and deploy to any synchronizer. It doesn't rely on any commercial API to enrich its data.

On top of the usual explorer features (parties, validators, transactions, governance, votes, governance locks, reward emission, ...), it adds:

- **Token and LP Indexing:** every CIP-56 instrument from about 450 token admins, with registry metadata, supply, holders' activity and USD prices. Liquidity-pool (LP) tokens are recognized as shares of their pool. Each one shows the pool's two tokens and is priced at the pool's value divided by the LP tokens issued. Launchpad tokens are priced from their bonding curve or pool. Issuers, traders and analysts can see the DeFi activity on Canton in one place.
- **SV Monitoring:** multi-location probes of every SV's Scan, SV app, sequencer gRPC and P2P endpoints, plus on-ledger `SvStatusReport` data. From these it builds uptime and latency series, BFT-quorum availability, incidents with permalinks, and hosting-diversity data.
- **Registry Monitoring:** liveness checks on CIP-56 registry endpoints, and **real transfer and allocation probes** that create, detect, resolve and withdraw token-standard transfers on MainNet every 10 minutes. These measure whether a registry settles, not just whether it is up.
- **Network Upgrade Announcements:** a banner at the top of every page announces the next logical synchronizer upgrade (LSU) once an SV vote schedules or proposes it. It shows the upgrade time in UTC, a live countdown, and whether the upgrade is *scheduled* (vote accepted) or *proposed* (vote still open), and it links to the governing vote. Validators, apps and exchanges get advance notice of network upgrades straight from on-ledger governance, without following SV channels.

Most of this already exists and runs in production. This proposal asks the Foundation to fund:

1. **Releasing the full Superscan stack as open source under Apache 2.0 (M1).** This includes the indexer, prober, API and UI, with SV monitoring, registry monitoring, network upgrade announcements, the Scan proxy and the Registry Router, all as they run on [superscan.cc](https://superscan.cc) today.
2. **Dedicated synchronizer support and synchronizer awareness (M2).** Any dedicated synchronizer operator can deploy Superscan as its own explorer and monitor. The prober watches its sequencers and mediators, and the indexer reads the dedicated synchronizer's own Scan API, the same way it reads the Global Synchronizer's. Every record carries its synchronizer, so activity on a dedicated synchronizer links back to the Global Synchronizer: reassignments, the traffic and fees paid in Canton Coin, and the parties and assets active on both.
3. **Network hardening (M3).** This covers bootstrapping a new Superscan instance from a peer's snapshot, an open probe agent that independent operators can run, and registry probes that work for any CIP-56 registry with a pluggable signer.
4. **Maintaining the open-source repository for 12 months, starting right after M3 is accepted.** New CIPs and new indexer requirements get supported as they land. A recent example is our support for CIP-127, which shows [on-ledger governance locks](https://superscan.cc/locks).
5. **Adoption rewards for dedicated synchronizers.** 0.75M CC is paid for each dedicated synchronizer that runs Superscan in production.

## RFP Alignment

Superscan responds to **RFP 20, Indexers and Observability (network-wide)**. The RFP asks for "network activity reporting, observability dashboards, and deployable on-premise or hosted visibility tools" that preserve Canton's privacy boundaries. Superscan is that kind of tool, and it is already deployed.

It also serves **RFP 5, Multi-Synchronizer Support**. That RFP asks for multi-synchronizer capability to be "proliferated across the existing tooling to support the further expansion and growth of the network." An explorer and monitor that a dedicated synchronizer can deploy on day one is part of that tooling.

It also serves **RFP 9, Governance Automation**, because it makes DSO vote requests, vote history, CIP-127 locks and synchronizer-upgrade schedules publicly accessible through a web UI anyone can consume.

**RFP 20 questions**

1. **Data required.** Superscan uses four classes of data:
   - *(a) Public DSO state from the Scan API.* This covers rounds, `AmuletRules`, `DsoRules`, `VoteRequest`, `SvStatusReport`, `AmuletPriceVote`, `ValidatorLicense`, reward coupons, `Amulet` and `LockedAmulet`, governance locks, traffic, and token-standard `EventLog_HoldingsChange`.
   - *(b) Mediator verdict metadata from Scan `/v0/events`.* This covers informees, confirming parties, traffic envelopes and app-activity records.
   - *(c) Active measurements.* These are probes of SV and synchronizer endpoints and registry endpoints, and real transfers signed by a dedicated probe party.
   - *(d) Registry and trading venue APIs.* This covers CIP-56 registry APIs (such as the DA Utility Registry) and LP token and pool data from trading venues (such as Tradecraft).
2. **Where it comes from.** Classes (a) and (b) are publicly observable through any SV's Scan on the Global Synchronizer, and through a dedicated synchronizer's own Scan API. Class (c) is generated by Superscan itself. Class (d) comes from the asset issuer's registry or the trading venue. These sources are likely to differ between synchronizers, so each one needs its own adapter.
3. **If involved-party metadata stops being public.** Class (b) is the only dependency on it, and it is isolated. Today it drives party activity counts, the "last active" column for validators, verdict-based token activity and throughput rollups. The data-source matrix published in M1 marks every feature that depends on class (b). If verdict metadata exposure changes, Upflam will make those features fall back to class (a) data under the service and maintenance commitment wherever an equivalent exists (for example, token activity from `EventLog_HoldingsChange` and validator liveness from `ValidatorLivenessActivityRecord`). Features with no equivalent will be clearly labeled as degraded. SV monitoring, registry monitoring, rewards, rounds, governance, locks and CC balances depend only on classes (a) and (c), so they are unaffected. Dedicated synchronizer deployments read the same classes of data from the dedicated synchronizer's Scan API, so the same fallbacks apply.
4. **Privacy, access control and selective disclosure.** On the Global Synchronizer, Superscan shows only what Scan already makes public. On a dedicated synchronizer, Superscan shows only what that synchronizer's Scan API makes public, and the operator decides whether its explorer is public, restricted to its members, or internal only. Superscan never needs Ledger API credentials or access to anyone's participant. Registry probes use a dedicated, publicly identified probe party (`superscan-probe::…`) that holds only test balances.

## Licensing and Open-Source Posture

All grant-funded software, including the existing codebase (about 51k lines of Go and 32k lines of TypeScript, 369 commits, built since June 2026), will be released under Apache 2.0 with full source on public GitHub:

- **superscan-indexer:** Go ingestion pipelines over Scan `v2/updates`, `/v0/events`, `/v2/state/acs` and the related endpoints. Idempotent pipelines, each with its own cursor. Decoders for Splice templates. PostgreSQL/TimescaleDB schema and migrations (dbmate, sqlc).
- **superscan-api:** an HTTP API (`/api/0/…`). A **Scan proxy** that caches responses, routes by SV health, and checks consensus-critical routes against a BFT quorum of SV Scans. A **CIP-56 Registry Router** that gives one party-addressed URL shape across registries.
- **superscan-probe:** the probe agent. It runs SV and synchronizer endpoint health checks and registry transfer and allocation probes, with a pluggable signer.
- **superscan-ui:** the React 19 explorer and its design-system package, which can be embedded in the Go binary or served separately. It supports branding for each deployment, so a dedicated synchronizer can run it under its own name.
- **superscan-deploy:** Docker Compose and Helm charts, Grafana dashboards, and operator runbooks for the Global Synchronizer and dedicated synchronizers.
- **Documentation:** architecture, data-source classification per feature (public, verdict-derived, registry API), and accounting notes on rewards and burns.

Any organization can self-host the full stack without depending on Upflam. Upflam will keep running [superscan.cc](https://superscan.cc) as a free public reference deployment on the same code.

## Specification

### 1. Objective

Give every synchronizer on Canton, the Global Synchronizer and every dedicated synchronizer, an open, self-hostable explorer and network monitor. It should let anyone see and independently verify the health of the infrastructure and registries they rely on, alongside the standard explorer views. It should then be adopted by dedicated synchronizer operators, SVs, validators, registries and wallets as shared infrastructure.

### 2. Implementation Mechanics

#### Built and running today (released in M1)

**Indexer (Scan → Postgres).** One Go binary runs a set of background pipelines. Each pipeline has a cursor in a `cursor` table, is idempotent, and fails fast. The main ingester pages through `POST /v0/events` and stores updates, events and verdicts. It rotates round-robin across all MainNet SV Scans so that no single SV is a dependency. Downstream pipelines decode Splice templates into normalized tables:

- **Rounds:** `OpenMiningRound` through `ClosedMiningRound`, with phase timelines.
- **Rewards:** app, validator, SV, liveness and faucet coupons, `RewardCouponV2` (CIP-104), `DevelopmentFundCoupon`, and `UnclaimedActivityRecord`. Each is valued in CC and USD per round and tracked through issued, minted, expired and unclaimed.
- **Burns and traffic:** traffic purchases, preapproval burns, and a burn ratio (traffic USD burned against app rewards minted). Apps are grouped by hosting validator.
- **Governance:** `VoteRequest` chains, vote changes, outcomes, and the logical synchronizer upgrade schedule (see Network Upgrade Announcements below).
- **Locks:** CIP-127 `GovernanceLock`, `GovernanceLockTransfer` and `GovernanceLockSubstitution`, covering SV, FA and provisional FA locks and vesting.
- **Parties and holdings:** `Amulet` and `LockedAmulet` balances with history, transfers, `TransferPreapproval`, external-party transfer commands, and token-standard `EventLog_HoldingsChange`.
- **Validators:** `ValidatorLicense`, version, last report, and `MemberTraffic`.
- **Tokens:** CIP-56 registry metadata, supply and activity for about 450 token admins. Instruments and metadata are synced from the registries, and activity per admin is rolled up from the ledger (transactions, parties, top submitters, top featured apps).
- **Liquidity pools and prices:** LP tokens issued by DEX pools (Tradecraft today) are identified as pool shares and linked to the pool's two tokens. A pool token's price is what the pool holds on both sides, valued token by token, divided by the LP tokens issued, so its market cap is about the pool's size. Launchpad tokens (Supanova today) are priced from their bonding curve before graduation and from their pool after. Pegged tokens take their peg (USD stablecoins at $1, and wrapped BTC, ETH and SOL at spot). Every CC amount is converted to USD at Superscan's own Amulet price (the average of the SVs' price votes), so every USD figure on the site uses one rate.

The `contracts` table is bootstrapped from ACS snapshots (`/v2/state/acs`) and backfilled with older archived data from Scan update streams. The system handles about 100,000 MainNet transactions per hour.

Prometheus/Grafana is used to track and alert on all ingestion (how long each run takes, when it last ran) and on slow queries that drift from their normal rate.

**SV Monitoring.** Probes run from at least two locations, about every 45 seconds per SV. Each probe checks:

- the Scan's HTTP status and latency, its self-reported uptime, and its ingestion lag (`/v2/updates`)
- SV app `/livez`
- sequencer gRPC health, and sequencer P2P reachability via reflection
- BFT TCP check

On-ledger `SvStatusReport` data adds mediator and participant synchronizer time, which marks lagging or down components. Results land in a TimescaleDB hypertable and are rolled up into 15-minute latency series and hourly, daily and lifetime uptime. Network-level BFT-quorum availability is tracked as well. A status transition opens an incident with a permalink and fires a webhook. An `svinfo` pipeline records each SV's hosting provider, region, ASN, Scan version, ingress software, DNS provider and registrar, so the network's infrastructure concentration is visible. SV price-vote cadence and reward weights are shown per SV.

**Registry Monitoring.** There are two layers:

1. *Liveness.* `registry/metadata/v1/info` is checked on every SV Scan and on each CIP-56 registry, with DNS, TLS, TTFB and an up, slow or down status.
2. *Real settlement probes.* Every 10 minutes the probe party runs a full CIP-56 lifecycle against the registry: it creates a transfer instruction and an allocation, detects them on-ledger, resolves the choice context through the registry's off-ledger API, and withdraws or cancels. Today this runs on MainNet against the DA Utility Registry (USDXLR). The probe measures whether a registry settles, which health checks cannot show. A registry can answer `/info` while its choice-context endpoint is broken, and only a real transfer exposes that.

**Network Upgrade Announcements.** An LSU is scheduled by a DSO rules config vote (`SRARC_SetConfig`) whose new config sets `nextScheduledLogicalSynchronizerUpgrade`. Superscan follows every vote chain and works out the next upgrade still ahead:

- An upgrade from an accepted vote is *scheduled*. One from an open vote is *proposed*. A scheduled upgrade wins over a proposed one, and the soonest of either kind is shown.
- A config vote that only carries over a schedule already in its base config is not counted as scheduling a new one.
- A site-wide strip at the top of every page shows the upgrade time in UTC, a live countdown and the state, and links to the vote. The governance page adds the topology freeze time, the new synchronizer serial and the protocol version.

Operators learn about an upgrade as soon as it is proposed on-ledger, and they can see its exact timing and status without relying on announcements in SV channels.

**API, Scan proxy and [Registry Router](https://docs.upflam.com/super-scan/api-registry).** The explorer API (`/api/0/…`) covers SVs, the registry, rewards, rounds, traffic, stats, tokens, governance, locks, parties, updates, contracts, validators and search. The **Scan proxy** (`/scan-api/*`) allowlists the external Scan routes. It caches responses and routes them by SV health for deterministic responses. It checks consensus-critical routes against a BFT quorum of SV Scans: on MainNet it fans out to 13 Scans and needs 7 matching answers. It has per-key rate limits and circuit breakers, which lets wallets and apps use Scan without trusting any single SV. The **Registry Router** (`/registry-router/<admin>/registry/...`) gives wallets one party-addressed CIP-56 URL. It resolves to the DSO Scan pool or to the right third-party registry.

**UI.** React 19, ECharts and Tailwind. The pages are:

- SV health and incidents
- registry status and incidents
- network stats, rounds and rewards
- exchanges (CC flows per venue)
- tokens and liquidity pools, with prices, supply, market cap and activity
- validators, and SV price votes
- governance and votes, and locks
- a site-wide network upgrade (LSU) banner with countdown
- updates, contracts and parties, with search

#### Dedicated synchronizer support and synchronizer awareness (M2)

A dedicated synchronizer has its own sequencers and mediators, and its own Scan API. Yet it is not an island: its assets can be reassigned to and from the Global Synchronizer, and its users pay for traffic in Canton Coin. M2 makes Superscan deployable by a dedicated synchronizer operator as that synchronizer's explorer and monitor, and makes every view synchronizer-aware so dedicated synchronizer activity links back to the Global Synchronizer:

- **Synchronizer-aware data model:** every indexed update, contract, event and probe result carries its synchronizer ID. A single deployment can show the Global Synchronizer and one or more dedicated synchronizers side by side. Every page (updates, contracts, parties, tokens, stats) can be filtered by synchronizer and shows which synchronizer each record is on.
- **Dedicated synchronizer Scan source:** the indexer reads each dedicated synchronizer's Scan API alongside the Global Synchronizer's. The same decoders feed the same tables, so holdings, CIP-56 transfers, allocations, parties and the explorer pages work unchanged.
- **Synchronizer monitoring:** the prober targets the dedicated synchronizer's sequencer and mediator endpoints (gRPC health, connectivity, latency). It also checks the dedicated synchronizer's Scan health and ingestion lag, using the same incident and uptime pipeline as SV monitoring.
- **Linking to the Global Synchronizer:**
  - *Reassignments:* each unassign event is linked to its matching assign event, across the Global Synchronizer and the dedicated synchronizer. A contract's or asset's full path across synchronizers can be followed from either side, and stuck or incomplete reassignments are flagged.
  - *Cross-synchronizer transactions:* a transaction on a dedicated synchronizer links to the Global Synchronizer updates it depends on or triggers. Examples are the reassignment of a holding in, a settlement on the dedicated synchronizer, and the reassignment back out.
  - *Parties and assets on both:* party and token pages show activity on every synchronizer together, with each record tagged by synchronizer.
  - *Traffic and Canton Coin:* traffic purchases and Canton Coin burned on the Global Synchronizer for a dedicated synchronizer's activity are attributed to that synchronizer. Its economic footprint in Canton Coin tokenomics becomes visible.
- **Upgrade announcements for the dedicated synchronizer:** the same upgrade banner and countdown, driven by the dedicated synchronizer's own upgrade schedule, so its users get the same advance notice as Global Synchronizer users.
- **Registry probes on the dedicated synchronizer:** real transfer and allocation probes for the CIP-56 assets the dedicated synchronizer hosts.
- **Deployment profile:** a dedicated synchronizer profile in Compose and Helm, branding and access modes (public, member-only or internal), and a runbook taking an operator from zero to a running explorer.

#### Network hardening (M3)

- *Bootstrap from a peer:* a new Superscan instance can import a snapshot from another Superscan instance, such as [superscan.cc](https://superscan.cc), instead of re-indexing the full history from SV Scans. After the import it switches to streaming from the SV Scans. A new operator can be running in hours rather than days, and the SV Scans are not loaded by repeated full re-indexing.
- *Open probe agent:* a standalone probe binary that any SV, validator or dedicated synchronizer operator can run from their own location and report to any Superscan instance. This builds a decentralized vantage-point network.
- *Generalized registry probes:* configuration-driven probes for any CIP-56 registry. Today registry probes sign through Upflam's internal managed-wallet service. They will move to a pluggable signer interface, with the Wallet Gateway as the reference adapter.

### 3. Architectural Alignment

- On the Global Synchronizer, Superscan uses only public **Splice Scan APIs**, with the client generated from the Splice OpenAPI specs. On dedicated synchronizers, it uses each synchronizer's own **Scan API**. It needs no protocol changes and no privileged access.
- It supports the roadmap's **Network of Networks** direction. Each dedicated synchronizer gets observability on the day it launches, using the same tool and data model as the Global Synchronizer, and cross-synchronizer reassignments are visible.
- It treats the SV set as a BFT system. Reads rotate across all SVs, and the proxy verifies consensus-critical data against a quorum instead of trusting one Scan.
- It tracks **CIP-56** (the token standard and registry API), **CIP-104** (the reward coupon v2 / traffic-based app rewards), and **CIP-127** (governance locks). It will follow **CIP-0112 (Token Standard V2)** once ratified.
- It is built for the direction RFP 20 sets: verdict-derived features are isolated, labeled, and can be switched off, per item 3 under the RFP 20 questions above.
- It complements funded work rather than duplicating it:
  - **Canton Index** (InfraDAO) and **PQS** index a participant's *own* data.
  - **Hacken's Canton Monitor** is participant-local security monitoring.
  - **DA's SV Governance dApp** is where SVs *act* on governance.
  - Superscan is the network-wide public view across all of these, for every synchronizer. It does not replace the per-SV Scan UI. It aggregates and cross-checks all of the Scans.

### 4. Backward Compatibility

*No backward compatibility impact.* Superscan only reads from the network. Its only writes are probe transfers by its own probe party. Existing SVs, validators, synchronizers, registries and apps are unaffected. The public [superscan.cc](https://superscan.cc) URLs and API stay stable through the open-source transition.

## Milestones and Deliverables

Most of the functionality already exists, so most of the value arrives in **M1**: the full production stack is released as open source 4 weeks after grant approval. M2 and M3 add dedicated synchronizer support with synchronizer awareness, and network hardening. Separate engineers work on M2 and M3 at the same time, so both are delivered 8 weeks after grant approval. **Service and maintenance starts at M3 acceptance** and runs for 12 months. Dedicated synchronizer adoption rewards are paid as each adoption is verified.

The committee verifies each milestone against the public repository, the [superscan.cc](https://superscan.cc) reference deployment, and on-ledger evidence. Estimated delivery dates are measured from grant approval. Each milestone's deadline is 2 months after its estimated delivery date.

### Milestone 1: Open-Source Release of the Superscan Stack

- **Estimated Delivery:** 4 weeks after grant approval
- **Focus:** Release everything that runs on [superscan.cc](https://superscan.cc) today:
  - the indexer and all its pipelines (rounds, rewards, burns and traffic, governance, CIP-127 locks, parties and holdings, validators, tokens and LP token pricing, stats, exchanges)
  - the prober (SV monitoring and registry liveness and settlement probes)
  - network upgrade (LSU) announcements
  - the API, Scan proxy and Registry Router
  - the UI
  - the Grafana dashboard
- **Release work:**
  - Relicense under Apache 2.0, and split the repository into indexer, API, probe, UI and deploy.
  - Remove credentials and internal endpoints, and move all deployment specifics into documented configuration.
  - Docker Compose and Helm charts, plus runbooks for DevNet, TestNet and MainNet.
  - Document how to reach Scan from a self-hosted deployment (an SV-allowlisted IP or the operator's own validator Scan proxy).
- **Deliverables / Value Metrics:**
  - All repositories public under Apache 2.0, with CI and published container images.
  - Every feature on [superscan.cc](https://superscan.cc) at the time of release is reproducible from the public repositories.
  - Architecture docs and a data-source classification matrix (public Scan state, verdict-derived, active probes, or registry and venue APIs) for every feature.
- **Amount:** 3.0M CC

### Milestone 2: Dedicated Synchronizer Support and Synchronizer Awareness

- **Estimated Delivery:** 8 weeks after grant approval
- **Focus:** Everything in the dedicated synchronizer section above:
  - the synchronizer-aware data model, with synchronizer filters and tags on every page
  - indexing from each dedicated synchronizer's Scan API
  - links to the Global Synchronizer: reassignments, cross-synchronizer transactions, parties and assets on both, and traffic and Canton Coin attribution
  - sequencer and mediator monitoring and upgrade announcements for dedicated synchronizers
  - registry probes on dedicated synchronizers
  - the dedicated synchronizer deployment profile, with branding and access modes
- **Deliverables / Value Metrics:**
  - Superscan running against a dedicated synchronizer and the Global Synchronizer together (on DevNet or TestNet, or MainNet where available). The committee is shown the explorer, synchronizer monitoring, and an asset followed from the Global Synchronizer to the dedicated synchronizer and back.
  - If no public dedicated synchronizer is available, Upflam will run its own dedicated synchronizer to test against.
  - A runbook that takes a dedicated synchronizer operator from zero to a running explorer and monitor, published in the public repository. Production use by independent operators is rewarded separately under the dedicated synchronizer adoption reward.
- **Amount:** 2.0M CC

### Milestone 3: Network Hardening

- **Estimated Delivery:** 8 weeks after grant approval
- **Focus:**
  - Bootstrap a new Superscan instance from another Superscan peer instead of re-indexing the full history from SV Scans. A new operator can spin up their own instance quickly, import data from a snapshot, and then switch to streaming from the SV Scans.
  - Configuration-driven registry probes for any CIP-56 registry, with a pluggable signer (the Wallet Gateway is the reference adapter).
  - A standalone open probe agent that independent operators can run from their own locations, reporting into any Superscan instance.
- **Deliverables / Value Metrics:**
  - Documentation and tooling that let an independent operator run their own Superscan instance and import snapshot data from [superscan.cc](https://superscan.cc).
  - Probe agents from at least **2 independent operators** (beyond Upflam) reporting into [superscan.cc](https://superscan.cc).
  - Real transfer and allocation probes running on MainNet against at least **2 CIP-56 registries**.
- **Amount:** 1.0M CC

### Service and Maintenance: Annual, Paid Quarterly, Starting at M3

- **Term:** 12 months from **M3 acceptance**, renewable each year by committee decision.
- **Scope:**
  - Support for new CIPs as they are ratified, with indexer, API and UI changes so each CIP has data behind it. CIP-127 governance locks are the model for this.
  - Compatibility with every Canton/Splice MainNet release, including new templates, Scan API changes, migration-ID changes and synchronizer upgrades.
  - New indexer requirements from the ecosystem and the Foundation. Decoders kept current, including Token Standard V2 when ratified.
  - CVE triage within SLAs based on severity, issue triage, and review of community PRs.
  - Support for dedicated synchronizer operators deploying Superscan.
  - [superscan.cc](https://superscan.cc) kept running as the free public MainNet, TestNet and DevNet reference deployment.
  - A quarterly maintenance report listing the CIPs supported, releases tracked, issues and PRs handled, and the deployments known.
- **Amount:** 0.45M CC per quarter (1.8M CC per year). This covers engineering upkeep and the reference infrastructure: compute, Postgres storage for full history, probe hosts in several regions, CI and image hosting, and Canton traffic fees for probe transfers. Bespoke integrations and private support contracts are not included.

### Adoption Reward: Dedicated Synchronizer Deployments

- **Trigger:** A dedicated synchronizer, operated by an organization independent of Upflam, runs Superscan in production as its explorer and/or monitor.
- **Evidence:** The deployment runs from the open-source release. It is connected to the dedicated synchronizer and has been in continuous operation for at least 30 days. The operator confirms the deployment to the committee, either publicly or under NDA.
- **Amount:** 0.75M CC per dedicated synchronizer. This proposal requests up to **3** within the 12-month service and maintenance term (up to 2.25M CC). Further adoptions can be added by committee decision at the same rate.

## Acceptance Criteria

The Tech & Ops Committee will evaluate completion based on:

- Deliverables completed as specified and available in public repositories under Apache 2.0.
- Demonstrated operational readiness: real MainNet SVs, registries, synchronizers and integrators using the system, not fixture data.
- Documentation sufficient for an operator to self-host without Upflam.
- Alignment with the stated value metrics, evidenced by the public repository, the [superscan.cc](https://superscan.cc) deployment, probe-agent ingest logs, and on-ledger probe transactions.

Project-specific conditions:

- Milestones 1–3 are verified against the public repository, so acceptance of each requires the corresponding code to be released.
- Registry probe transactions are verifiable on-ledger: they come from the publicly identified probe party, and the committee receives update IDs.
- A dedicated synchronizer counts toward an adoption reward only if its operator is independent of Upflam, it runs the open-source release, and it is in production use.
- No milestone is accepted on the basis of test coverage or feature completeness alone.

## Funding

**Total Funding Request:** Up to 10.05M CC. This is 6.0M CC for engineering milestones, 1.8M CC for one year of service and maintenance, and up to 2.25M CC in dedicated synchronizer adoption rewards.

### Payment Breakdown

| **Item** | **Estimated Delivery** | **Trigger** | **Amount (CC)** |
| --- | --- | --- | --- |
| M1: Open-Source Release of the Superscan Stack | 4 weeks | Committee acceptance | 3.0M |
| M2: Dedicated Synchronizer Support and Synchronizer Awareness | 8 weeks | Committee acceptance | 2.0M |
| M3: Network Hardening | 8 weeks | Committee acceptance | 1.0M |
| **Engineering total** | | | **6.0M** |
| Service & maintenance Q1 | Months 1–3 after M3 | Quarterly report | 0.45M |
| Service & maintenance Q2 | Months 4–6 after M3 | Quarterly report | 0.45M |
| Service & maintenance Q3 | Months 7–9 after M3 | Quarterly report | 0.45M |
| Service & maintenance Q4 | Months 10–12 after M3 | Quarterly report | 0.45M |
| **Service & maintenance total (year 1)** | | | **1.8M** |
| Dedicated synchronizer adoption #1 | On adoption | Adoption evidence | 0.75M |
| Dedicated synchronizer adoption #2 | On adoption | Adoption evidence | 0.75M |
| Dedicated synchronizer adoption #3 | On adoption | Adoption evidence | 0.75M |
| **Adoption rewards (maximum)** | | | **2.25M** |
| **Total (maximum)** | | | **10.05M** |

Without any dedicated synchronizer adoption, the request is 7.8M CC. Each adoption adds 0.75M CC, so 1 adoption makes 8.55M CC, 2 make 9.3M CC and 3 make 10.05M CC.

### Volatility Stipulation

Engineering delivery completes within 8 weeks. The service and maintenance term runs 12 months from M3 acceptance, and adoption rewards can be paid at any point during it. The grant is denominated in fixed Canton Coin, and the committee will re-evaluate the service and maintenance portion at the 9-month mark.

## Co-Marketing

Upon release, Upflam will collaborate with the Foundation on:

- Announcing the open-source release (M1) and the dedicated synchronizer support (M2).
- A case study with each dedicated synchronizer that adopts Superscan.
- A technical blog series on reading Canton network data: reward emission and burn, rounds, CIP-127 locks, BFT-verified Scan reads, registry settlement probing, and observability for dedicated synchronizers.
- A quarterly public **Network Health Report** built from SV, synchronizer and registry monitoring data (uptime, incidents, hosting diversity), co-published with the Foundation.
- A working session on monitoring and alerting for SV and dedicated synchronizer operators.
- Promotion of Superscan and the Upflam team through Foundation channels.

## Motivation

A network is only as trustworthy as people's ability to see what it is doing. Today on Canton:

- **Dedicated synchronizer operators** launch without an explorer or monitoring stack. Each one either builds its own or pays a vendor to integrate a closed product. With 100+ dedicated synchronizers on the roadmap, that is 100+ duplicated builds or 100+ vendor contracts. An open, deployable Superscan makes observability a default part of launching a synchronizer, and it uses one data model across the whole Network of Networks. Users, issuers and the Foundation then see every synchronizer the same way.
- **SVs and the Foundation** cannot see, in one place and from outside, which SV nodes are degraded, how often the BFT quorum is at risk, or how concentrated SV hosting is.
- **Token issuers and wallets** depend on CIP-56 registries, but they have no independent signal that a registry is actually settling transfers. A registry can pass health checks while its choice-context API is broken. Superscan's settlement probes catch this. Health checks do not.
- **Validators, app providers and analysts** need to understand reward emission, burn, traffic and featured-app activity per round. Today they rebuild it from raw Scan responses or rely on closed-source explorers.
- **Validators, apps and exchanges** must prepare for every logical synchronizer upgrade. Today they learn about one from SV channels, often late. Superscan reads the schedule straight from on-ledger governance and shows it on every page, with a countdown, from the moment it is proposed.
- **Governance participants** need a readable record of vote requests, votes, outcomes and locks that does not depend on one SV's UI.
- **Wallets and apps** call Scan directly and trust whichever SV they hit. A BFT-verified proxy and a single Registry Router remove that trust assumption and the integration work behind it.

The audience is every dedicated synchronizer operator, every SV (13 on MainNet), every validator operator, every CIP-56 registry and issuer (about 450 token admins indexed today), and every wallet or exchange that reads Scan. An open, self-hostable implementation turns a single operator's explorer into shared infrastructure that the ecosystem can verify, fork and keep alive no matter who operates it.

## Demand

_TBD: add letters or statements of support (dedicated synchronizer operators planning to deploy, SVs subscribing to monitoring, registries asking for probes, wallets and apps using the Scan proxy or Registry Router), [superscan.cc](https://superscan.cc) usage figures (monthly users, API calls), and any incidents Superscan detected first._

## Rationale

**Why fund a running system.** Superscan has run on MainNet since August 2026 at about 100k transactions per hour. A three-person team has built it since June 2026, in roughly 370 commits. The Foundation gets a proven system with real incident history, not a plan, and most of the value is delivered in the first 4 weeks. Open-sourcing it, generalizing it for dedicated synchronizers and maintaining it are exactly the parts that a commercially run explorer has no reason to pay for.

**Why reward dedicated synchronizer adoption.** Each dedicated synchronizer that adopts Superscan avoids building its own explorer and monitoring stack, which is far more than 0.75M CC of engineering per synchronizer. It also joins a shared data model the whole network can read. Paying on verified production adoption means the Foundation pays for the outcome it wants, observability across the Network of Networks, and not for shelfware.

**Why maintenance follows M3.** An open-source explorer is only useful if it keeps up with the network. CIPs, Splice releases and synchronizer upgrades land continuously, and a release that falls behind for a quarter loses its users. Until M3, keeping up with the network is part of the engineering milestones. Maintenance starts once the full stack (M1–M3) has been delivered, and it covers that complete stack for the next 12 months.

**Why open source.** An explorer and monitor is only credible if people can check how its numbers are computed. Reward accounting, uptime methods and probe logic should be public and reproducible. Upflam's commercial interest is in running the reference deployment and offering paid API tiers and integration services. It is not in owning how the network gets measured.

**Why only the Scan API.** On the Global Synchronizer, network-wide data is, by design, the DSO's public state, and Scan serves exactly that. A dedicated synchronizer's Scan API plays the same role for that synchronizer. Reading Scan (and cross-checking several SVs where there are several) keeps Superscan within Canton's privacy model, and it means Superscan never needs access to anyone's participant. Participant-local indexing is left to the tools built for it, such as PQS and Canton Index. Verdict-derived features are isolated, so the core keeps working as protocol metadata exposure tightens.

**Why active probes.** Passive indexing shows what happened. It cannot show what is failing to happen. Real transfer and allocation probes, plus endpoint probes from several locations, are the only way to measure whether the network's critical services work from a user's point of view.

**Alternatives considered.**
- *Extending the per-SV Scan UI.* It is scoped to one SV's view and to Splice's release cadence. It is not meant to monitor other SVs, third-party registries or dedicated synchronizers. The Scan UI is also part of every SV deployment, so extending it would add significant operational complexity and code to the Splice codebase.
- *Building on PQS or Canton Index.* Those index a participant's own contracts and require access to a participant node. They do not cover network-wide DSO state or endpoint health. Superscan's goal is to let anyone index network data from the Scan API.
- *Relying on closed commercial explorers.* Their methods and data are not reviewable, continuity depends on one vendor, and each dedicated synchronizer has to negotiate its own integration.

Superscan complements all three and reuses Splice's own OpenAPI definitions instead of re-implementing them.
