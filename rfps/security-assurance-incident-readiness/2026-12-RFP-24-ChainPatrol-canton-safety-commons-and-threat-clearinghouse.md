# Canton Safety Commons and Threat Clearinghouse

*Proposed and operated by ChainPatrol*

## Development Fund Proposal

| Field | Details |
|---|---|
| **Project** | Canton Safety Commons and Threat Clearinghouse |
| **Author** | Umar Ahmed (grants@chainpatrol.io, [github.com/umar-ahmed](https://github.com/umar-ahmed)) |
| **Organization** | ChainPatrol |
| **RFP** | TBD |
| **Champion** | TBD |
| **Label** | wallet-apps |
| **SIG Alignment** | Security (primary); Wallet Apps and Identity & Metadata (secondary) |
| **2026-2027 RFP Priority Alignment** | Security and Resilience; App Building and Developer Experience |
| **Total Funding Request** | 1,497,000 CC (approx. USD 100,000 at USD 0.06684 per CC at time of drafting) |
| **Project Duration** | 6 months |
| **Status** | Draft |
| **PR** | TBD |
| **Created** | 2026-12-08 |

---


## Abstract

ChainPatrol will build and operate two open, free-to-use public resources for the Canton ecosystem:

1. **The Verified Canton Asset Registry**: an open dataset of verified official players in the ecosystem (applications, validators, wallets, and the Foundation) and their official domains, social accounts, and URLs.
2. **The Canton Threat Clearinghouse**: an open, community-reportable database of known malicious entities (phishing sites, fake claim pages, impersonator accounts, lookalike domains) targeting Canton users, with confirmed threats worked through to removal and distributed through a defined path to wallets, browsers, exchanges, and security partners.

Both are served through a free public API and a public dashboard, with open-source reference integrations so any Canton wallet, explorer, or application front-end can warn users before they interact with a malicious site or account, or show a "verified official" indicator. Recurring Ecosystem Safety Reports publish the aggregate results.

This proposal does not fund a commercial service. Data is published under an open license, code under an open-source license, and no part of the registry, feed, API, or dashboard is gated behind a ChainPatrol account or contract.

Over six months, ChainPatrol commits to allowlisting at least 500 verified official assets and checking up to 2,000 assets across at least 10 ecosystem organizations. We will publish the clearinghouse feed and API and work with ecosystem front-ends to put it to use. The work is staffed by two dedicated customer success team members and a dedicated engineer who works with Canton ecosystem wallets to add the ChainPatrol blocklist.

---

## Specification

### 1. Objective

**Problem:** Impersonation and phishing are the most common user-facing attacks on every growing network. Canton Coin, new applications, and new wallets create the lures attackers use (fake claim pages, fake support accounts, lookalike domains for apps and validators). Today:

- Individual ecosystem teams, especially smaller ones, rarely have the tooling to detect and remove these threats quickly.
- Users have no shared way to tell official from malicious.
- When an attack hits the network, getting the attacker's domains and wallets in front of exchanges, wallets, and infrastructure providers is manual and ad hoc: messages in group chats, screenshots, and one-off emails.

**Intended Outcome:** The Canton ecosystem will have a shared, verified source of truth for who and what is "official," and a shared clearinghouse for what is known to be malicious, available to everyone. This is a single, coherent layer of public data:

1. Verified official assets (the registry).
2. Known malicious assets, worked through to removal (the clearinghouse).
3. The tooling for wallets, exchanges, and applications to use both.

A neutral, open dataset solves this once for the whole ecosystem instead of project by project. All deliverables serve this one objective.

### 2. Implementation Mechanics

The work extends ChainPatrol's existing production detection infrastructure to populate and maintain open public datasets for Canton. It has five components.

**Component 1 - Verified Canton Asset Registry (data provider):**

We identify Canton ecosystem organizations from public sources (the SIG Directory, Foundation announcements, validator and application listings) and, with introductions from the Foundation, invite each to confirm its official websites, social accounts, and URLs through a lightweight, free verification process.

- Verification is done against evidence (control of the domain, linkage from the organization's official channels), and each entry records its verification method and date.
- Organizations can submit corrections at any time.
- We commit to allowlisting a minimum of 500 assets and can check up to 2,000 assets in total.
- Two dedicated ChainPatrol customer success team members support organizations through verification and corrections.
- Participation does not require an account with, or any purchase from, ChainPatrol.

**Component 2 - Canton Threat Clearinghouse:**

Known malicious entities targeting Canton users are collected into a public clearinghouse.

- **Scope:** domains, URLs, and social accounts, plus attacker wallet addresses (Canton party IDs, and addresses on other chains used to receive or cash out stolen funds) once they are confirmed as part of an attack.
- **Sources:** continuous automated detection (malicious domains, URLs, and social threats across 20+ platforms, supported by canary tokens and honeypotting) and community reports submitted through a public form and reporting bots for Slack, Telegram, and Discord.
- **Review:** each entry is reviewed by both ChainPatrol's automation system and 40+ reporting operations experts before it is marked confirmed, and carries its evidence summary, target (organization or the ecosystem at large), status, and timestamps.
- **Appeals:** disputed entries have a documented appeal path (see Verification, Accuracy, and Liability below).

*Distribution: a defined path from confirmation to wallets, exchanges, and browsers.* The clearinghouse replaces today's ad hoc process with one defined path. Once an entry is confirmed, it is published to the ChainPatrol blocklist and distributed automatically through channels ChainPatrol already operates in production:

| Channel | Who it reaches | Time to protection after confirmation |
|---|---|---|
| **Wallets** | MetaMask (through the eth-phishing-detect list, to which ChainPatrol is a core contributor), Phantom (real-time API), Coinbase Wallet, Trust Wallet, Rainbow, Ledger, WalletConnect, and others | Within minutes |
| **DNS and network** | Quad9 and Cloudflare Gateway | Within minutes |
| **Browsers** | Google Safe Browsing, which protects Chrome, Safari, Edge, and Firefox users | 1–2 hours (Google batches updates globally) |
| **Threat-intelligence sharing** | SEAL-ISAC, Crypto-ISAC, VirusTotal, and the Polkadot Phishing List | Shared through partner feeds |
| **Canton exchanges, custodians, validators, and front-ends** | Free public API (real-time lookup), bulk exports, and the subscription feed described below | Real time through the API |

Automated distribution to wallets and browsers covers domains and URLs today. Confirmed wallet addresses and other asset types are available through the API and dashboard as soon as they are confirmed.

*Exchange and custodian path.* For exchanges, custodians, and others who need to act on attacker wallets, the grant adds three things:

1. A free subscription feed (webhook or polling endpoint) that sends newly confirmed Canton-related entries, including attacker wallet addresses, to subscribers as soon as they are confirmed, so no one has to watch chat channels to learn about an attack.
2. An incident grouping that ties together every entry linked to one attack (domains, social accounts, and wallet addresses), so a recipient can act on the whole campaign at once.
3. A published incident playbook, agreed with the Foundation and the Security SIG, that defines who can submit an active incident, how ChainPatrol prioritizes its review, and how confirmed entries are relayed to subscribers and ISAC partners.

Each recipient decides what action to take on an entry under its own policies (for example, enhanced review of a deposit). The clearinghouse supplies evidence, not instructions.

**Component 3 - Removal of Confirmed Threats:**

Confirmed malicious assets in the clearinghouse are reported for removal to hosting providers, domain registrars, browsers, social platforms, digital marketplaces (Apple App Store and Google Play Store), and extension marketplaces (Chrome and Amazon extension marketplaces). This work is performed for the benefit of the ecosystem and its users, and is not limited to or conditioned on any organization being a ChainPatrol customer. For some removals, a provider may require a letter of authorization (LOA) from the affected organization. Where that is the case, ChainPatrol will request the LOA from the organization on an ad hoc basis.

**Component 4 - Open API and Data Access:**

The registry and clearinghouse are exposed through a public, read-only API with documentation, plus periodic bulk data exports, at no cost (a free API key may be required to manage rate limits). The data license (we propose CC BY 4.0 or CC0) and format will be agreed with the Foundation. Shared intelligence compounds: a threat identified against one project is immediately visible to every consumer of the feed.

**Component 5 - Open-Source Integrations:**

We will publish, under an open-source license (we propose Apache-2.0), reference integration code, sample implementations, and documentation so any Canton wallet, explorer, or application front-end can show a warning or a "verified official" indicator from the feed.

- A dedicated ChainPatrol engineer will add the ChainPatrol blocklist (the clearinghouse feed) to Canton ecosystem wallets, and will work directly with at least three ecosystem front-ends to integrate.
- ChainPatrol's existing Wallet Security Network, which already triggers warnings in 20+ crypto wallets, informs the design.
- Integrations consume the open feed and do not require a ChainPatrol account or contract.

#### Data Handling and Security

The service operates on publicly observable assets (domains, social accounts, URLs, and public wallet addresses) and the official-asset lists that organizations choose to provide. It does not require access to validator or participant nodes and does not collect private user data. We welcome review by the Security Subcommittee.

*Optional, not part of acceptance:* if Core Contributors advise that it is useful, ChainPatrol can publish a hash of each Ecosystem Safety Report to the Global Synchronizer for tamper-evident transparency. This is excluded from the acceptance criteria to keep the proposal to a single objective.

#### Verification, Accuracy, and Liability

"Verification" in this proposal means two narrow, asset-level determinations. It is not identity verification and it is not compliance screening.

**Verifying official assets (the registry).** A registry entry states one thing: that a specific domain, social account, or URL is controlled by, or officially linked from, a named Canton organization. Evidence is technical: control of the domain (for example, a DNS record or file placed at our request) and linkage from the organization's established official channels, with the organization itself introduced by the Foundation. Each entry records its verification method, date, and reviewer. An entry does not say that the organization is reputable, licensed, or solvent, and it says nothing about the people behind it.

**Confirming malicious assets (the clearinghouse).** An asset is listed as malicious only when it passes two tests: malicious intent (phishing, scams, impersonation, malware distribution, or social engineering) and confirmation (multiple independent reports, proof of an attack, technical analysis, pattern matching, or confirmation from the impersonated organization). No asset is marked blocked until a human analyst has reviewed it, whether the report came from automated detection, a community member, or a project. Legitimate criticism, competitor content, allegations without concrete evidence, civil disputes, and low-confidence suspicious assets are not listed; low-confidence assets may be monitored instead.

**How this compares with KYC and sanctions lists.** The three answer different questions and are complementary:

|  | KYC | Sanctions lists (e.g., OFAC SDN, UN, EU) | This proposal |
|---|---|---|---|
| **Question answered** | Who is this customer? | Is this person or entity legally prohibited? | Is this domain, account, URL, or wallet official, or is it being used to attack Canton users? |
| **Subject** | Individuals and legal entities | Designated persons and entities, and some of their wallet addresses | Digital assets: domains, social accounts, URLs, and wallet addresses |
| **Who decides** | The regulated institution (exchange, bank, custodian) | Governments | ChainPatrol analysts, under published criteria, with a public appeal process |
| **Basis** | Identity documents, beneficial ownership, risk profile | Legal and foreign-policy designation | Technical evidence of control or of malicious use |
| **Effect** | Legal obligation of the institution | Binding: dealings are prohibited by law | Advisory: each integrator chooses to warn, block, or review |
| **Personal data** | Collects and stores personal data | Names and identifiers of designated parties | None; public assets only |

The registry and clearinghouse do not replace KYC or sanctions screening, and exchanges keep running both. What the clearinghouse adds is a fast, evidence-backed signal about attacker infrastructure, such as a fresh phishing domain or a wallet collecting stolen funds, that would never appear on a sanctions list and is most useful in the first hours of an attack.

**If a listing is wrong: false positives.** A legitimate asset flagged as malicious is the most consequential error, because users are warned away from it and some wallets may block it. ChainPatrol prevents this in four ways:

1. Human review of every listing.
2. Automatic checks against legitimacy sources before an asset is listed (the Tranco top-domains list, the Security Alliance (SEAL), and MetaMask's eth-phishing-detect allowlist).
3. Organization asset allowlists, so assets in the Verified Canton Asset Registry are protected from being flagged.
4. Hosting-domain detection, so a shared platform (for example, a large hosting or link service) is not blocked because one page on it is malicious.

With these controls, ChainPatrol has kept its false positive rate below 0.2% while its detection and reporting volume grew tenfold.

**Correcting errors.** Anyone can dispute a listing through ChainPatrol's public dispute form (app.chainpatrol.io/dispute), and legal matters can be sent to disputes@chainpatrol.io. Upheld disputes are corrected in the clearinghouse and the correction is sent out through the same distribution channels as the original listing. The number of disputes received, the number upheld, and the median time to resolve them are published in each Ecosystem Safety Report.

**If a listing is wrong: false negatives and wrong verifications.** The clearinghouse is a layer of protection, not a guarantee that every threat will be caught; continuous detection and community reporting keep the gap small. If an asset is wrongly marked as official, anyone can report it, and on confirmation the entry is withdrawn from the registry and the organization is re-verified.

**Liability.** The data is advisory, and every entry carries its evidence and status. The decision to warn, block, freeze, or review sits with the wallet, exchange, or application that consumes the feed, under its own policies. ChainPatrol is responsible for applying its published criteria consistently, reviewing disputes promptly, and correcting errors. The data is published under an open license on an "as is" basis, as is standard for open threat-intelligence lists, and the Foundation does not make listing decisions. The API terms of use will state this allocation of responsibility, and we will agree the final wording with the Foundation.

### 3. Architectural Alignment

This work is off-ledger. It requires no changes to the Canton protocol, Daml models, participant nodes, or the Global Synchronizer.

It falls within the Development Fund's stated scope of security and reliability enhancements that are a common good for the ecosystem, and it is funded under the framework established by CIP-0082 and governed by CIP-0100. We are not aware of a CIP that this work depends on. We will confirm integration points with the relevant SIG and Core Contributors before Milestone 2.

The work maps to two 2026-2027 RFP priorities:

- **Security and Resilience:** hardening against malicious disruption, monitoring and tooling.
- **App Building and Developer Experience:** interoperability across wallets and dApps, reference examples and documentation.

### 4. Backward Compatibility

No backward compatibility impact. The registry, clearinghouse, API, and integrations are off-ledger services and open-source client code. None modifies the Canton protocol, Daml models, SDK, or node software. Wallets and front-ends opt in by consuming the feed.

---

## Milestones and Deliverables

### Milestone 1: Registry Foundation and Clearinghouse Intake
- **Estimated Delivery:** End of Month 2 after commencement of the grant
- **Focus:** Stand up the open datasets and the first verified entries.
- **Deliverables / Value Metrics:**
  - Adoption: at least 1 Canton wallet, explorer, or application front-end integrating the feed in a test or staging environment, with its team confirming the integration plan
  - Published specification, schema, and license for the Verified Canton Asset Registry and the Threat Clearinghouse API
  - Public open-source repository for schemas, API documentation, and integration code
  - At least 4 Canton ecosystem organizations (applications, validators, or wallet providers) verified, with at least 200 verified official items (domains, social accounts, URLs) allowlisted and published in the registry
  - Two dedicated customer success team members and a dedicated engineer assigned and active
  - Incident distribution playbook published (submission, review, and relay path for active attacks), agreed with the Foundation and the Security SIG
  - Public threat reporting live (web form plus at least one community bot), with the review and appeal process documented

### Milestone 2: Open Feed and First Integrations
- **Estimated Delivery:** End of Month 4 after commencement of the grant
- **Focus:** Expand coverage and make the data usable by the ecosystem.
- **Deliverables / Value Metrics:**
  - Adoption (primary): at least 2 Canton wallets, explorers, or application front-ends consuming the feed in production
  - At least 8 organizations verified in total, with at least 350 allowlisted items
  - ChainPatrol blocklist added to at least 2 Canton ecosystem wallets
  - Subscription feed for confirmed entries (including attacker wallet addresses and incident groupings) live and offered to exchanges, custodians, and validators active on Canton, with subscriber counts reported on the public dashboard
  - Public registry and clearinghouse feed and API live, documented, and free to use, with bulk exports available
  - Open-source reference integrations published

### Milestone 3: Full Coverage, Public Reporting, and Handover
- **Estimated Delivery:** End of Month 6 after commencement of the grant
- **Focus:** Complete coverage, public transparency, and documented handover.
- **Deliverables / Value Metrics:**
  - Adoption (primary): at least 3 ecosystem front-ends consuming the feed in production, with usage (API calls and warnings or verified indicators shown) reported on the public dashboard
  - At least 10 organizations verified, and at least 500 allowlisted items live and continuously maintained, with up to 2,000 assets checked
  - Public dashboard showing live registry coverage and ecosystem threat and removal statistics
  - Ecosystem Safety Report published, covering threats detected, threats removed, median time to removal, and disputes received, upheld, and resolved, with median resolution time (reported openly, not set as thresholds)
  - Integration guide and documentation published so ecosystem organizations and front-ends can integrate with the feed and API

---

## Acceptance Criteria
The Tech & Ops Committee will evaluate completion based on:

- Deliverables completed as specified for each milestone
- Demonstrated functionality or operational readiness
- Documentation and knowledge transfer provided
- Alignment with stated value metrics

Additional project-specific acceptance conditions:

- **Verified assets:** a minimum of 500 allowlisted items across at least 10 organizations present in the public registry, with up to 2,000 assets checked
- **Staffing:** two dedicated customer success team members and a dedicated engineer supporting the program for its duration
- **Open access:** the registry data, clearinghouse feed, API, and dashboard are publicly available, with no payment, contract, or ChainPatrol account required (a free API key may be required to manage rate limits). The data and code created specifically for Canton, including the integration code, are published under the agreed open licenses. ChainPatrol's threat-hunting and takedown methodologies, tools, and underlying technology are proprietary and are not included or open sourced
- **Adoption:** the stated number of ecosystem front-ends consuming the feed in production, verifiable through the public API and the integrating teams
- **Neutrality:** entry criteria, verification methods, the scope of verification (including how it differs from KYC and sanctions screening), and the dispute process are published, and apply equally to all organizations

Acceptance is based on value to the ecosystem (assets verified, threats cataloged and removed, front-ends integrated), not on delivery of an artifact.

---

## Funding

**Total Funding Request: 1,497,000 CC**

### Payment Breakdown by Milestone

- Milestone 1 (Registry Foundation and Clearinghouse Intake): 598,800 CC upon committee acceptance
- Milestone 2 (Open Feed and First Integrations): 523,950 CC upon committee acceptance
- Milestone 3 (Full Coverage, Public Reporting, and Handover): 374,250 CC upon final release and acceptance

**Use of funds:** two dedicated customer success team members; a dedicated engineer for wallet blocklist integration; engineering for the registry, clearinghouse, API, dashboard, and open-source integrations; verification labor; detection and removal operations for entries in the public datasets; and infrastructure to host them. No funds will go toward marketing, sales, customer onboarding, or the development or subsidy of ChainPatrol's commercial products.

### Volatility Stipulation
The project duration is 6 months. Should the project timeline extend beyond 6 months due to Committee-requested scope changes, any remaining milestones must be renegotiated to account for significant USD/CC price volatility.

---

## Co-Marketing
Upon release, ChainPatrol will collaborate with the Foundation on factual ecosystem communications only:

- Announcement of the public registry, feed, and API
- A technical write-up of the program and its results
- A recurring Ecosystem Safety Report shared with the community

These are not a funded deliverable and do not promote any ChainPatrol commercial service.

---

## Go-to-Market Strategy

The registry, clearinghouse, API, and integrations will be released as open, freely available resources. Adoption is driven by open data, transparency, and developer integration, not by paid promotion or platform exclusivity.

**Verification Through Foundation Introductions**

Ecosystem organizations are onboarded to the registry in phases, through introductions from the Foundation, with two dedicated customer success team members supporting each organization through verification.

**Open Distribution**

The public dashboard, API, and bulk data let anyone verify ecosystem safety and let wallets display protection status. Confirmed threats also reach users through ChainPatrol's existing wallet, browser, DNS, and threat-intelligence distribution channels, so Canton users are protected even in front-ends that have not yet integrated.

**Integration-Led Adoption**

Open-source reference integrations make adding a warning or "verified official" indicator a small change for any front-end. A dedicated engineer works directly with Canton ecosystem wallets and front-ends to integrate the feed.

**Network Effect**

Each additional integration and community report strengthens the shared dataset, making Canton a harder target.

**Definition of Success**

The primary success metric is adoption: ecosystem front-ends consuming the feed in production, which leads every milestone. Counts of verified items and organizations are supporting measures. The Month 6 report will state verified coverage as a share of the published application and validator population.

---

## Motivation

Users of any network gain from being able to tell official assets from malicious ones. As Canton adoption and Canton Coin usage grow, so does the incentive to impersonate Canton applications, validators, wallets, and the Foundation itself. A shared registry of verified players plus a shared clearinghouse of known threats protects users at the point of attack and strengthens trust in the ecosystem.

**Who benefits:**

- **Directly:** every Canton wallet, explorer, and front-end that consumes the feed protects its entire user base, and every ecosystem organization can verify its assets and see whether it is being impersonated.
- **Indirectly:** all Canton users, and the Foundation, through lower phishing losses and a more trustworthy ecosystem.
- **Estimated share of the ecosystem that benefits:** all Canton users of an integrating front-end are protected, and the Month 6 report will state verified coverage as a share of the published application and validator population.

**Precedent.** ChainPatrol has run comparable ecosystem programs, including a Stellar grant to protect ecosystem projects and a role in the Sui Foundation's Security Expansion Initiative, which covers more than 30 ecosystem projects and reports 3,023 impersonation and phishing threats removed. This proposal differs in that its funded output is the open, ecosystem-wide dataset and tooling rather than protection for individual organizations.

---

## Rationale

**Why this approach.** Protection works best when it is shared. A registry of verified official assets lets wallets and applications make trust decisions without relying on each project to run its own takedown operation, and a clearinghouse means one detection protects every consumer of the feed.

**Extend what exists, in the open.** ChainPatrol already operates production detection and takedown infrastructure. This proposal funds applying it to Canton in the form of public data and open-source tooling. We are not aware of an existing Canton Foundation or SIG-maintained service that provides a verified-asset registry or a malicious-entity clearinghouse. We will confirm this with the relevant SIGs and Core Contributors before submission, and if something exists we will extend or integrate with it.

**Alternatives considered.**

- *Each project buys its own protection:* duplicative, and out of reach for smaller teams.
- *A community-maintained blocklist only:* useful for warnings, but unverified, with no authoritative list of what is official and no work to remove the malicious assets.
- *Wallet-level warnings only:* protects users of participating wallets, but leaves the malicious site and account online and offers nothing to other front-ends.

**Fit with Development Fund principles.**

- **Public good:** the funded outputs are shared assets (open data, open API, open-source code). No organization has to be a ChainPatrol customer to contribute to, use, or benefit from them.
- **Sustainability:** ChainPatrol operates and maintains the registry, clearinghouse, and API during the grant. Open licenses and handover documentation let the Foundation or other contributors take over or fork at any time, and nothing in the open datasets depends on, or is gated by, any ChainPatrol commercial relationship.
- **Adoption-driven delivery:** ecosystem front-ends consuming the feed in production is the primary success measure and leads every milestone. Counts of verified items and organizations are supporting measures.
- **Alignment with priorities:** the work maps to the Security and Resilience and App Building and Developer Experience priorities noted above.

**Disclosure.** ChainPatrol is a commercial provider of brand protection services. That is relevant to how the Committee should assess this proposal, so we state it plainly. The funded scope is limited to the open datasets, API, dashboard, reports, and open-source tooling described above. ChainPatrol's commercial offerings are separate and are not funded by this grant. Any ecosystem organization that separately wants a managed commercial service is outside the scope of this grant.

---

## Appendix A: Team and Track Record

### Core Team

- **Nikita Varabei**, Co-Founder and CEO. University of Toronto (AI); previously at Coinbase Wallet; leads ChainPatrol's real-time security network.
- **Umar Ahmed**, Co-Founder and CTO. Leads AI threat-detection systems and the engineering team; 10+ years in software development.
- **Zach Mandlowitz**, Director of Customer Success. Leads customer success, client relationships, and account strategy for ecosystem clients.
- **Juan Paradela**, Partnerships and Growth Lead. Leads ecosystem partnerships and growth.

### Traction

- 100+ clients, including Stellar, Sui, Polymarket, TON, MetaMask, Phantom, Plasma, and OpenSea.
- Wallet Security Network: threats blocked in roughly 15 minutes across ~20 major wallets, including MetaMask, Coinbase Wallet, and Phantom.
- 250,000+ reports of malicious assets processed and 150,000+ threats blocked across the customer base.
- Security partnerships with Immunefi, Spearbit, and Hypernative.
- Live public example: ChainPatrol protection metrics for the Stellar network.

---

## Appendix B: Definitions

- **Open:** the Canton data produced under this grant is dedicated to the public domain under CC0 1.0 (proposed, to be agreed with the Foundation), and the code under the Apache-2.0 license (proposed). Both are permissive licenses: anyone may use, copy, modify, and build on them for commercial and non-commercial purposes. CC0 requires no attribution. Apache-2.0 requires only that the license text and any NOTICE file be kept with copies of the code, and it includes a patent license. Neither license carries any warranty or indemnification from ChainPatrol: the data and code are provided "as is." This applies to the data and code produced for Canton under this grant. It does not apply to ChainPatrol's proprietary threat-hunting, detection, and takedown methodologies and tools, which are not open-sourced.
- **Free to use:** no fee is charged for any use of the registry, clearinghouse feed, API, bulk exports, dashboard, or integration code. A free API key may be required to manage rate limits, and fair-use rate limits may apply, but no payment is ever required. "Free" in this proposal therefore has both meanings: free of charge (this term) and free to use, modify, and redistribute (see Open).
- **Public:** available to anyone without a ChainPatrol account, contract, or customer relationship. Read access to the registry and clearinghouse requires no approval from ChainPatrol (a free API key may be requested only to manage rate limits).
- **Asset:** a publicly observable online item, such as a domain, URL, social media account, app, or browser extension.
- **Verified / allowlisted item:** an official asset of a Canton ecosystem organization that has been confirmed against evidence (for example, control of the domain or a link from the organization's official channels) and recorded in the registry, with its verification method and date.
- **Verified Canton Asset Registry:** the open dataset of verified official ecosystem players (applications, validators, wallets, and the Foundation) and their official assets.
- **Canton Threat Clearinghouse:** the open database of known malicious assets targeting Canton users, each with an evidence summary, target, status, and timestamps.
- **Confirmed (entry):** a clearinghouse entry that has been reviewed by ChainPatrol's automation system and 40+ reporting operations experts and found to be malicious.
- **Blocklist:** the list of confirmed malicious assets in the clearinghouse that wallets and front-ends can use to warn or block users.
- **Feed / API:** the free, public, read-only interface (plus bulk exports) that serves registry and clearinghouse data.
- **Front-end:** a wallet, explorer, or application interface that end users interact with.
- **Consuming the feed in production:** a front-end using the feed in its live product to show a warning or a "verified official" indicator to real users, verifiable through the public API and the integrating team.
- **Ecosystem organization:** an application provider, validator, wallet provider, exchange, or the Foundation operating in the Canton ecosystem.
- **Removal (takedown):** getting a malicious asset taken down or blocked by the party that hosts or distributes it, such as a hosting provider, domain registrar, browser, social platform, or app or extension marketplace.
- **Median time to removal:** the middle value of the time between a threat being confirmed and its removal, across all removed threats in a period.
- **Phishing:** a deceptive site, message, app, or account that tricks users into giving up access to their funds, accounts, or credentials, or into approving a harmful action. In the Canton ecosystem this includes, but is not limited to:
  - **Fake claim, airdrop, or reward pages** that ask users to connect a wallet, enter a recovery phrase or private key, or sign a transaction.
  - **Fake wallets, apps, and browser extensions** that copy an official product and capture credentials or keys.
  - **Fake support accounts and messages** (on social platforms, Discord, Telegram, or email) that pose as an official team and direct users to a malicious link or ask for sensitive information.
  - **Lookalike login and dashboard pages** that copy an official site to collect usernames, passwords, or verification codes.
  - **Malicious transaction or approval requests** that get a user to authorize a transfer or permission that moves their assets to an attacker.
- **Impersonation:** a fake site or account that pretends to be an official Canton organization, person, or the Foundation.
- **Lookalike domain:** a domain deliberately similar to an official one, such as a misspelling or added word.
- **Canary tokens and honeypotting:** decoy credentials, addresses, or systems used to detect and study malicious activity early.
- **Wallet Security Network:** ChainPatrol's existing system that delivers known malicious assets to participating wallets so they can warn users.
- **Allowlisting:** adding an asset to the registry as verified and official. Blocklisting is the opposite: adding a confirmed malicious asset to the clearinghouse.
- **Ecosystem Safety Report:** a recurring public report covering threats detected, threats removed, median time to removal, and registry coverage.
- **CC:** Canton Coin, the unit in which this grant is denominated.
- **SIG / CIP:** Special Interest Group and Canton Improvement Proposal, as used by the Canton Foundation.
