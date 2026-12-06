## Development Fund Proposal

**Organization:** Individual
**Author / Primary Contact:** [@matteo2314789](https://github.com/matteo2314789)
**Status:** Draft
**Created:** 2026-12-06
**Proposal Type:** RFP-aligned
**RFP / Roadmap Area:** RFP 9, Governance automation (notifications, dashboards)
**Champion:** `Needs Champion`
**Total Funding Request:** 250,000 CC
**Project Duration:** 4 months (plus 12 months of maintenance after Milestone 1)
**Label:** onchain-governance

---

## Abstract

Canton governance happens in three places that nobody watches together: on-chain Super Validator votes on the Global Synchronizer, Development Fund proposals on GitHub, and CIPs on GitHub. This proposal delivers an open-source alert bot (Apache-2.0) that follows all three and posts clear, real-time alerts to a public Telegram channel, with a public history page. Validators, app builders, grant applicants and CC holders get one place to know what is being voted, by whom, and when it takes effect.

A working prototype already exists and runs 24/7: code at https://github.com/matteo2314789/canton-gov-bot, live channel at https://t.me/canton_gov_alerts (Dev Fund and CIP alerts live; on-chain votes waiting for Scan allowlisting).

---

## Specification

### 1. Objective

Give every ecosystem participant a free, public, real-time feed of Canton governance events, so that votes, fund decisions and protocol changes are visible as they happen instead of being found days later in a Scan UI, a GitHub label or a mailing list.

### 2. Implementation Mechanics

The bot is a small Python service (standard library only, no dependencies) that polls three sources and turns state changes into alerts:

- **On-chain votes:** Scan API `GET /v1/vote-requests` (open `Splice.DsoRules:VoteRequest` contracts) and `POST /v1/vote-results` (`DsoRules_CloseVoteRequestResult`). Votes are tracked across updates with their `trackingCid`, since each vote cast archives the contract and creates a new one. Alerts: new vote request (action, requester, reason, deadline), each SV vote with the running tally, a reminder 24h before `voteBefore`, and the outcome (accepted with `effectiveAt`, rejected, expired).
- **Development Fund:** GitHub API on `canton-foundation/canton-dev-fund`. Alerts: new proposal, `champion-confirmed` / `needs-champion`, GitVote opened and closed, proposal approved (merged).
- **CIPs:** GitHub API on `canton-foundation/cips`. Alerts: new CIP draft, CIP number assigned, CIP approved.

State is stored locally so a restart never replays or misses alerts; the first run only records the current state. Every alert is appended to a log that generates a static, filterable history page. Delivery is Telegram first (public channel); the sender is a small interface so Discord or Slack webhooks can be added.

The service runs on a VPS operated by the author. Scan instances answer allowlisted IPs only, so Milestone 1 includes getting the bot's IP allowlisted by one SV (or reading through a validator's access).

### 3. Architectural Alignment

The bot reads only the external Scan endpoints introduced for vote requests and vote results (`/v1/vote-requests`, `/v1/vote-results`) and public GitHub data. It writes nothing on-ledger and needs no party or wallet. It directly serves RFP 9 (governance automation: notifications and dashboards) and supports the transparency goals of the Development Fund process (CIP-0100).

### 4. Backward Compatibility

*No backward compatibility impact.*

---

## Milestones and Deliverables

### Milestone 1: Public governance feed live
- **Committed Date:** 2027-01-31
- **Focus:** Production deployment covering all three sources.
- **Deliverables / Value Metrics:**
  - Public Telegram channel posting on-chain vote, Dev Fund and CIP alerts, running 24/7
  - Public history page with filters per source
  - Open-source repository (Apache-2.0) with setup docs so any validator can run its own instance
  - At least 4 weeks of continuous operation with every vote request on MainNet covered

### Milestone 2: Ecosystem adoption
- **Committed Date:** 2027-04-15
- **Focus:** Adoption by the people governance affects.
- **Deliverables / Value Metrics:**
  - Adoption, met when ANY ONE of the following is reached:
    - at least 100 subscribers to the public channel, OR
    - at least 3 organizations (SVs, validators or Dev Fund grantees) publicly confirming they use the feed, OR
    - at least 2 organizations running their own instance from the repository
  - Discord or Slack webhook delivery added, based on feedback

---

## Acceptance Criteria

The Tech & Ops Committee will evaluate completion based on:

- Deliverables completed as specified for each milestone
- Demonstrated functionality or operational readiness
- Documentation and knowledge transfer provided
- Alignment with stated value metrics

Project-specific conditions:

- Milestone 1: every MainNet vote request opened during the 4-week observation window has a matching alert (checkable against Scan vote results).
- Milestone 2: the adoption condition met is verifiable (channel statistics, public confirmations from the organizations, or links to their running instances).

---

## Funding

**Total Funding Request:** 250,000 CC

### Payment Breakdown by Milestone
- Milestone 1 _(Public governance feed live)_: 150,000 CC upon committee acceptance
- Milestone 2 _(Ecosystem adoption)_: 100,000 CC upon committee acceptance

Cost basis: about 38 days of work (20 development, 8 testing and documentation, 10 maintenance over 12 months) plus 12 months of hosting.

### Volatility Stipulation
If the project duration is **under 6 months**:
Should the project timeline extend beyond 6 months due to Committee-requested scope changes, any remaining milestones must be renegotiated to account for significant USD/CC price volatility.

---

## Co-Marketing

Upon release, the implementing entity will collaborate with the Foundation on:

- Announcement coordination
- A short technical post on how the bot reads Scan vote data
- Promotion of the channel to validators, app builders and grant applicants

---

## Motivation

Governance decisions on Canton change fees, rewards, Featured App status and the Super Validator set, and the Development Fund now allocates CC to dozens of projects. Today, following this means checking Scan, two GitHub repositories and mailing lists by hand. A single public feed helps validators react before votes close, helps grant applicants follow their proposals, and makes Canton governance visible to the wider community, which supports trust in the network.

Expected beneficiaries: every validator operator and Featured App team (directly affected by vote outcomes), and every Dev Fund applicant (directly affected by proposal status).

---

## Rationale

Alerts are the missing layer: the data already exists in Scan and GitHub, but nothing pushes it to people. This complements the other RFP 9 work rather than overlapping it: the SV Governance dApp (PR #886) is the write path for casting delegated votes, and the SV weights ledger (PR #777) moves weight management on-ledger; neither notifies anyone when a vote opens, changes or closes. As those features ship, their votes appear in the same Scan data this bot already reads. The bot extends what exists instead of replacing it: it reads the official external Scan endpoints and the GitHub process the Foundation already uses, and links back to them. A no-dependency Python service keeps operation cheap and lets any validator self-host it. Telegram was chosen first because it is where much of the crypto community follows real-time alerts; other channels plug into the same sender interface.
