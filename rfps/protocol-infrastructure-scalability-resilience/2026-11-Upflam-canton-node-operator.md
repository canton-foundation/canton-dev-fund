# Canton Node Operator: Upgrade Readiness Monitoring and Alerts for Canton Validators

## Development Fund Proposal

**Organization:** [Upflam](https://upflam.com)
**Author / Primary Contact:** Vinh <v@upflam.com>, [github.com/v9n](https://github.com/v9n)
**Status:** Submitted (revised)
**Created:** 2026-11-22
**Revised:** 2026-12-16
**Proposal Type:** RFP-aligned
**RFP / Roadmap Area:**

- RFP #6: Continuous Resilience & Scaling Improvements on the Global Synchronizer
- RFP #7: Expanded Network Access and Validator Onboarding

**Champion:** Alexei Dulub, @PixelPlex

**Total Funding Request:** 4,350,000 CC (2,100,000 CC engineering, 2,250,000 CC paid per verified adopter)

**Project Duration:** 6 months: 9 weeks of engineering, with adoption running in parallel from Milestone 1 until Month 6. Adoption can start immediately, because teams are already lined up to use the tool.

**Label:** node-deployment-operations

**Code repository:** [github.com/upflam/canton-operator](https://github.com/upflam/canton-operator)

---

## Abstract

Splice releases a new version about once a week, and validators are expected to keep up. Falling behind has hard consequences:

- **Logical Synchronizer Upgrades (LSU).** When the network moves to a new synchronizer, a validator on an old version will not recognize the LSU announcement and will not follow the new synchronizer. The previous synchronizer is only kept for a limited time. After that, the validator cannot complete the LSU even if the operator upgrades it.
- **Daml model upgrades.** When a Daml model used by the network is upgraded, a validator that has not vetted the new package version cannot take part in transactions that use it.
- **Utility and other DA components.** The [Digital Asset Registry Utility](https://docs.digitalasset.com/registry/overview) bundles the DAR syncer, which uploads and vets the required DARs automatically. If an operator does not upgrade it on time, the node may be unable to transact the assets that depend on those DARs.

Today, to know what to upgrade and when, operators follow several Slack channels and the [SV calendar](https://sv-cal.canton.foundation/). Shared channels are noisy, so announcements get missed, and Canton Network and Digital Asset end up repeating each one several times through the week.

Canton Node Operator is an open-source, **read-only** monitoring and alerting tool that:

1. Determines the version the network expects from **Super Validator consensus** (≥ 2/3 of SVs reporting the same version on their `/info` endpoint).
2. Checks what the operator's node actually runs: the participant, validator app, wallet gateway, portfolio and UIs, plus DA components such as the Utility (UI, DAR syncer).
3. Watches the network for **LSU announcements** and **Daml model upgrades**, and checks whether the node is ready for them. Both are decided by Super Validator governance votes, which are public on Scan. The tool reads the vote and governance data from Scan, so it knows about an upgrade, and its effective date, as soon as the SVs vote on it. For example, see this [network upgrade vote](https://superscan.cc/governance/00956ca85ab1aba21fbc9e5a64a9fe0a9e842bba62888d7a1b5d6ee7e7ada229f6ca121220a0fafaee6c6109344f03c44a4e6b64c0febbbc9c3e3fb4971aaeb8f1eb94af8c) and this [Daml model upgrade vote](https://superscan.cc/governance/009fee7fedc7c070771f24a27cbac9ae6aceedfc476d24c6325aa27fb5e540d23bca12122092cc6a78ff869e425bc5e4435b96f23641dd693057079a877b4c3ed2ac09a844).
4. Sends a clear, actionable alert to **Slack or Telegram**: what changed, whether the node is behind, and by when it must act. Each alert includes the release notes and a link to them (Splice, or DA's Utility release history), with **breaking changes and required operator actions highlighted at the top** so they cannot be missed.
5. **Requires acknowledgement.** Each alert has an **Acknowledge** button. Until someone on the operator's team clicks it, the alert is sent again at a set interval, so an alert cannot be lost in a busy channel. Acknowledging silences it for 24 hours (configurable). If the node has still not been upgraded by then, the alert fires again. Because alerts go to the operator's own channel, they do not get lost, and they can also be forwarded to the operator's existing alerting tools.

It ships in two forms that work independently:

- **Self-hosted agent** for Docker Compose and Kubernetes. It sees everything on the node, including what is not visible from outside (wallet gateway, portfolio UI, Utility version). It is self-contained, with no database or other service to run. This is the recommended option.
- **Hosted service**, a free, open-source web app operated by Upflam. Connect Slack or Telegram (no sign-up), pick a validator, and receive alerts based on public network data. It suits teams with limited resources, and app teams that do not run a validator but need to prepare their application for breaking changes and know their validator's version.

**Current status.** A Docker-based prototype ([github.com/upflam/canton-operator](https://github.com/upflam/canton-operator)) already implements SV-consensus version detection, container discovery, a release-note classifier and Slack notifications, and runs on Upflam's own validators today. The grant makes it production-ready and alert-only, adds Kubernetes, Telegram, LSU and Daml model checks, Utility tracking and the hosted service, and drives adoption.

The project is open source under Apache-2.0. It delivers:

1. **Self-hosted agent for Docker-deployed validators, with Slack alerts** (Milestone 1, 3 weeks).
2. **Support for Kubernetes (Helm chart) validator deployments, and Telegram alerts** (Milestone 2, 3 weeks).
3. **Free hosted alerting service** that anyone can use without installing anything, open source and maintained by Upflam for the community (Milestone 3, 3 weeks).
4. **Ecosystem adoption**, paid per verified MainNet validator using either the hosted service or the self-hosted agent (Milestone 4).

---

## Specification

### 1. Objective

**Objective: no validator should fall behind the network without its operator knowing, in time to act.**

The network shows that this does not work well today:

- **MainNet validators run a wide spread of versions.** At the time of writing, [Superscan](https://superscan.cc/validators) shows MainNet validators on every version from 0.9.4 to 0.10.6.
- **Lagging nodes need hands-on recovery.** The Validator Operations channel has had several cases of validators that fell behind, missed an upgrade, and needed help from the Digital Asset team to recover. Digital Asset even had to publish a recovery guide for validators that missed the [November 2026 LSU](https://docs.canton.network/global-synchronizer/production-operations/validator-recovery-november-2026-lsu).

Most of these cases are not operators refusing to upgrade. They are operators who did not know they were behind, did not know a deadline was coming, or missed a required config change buried in a changelog. A reliable, specific alert fixes that, without giving any tool write access to the node.

### 2. Implementation Mechanics

#### What is checked

| Check | Source of truth | What the node is compared against |
| --- | --- | --- |
| **Splice version** (participant, validator app, UIs, and the wallet gateway and portfolio, which are part of the Splice codebase) | SV consensus: ≥ 2/3 of SVs report the same `deploymentInfo.sv.version` on `/info`. SV set discovered from a seed Scan (`<seed>/api/scan/v0/scans`). | Versions running on the node (self-hosted), or the version the validator publishes in its validator license metadata on Scan (hosted). |
| **LSU readiness** | SV governance votes on Scan that schedule a network upgrade ([example](https://superscan.cc/governance/00956ca85ab1aba21fbc9e5a64a9fe0a9e842bba62888d7a1b5d6ee7e7ada229f6ca121220a0fafaee6c6109344f03c44a4e6b64c0febbbc9c3e3fb4971aaeb8f1eb94af8c)): the successor synchronizer, protocol version and upgrade time. Cross-checked with the LSU announcement on the synchronizer and the release that supports it. | Node version vs the minimum version that supports the successor. Alerts escalate as the upgrade time approaches and before the predecessor synchronizer is retired. |
| **Daml model requirements** | SV governance votes on Scan that change the required package versions in the Splice `AmuletRules` configuration, including scheduled future changes ([example](https://superscan.cc/governance/009fee7fedc7c070771f24a27cbac9ae6aceedfc476d24c6325aa27fb5e540d23bca12122092cc6a78ff869e425bc5e4435b96f23641dd693057079a877b4c3ed2ac09a844)), and the Utility release history. | Packages vetted by the operator's participant, read from the participant (self-hosted) or from the synchronizer's topology state, which is visible to every synchronizer member (hosted). |
| **Utility** (including its DAR syncer) | DA's Utility release notes and release history. | Utility and DAR syncer versions, and the DARs deployed on the node. |

#### Alerts

Every alert says what changed, whether this node is affected, and the deadline if there is one. Each alert is laid out the same way:

1. **Breaking changes and required actions first.** If the release contains a breaking change or a required operator step (a new required env var, a removed config key, a manual migration), it is shown at the top of the alert, visually marked as *Action required*, with the steps listed.
2. **Summary:** the component, the node's current version, the target version and any deadline (for example the LSU upgrade time).
3. **Release notes:** the relevant release notes, included in the message, and a link to the official release notes page.
4. **Acknowledge button.**

| Alert | When it fires |
| --- | --- |
| **New network version** | SVs reach 2/3 consensus on a new Splice version that the node is not running. |
| **LSU not ready** | An LSU is announced and the node's version does not support the successor. Besides the acknowledgement cycle, a new alert is raised at set points before the upgrade time (for example 7 days, 48 hours and 24 hours) until the node is ready. |
| **Daml model not vetted** | A package version the network requires, now or on a scheduled date, is not vetted on the participant. |
| **Utility release** | A new Utility version is published, or the node's Utility DARs lag behind the required version. |
| **Resolved** | A follow-up when the node catches up, so the channel shows the problem is closed. |

#### Acknowledgement and repeat

- Every alert carries an **Acknowledge** button (Slack interactive button, Telegram inline button).
- Until it is acknowledged, the alert is sent again at a repeat interval the operator configures (default: every 4 hours). Each repeat shows how long the alert has been open and, if there is one, how much time is left before the deadline.
- Clicking **Acknowledge** silences the alert for a quiet period the operator configures (default: 24 hours) and updates the original message with who acknowledged it and when, so the rest of the team can see it is being handled.
- Acknowledging means the operators have "seen", not "fixed". If the node has still not been upgraded when the quiet period ends, the alert fires again and needs a new acknowledgement. This repeats until the node catches up.
- A deadline step (for example 24 hours before an LSU) raises a new alert even during a quiet period, so a silenced alert cannot hide an approaching deadline.
- When the node catches up, a **Resolved** message closes the alert and no further repeats are sent.

Alerts are deduplicated per node, per release and per issue, so repeats are the only extra messages a channel gets.

#### Notification adapters

Notifications go through a small adapter interface, with two adapters delivered:

- **Slack:** a Slack app with a bot token, messages formatted with Block Kit, and an interactive **Acknowledge** button. The self-hosted agent uses Socket Mode for button clicks, so no inbound port is needed.
- **Telegram:** a bot that posts to a private chat, group or channel, with an inline **Acknowledge** button.

The interface is documented so the community can add more adapters (for example email, Discord, PagerDuty or a generic webhook) without changing the core.

#### Breaking-change detection

Release notes are parsed per component. A deterministic rule set catches clear signals (a new required environment variable, a removed or renamed config key, a documented migration or workaround). For notes that rules cannot parse reliably, a small open-weight model (Laya, LoRA-trained on past Splice release notes and runnable on CPU) labels each release as *action required* or *no action*, and extracts the steps. The result decides what is highlighted at the top of the alert. It never decides whether an alert is sent, and the full release notes are always included below. If a rule fires, or the model is uncertain or fails, the release is shown as *action required, review the release notes*. The labelled dataset and evaluation set are published.


#### Self-hosted agent

The agent runs next to the validator and is managed entirely by the operator. Configuration is minimal: a Slack or Telegram destination. Everything else, such as the network, seed Scan and the components present, is discovered from the validator's own configuration.

**Components**

| Layer | Responsibility |
| --- | --- |
| `release` | Discovers the SV set from a seed Scan, polls each SV's `/info`, and returns a target only when ≥ 2/3 report the same version. If too few respond or they disagree, it reports no consensus and alerts nothing. |
| `inventory` | Discovers which Splice and DA components run on the node and their versions. Docker: read-only Docker API (container list and inspect). Kubernetes: read-only API access to pods, Deployments and StatefulSets in the configured namespaces. Also reads component version endpoints where available. |
| `network` | Reads SV vote and governance data from Scan to detect scheduled network upgrades (LSU) and Daml model upgrades with their effective dates, and reads the participant's vetted packages. |
| `notes` | Fetches release notes and changelogs for Splice and the Utility (including the DAR syncer), and extracts the part relevant to each alert. Runs breaking-change detection to decide what is highlighted. |
| `notify` | Alert rules, deduplication, acknowledgement and repeat, deadline escalation, digest, and the Slack and Telegram adapters. |

**Docker.** Distributed as a single signed container image and a Compose snippet. It talks to Docker only through a [socket proxy](https://github.com/tecnativa/docker-socket-proxy) that allows only the read endpoints it needs (container list and inspect), and it runs as nonroot. It never mounts the Docker socket directly.

**Kubernetes.** Distributed as a Helm chart. One agent can watch several validator namespaces, which suits hosting and node-as-a-service providers. Its RBAC is limited to `get`, `list` and `watch` on pods, Deployments and StatefulSets in the namespaces it watches. It does not read Secrets or Helm release data, and has no write verbs.

#### Hosted service

A public web app, run by Upflam and free for the community, for operators who do not want to install anything.

```text
operator                         hosted service
  open web app ───────────────►  list MainNet / TestNet / DevNet validators (public Scan data)
  pick validator ─────────────►
  "Add to Slack" or Telegram ─►  store: validator party ID + Slack channel / Telegram chat ID
                                         + open alerts and their acknowledgement state
                                 every cycle:
                                   SV consensus version, SV governance votes (LSU, Daml models),
                                   required Daml packages, Utility releases
                                   vs. the validator's public version and vetted packages
                                 ──► alert to Slack / Telegram, repeated until acknowledged
  click Acknowledge ──────────►  silence that alert for 24h (configurable);
                                 fire again if the node is still behind
```

- **No sign-up.** There are no accounts, passwords or emails. The only data stored is the validator party ID, the Slack channel (with the Slack app's bot token for that workspace, limited to posting messages) or Telegram chat ID, and the acknowledgement state of open alerts. Each alert includes a one-click unsubscribe; Telegram also supports `/stop`.
- **Public data only.** The service reads the validator version from its license metadata published on Scan, and the participant's vetted packages from the synchronizer topology state, observed through Upflam's own validator on each network. It holds no credentials for any operator's node and cannot reach it.
- **Coverage.** Splice version, LSU readiness and Daml model vetting, including the Utility DARs. See Constraints for what needs the self-hosted agent.
- **Open source.** The hosted service lives in the same repository and shares the check and notification code with the agent. Anyone can run their own instance.
- **Abuse limits.** Rate limits per destination and per validator. Subscribing to someone else's validator only reveals what is already public on Scan and in the topology.

#### Security model

The tool is designed so that it cannot be used to change a validator, and it never runs any binary or Docker image on the node.

- **Read-only by construction.** There is no code path that pulls images, recreates containers, runs Helm, or writes configuration. The Docker socket proxy allows only read endpoints, and the Kubernetes RBAC grants only `get`, `list` and `watch`. An operator can verify this from the proxy config and the RBAC manifest without reading the code.
- **No node credentials in the hosted service.** It works only from public network data. A breach would expose a list of validator party IDs and Slack or Telegram destinations, and Slack tokens that can only post messages, not access to any node.
- **No dependency on Upflam for the self-hosted agent.** Version information comes from the SVs, and release notes come from official sources. The agent does not call any Upflam service, and keeps working if Upflam disappears.
- **The agent never updates itself.** Operators upgrade the agent the same way they install it.
- **Supply chain.** Signed images ([cosign](https://docs.docker.com/dhi/explore/security-concepts/signatures/)), an [SBOM](https://docs.snyk.io/developer-tools/snyk-cli/commands/sbom) per release, digest-pinned install docs, and reproducible builds, so security-focused teams can build from verified source and pin it.
- **Opt-in telemetry only.** There is no telemetry by default. Operators can register their install in an opt-in registry so adoption can be counted.

### 3. Architectural Alignment

- **RFP 06 (Continuous Resilience).** LSUs and Daml model upgrades only run smoothly if validators are ready on time. Every validator stranded on a predecessor synchronizer costs operator downtime and Foundation and DA support time. Readiness alerts with deadlines address the most common cause: the operator did not know.
- **RFP 07 (Validator Onboarding).** Most of the 10,000+ validators the roadmap targets will be small operators without an SRE team. The no-sign-up hosted service gives them upgrade awareness from day one.
- **Decentralization.** The version source is SV consensus, not Upflam. The self-hosted agent uses no Upflam infrastructure, and anyone can run the hosted service.
- **No protocol or Splice changes.** The tool uses only public interfaces: SV `/info`, Scan, synchronizer topology state, official release notes, and read-only Docker and Kubernetes APIs.

### 4. Backward Compatibility

*No backward compatibility impact.* The tool is opt-in, read-only and runs beside an unmodified validator. Installing or removing it changes nothing on the node.

---

## Milestones and Deliverables

Dates are measured from grant approval. Once the grant is approved, absolute dates will be added next to each committed date.

### Milestone 1: Self-Hosted Agent for Docker, with Slack Alerts

- **Committed Date:** Week 3 after approval
- **Focus:** The production agent for Docker Compose validators, alerting to Slack. It builds the core every later milestone reuses (version consensus, network checks, release notes, alert lifecycle), starting from the existing prototype, which is why it can ship in three weeks.
- **Deliverables / Value Metrics:**
  - SV-consensus version resolver with seed-Scan discovery.
  - Component inventory for the participant, validator app, UIs, wallet gateway, portfolio, Utility and DAR syncer.
  - LSU readiness checks with escalating reminders, and Daml model vetting checks against the network's required package versions (Splice and Utility).
  - Release-note parsing for Splice and the Utility release history (including the DAR syncer), with breaking-change detection (rules plus classifier), and a published labelled dataset and evaluation set.
  - Alerts that include the release notes and link, with breaking changes and required actions highlighted at the top.
  - Slack adapter and a documented adapter interface, with the full alert lifecycle described in *Acknowledgement and repeat*.
  - **Docker:** signed image, Compose snippet, read-only socket-proxy deployment, runs as nonroot.
  - Signed images, SBOM per release, reproducible builds and a build-from-source guide.
  - Unit tests, Docker integration tests in CI, and continuous runs on Upflam DevNet and TestNet validators.
  - Docker install guide and the opt-in install registry.

### Milestone 2: Kubernetes Support and Telegram Alerts

- **Committed Date:** Week 6 after approval
- **Focus:** Extend the agent to validators deployed from the official Splice Helm charts, and add Telegram as a second alert channel.
- **Deliverables / Value Metrics:**
  - **Kubernetes:** inventory through the Kubernetes API, a Helm chart for the agent, multi-namespace support for hosting providers, and RBAC limited to `get`, `list` and `watch` on pods, Deployments and StatefulSets.
  - **Telegram adapter** with the same alert content and lifecycle as Slack.
  - Integration tests in CI against the official Splice Helm charts.
  - Kubernetes install guide and Helm chart.
  - Telegram setup guide.

### Milestone 3: Free Hosted Alerting Service

- **Committed Date:** Week 9 after approval
- **Focus:** A public, no-sign-up web app that sends Slack or Telegram alerts for any validator based on public network data, so anyone can use it without installing anything. Open source and run by Upflam free of charge for the community.
- **Deliverables / Value Metrics:**
  - Web app to search and pick a validator on MainNet, TestNet or DevNet.
  - "Add to Slack" and Telegram bot connection, with no account or email required. One-click unsubscribe.
  - The same alert content and lifecycle as the agent.
  - Checks from public data: Splice version from validator license metadata vs SV consensus, LSU readiness, and Daml model vetting (Splice and Utility DARs) from the synchronizer topology state.
  - Rate limiting and abuse protection.
  - Source code in the public repository, with a self-hosting guide for anyone who wants to run their own instance.
  - A public status page showing the service's own uptime and the time of its last successful check per network.

### Milestone 4: Ecosystem Adoption

- **Committed Date:** As each validator is verified, from Milestone 1 acceptance until Month 6 after approval
- **Focus:** Get MainNet validator operators using either the hosted service or the self-hosted agent.
- **Deliverables / Value Metrics:**
  - Up to 15 MainNet validators, not operated by Upflam, adopt the tool, verified as defined in the Acceptance Criteria. Hosted service users and self-hosted agent users both count.
  - Each verified validator releases one Milestone 4 payment of 150,000 CC (see Funding).
  - Supporting program: install guides and a short video, onboarding sessions with the Validator Operations community, outreach to hosting and node-as-a-service providers, and direct help for operators who ask about upgrades in public channels.
  - A public report with the final claim: alerts sent, LSUs covered, and how many alerted validators caught up before each deadline.

### Maintenance

Upflam commits to 24 months of maintenance after Milestone 3, covering both the agent and the hosted service. Upflam funds this from its own resources and will not request additional funding for it:

- **Hosted service runs free of charge** for the community for at least 24 months, including hosting costs and Upflam's validators used to observe each network.
- A compatible release within one week of any Splice or DA change that breaks a check: changes to `/info`, Scan, the topology format, image or chart layout, or release-note format.
- Security and dependency updates, issue triage, and review of outside contributions, such as new notification adapters.

---

## Acceptance Criteria

The Tech & Ops Committee will assess each milestone against its listed deliverables and the criteria below. Each submission includes the release tag, documentation, and reproducible evidence such as CI runs, logs, screenshots of delivered alerts, a registry export or a live demonstration.

### Milestone 1

- A clean install from the published docs on a Docker Compose validator on DevNet or TestNet detects SV consensus on a new Splice release and delivers a correct Slack alert, including the release notes and a link to them.
- An unacknowledged alert is repeated at the configured interval. Clicking **Acknowledge** in Slack stops the repeats and updates the message with who acknowledged it and when. If the node is still not upgraded when the quiet period ends, the alert fires again.
- For a real past release with a breaking change, the alert shows the breaking change and required steps at the top, above the release notes.
- The agent does not alert when fewer than 2/3 of SVs report the same version.
- The agent reports the versions of every tracked component present on the node, including the Utility and the DAR syncer when installed.
- An LSU-at-risk alert fires for a node whose version does not support an announced successor, demonstrated on DevNet or TestNet or by replaying a real past announcement.
- A Daml-model-not-vetted alert fires for a participant missing a required package version, and a resolved alert fires after it is vetted.
- Breaking-change detection flags the required operator action on real past Splice and Utility releases from the published evaluation set.
- The Docker socket-proxy configuration grants read-only access, and the agent works under it.
- Released images verify against their cosign signatures, and an SBOM is published. An agent built from source following the guide runs with no Upflam-hosted image or service.

### Milestone 2

- A clean install from the published docs on a validator deployed from the official Splice Helm charts on DevNet or TestNet detects SV consensus on a new Splice release and delivers a correct alert.
- One agent watches at least two validator namespaces and alerts for each separately.
- The agent runs under the documented RBAC, which grants only `get`, `list` and `watch`.
- Telegram alerts have the same content as Slack alerts. Clicking **Acknowledge** in Telegram stops the repeats, and the alert fires again after the quiet period if the node is still behind.

### Milestone 3

- An operator with no account connects Slack or Telegram, picks a validator, and receives alerts, demonstrated on MainNet or TestNet. Alerts repeat until acknowledged.
- The service correctly reports a validator's public version against SV consensus, and flags a validator whose vetted packages lag behind a required version.
- Unsubscribing stops all alerts to that destination.
- The service stores only validator party IDs, notification destinations and alert acknowledgement state, as shown by its published data schema.
- The source is public and a self-hosted instance can be started from the guide.

### Milestone 4

A validator counts as an adopter when all of the following hold:

- It is a MainNet validator operated by a company or team independent of Upflam.
- It uses either:
  - **the hosted service**, with a subscription active for at least 30 days that has delivered at least one alert or digest, or
  - **the self-hosted agent**, in Docker or Kubernetes, which has delivered at least one alert or digest on MainNet.
- It is evidenced by the hosted service's subscription records or the opt-in install registry, shared privately with the Committee. Operators who opt out of the registry can confirm in a GitHub comment or a Slack message to the Foundation instead.
- To keep adoption broad, at most two validators from the same organization count toward the total. Validators are attributed to organizations by party hint or by confirmation.

Each verified validator triggers one Milestone 4 payment of 150,000 CC, up to 15 validators.

### Review and Scope

- Supported Splice versions, DA components and test configurations will be agreed with the Committee at the start of delivery. Material scope changes require agreement on the corresponding schedule and funding.
- Review feedback should identify the unmet deliverable or acceptance criterion. A consolidated response is requested within 15 business days of each milestone submission.
- Defects that prevent the required workflows from working must be fixed before acceptance. Minor issues may be recorded with an agreed correction plan.
- If no LSU takes place on TestNet or DevNet during a milestone period, Upflam will demonstrate the LSU check by replaying a real past announcement, or agree another validation method with the Committee.
- Milestones 1, 2 and 3 can each be accepted independently of Milestone 4. If adoption evidence needs more time than Month 6, an extension may be agreed. Each Milestone 4 payment remains conditional on a verified validator.
- Code is public under Apache-2.0 with signed releases.

---

## Funding

**Total Funding Request:** 4,350,000 CC

### Payment Breakdown by Milestone

| Milestone | Committed Date | Payment | Payment Trigger |
| --- | --- | --- | --- |
| Milestone 1: Self-Hosted Agent for Docker, with Slack Alerts | Week 3 | 1,200,000 CC | Committee acceptance of Milestone 1 deliverables and criteria |
| Milestone 2: Kubernetes Support and Telegram Alerts | Week 6 | 600,000 CC | Committee acceptance of Milestone 2 deliverables and criteria |
| Milestone 3: Free Hosted Alerting Service | Week 9 | 300,000 CC | Committee acceptance of Milestone 3 deliverables and criteria |
| Milestone 4: Ecosystem Adoption | From Milestone 1 acceptance, as verified, until Month 6 | 2,250,000 CC | 150,000 CC per verified MainNet validator; maximum of 15 validators |
| **Total** | **6 months** | **4,350,000 CC** | |

52% of the grant (2,250,000 CC) is paid only as adoption is verified, 150,000 CC per validator. The other 48% (2,100,000 CC) funds the engineering in Milestones 1 to 3, whose payments do not depend on Milestone 4. Hosting the free service for 12 months is covered by Upflam (see Maintenance), not by the grant.

### Volatility Stipulation

The grant is denominated in a fixed total of 4,350,000 CC for the agreed scope. If an agreed extension beyond the committed dates results from Committee-requested scope changes or documented delays outside Upflam's reasonable control, Upflam and the Committee will review the remaining milestone amounts in light of significant USD/CC price movements.

Any adjustment to funding, scope or schedule requires written agreement. Previously accepted milestones and their agreed payments will not be repriced, and an extension does not remove the evidence requirement for remaining Milestone 4 payments.

---

## Co-Marketing

Upon release, Upflam will collaborate with the Foundation on:

- Announcement coordination for the Docker agent (M1), Kubernetes and Telegram support (M2), and the hosted service (M3).
- A technical blog post: *"Never miss an LSU: know before your validator falls behind."*
- Listing in the validator operator docs and onboarding material as a recommended monitoring tool, with a link to the hosted service.
- Joint sessions with the Validator Operations community and hosting providers.
- A case study with one of the adopting organizations.

---

## Motivation

**The upgrade cadence is not going to slow down, and upgrades now have hard deadlines.** Before LSU, a lagging validator kept working in a degraded way. After an LSU, a validator that cannot speak the successor protocol version simply stops. Every miss today means:

- **Operator downtime and lost rewards** while the node is stranded.
- **Foundation and DA support load.** Each missed upgrade turns into a support request and a custom recovery walk-through. After the November 2026 LSU, enough validators were stranded that Digital Asset published a dedicated [recovery guide](https://docs.canton.network/global-synchronizer/production-operations/validator-recovery-november-2026-lsu) for them. Each of those validators needed manual recovery that a timely alert could have prevented.
- **Erosion of trust in Canton as institutional infrastructure.** Validators are the network's edge, and a validator that silently stalls is a bad first impression for new operators.

Today the standard answer is "follow the calendar and upgrade every week." That works for operators with dedicated SRE teams who watch every channel. It fails for the long tail, and the roadmap expects most growth to come from that long tail: 10,000+ validators and self-service onboarding. Those operators do not need someone to upgrade for them. They need to be told, specifically and in time, that their node needs attention.

---

## Rationale

**Why alert-only.** DA maintainers raised automated upgrades as an attack vector, and we agree. A read-only tool cannot change a validator, so it can be recommended to every operator. The main cause of lagging validators is not knowing, and an alert fixes that.

**Why SV consensus as the version source.** The network already says which version is current: the version ≥ 2/3 of Super Validators are running. Following it means there is no new trusted party and no release server to compromise or keep online. SVs upgrade ahead of validators and ahead of LSU deadlines, so the alert reaches the operator before the deadline.

**Why both a self-hosted agent and a hosted service.** They serve different operators. Institutions and hosting providers want monitoring inside their own perimeter, covering every component, with no third party involved. Small operators want alerts with zero setup. The hosted service uses only public data and holds no node credentials, so it adds no trust assumption. It is open source, so anyone can run their own.

**Why rules plus a classifier for breaking changes.** Most releases need no operator action. The rare ones that do are easy to miss in a long changelog and hard to catch with rules alone. The classifier only adds information to alerts and never suppresses one. Any rule hit, error or uncertainty is shown as *action required*.

**Why not existing tools.**

- *Generic image watchers (Renovate, Diun, registry webhooks):* they follow registry tags, not network consensus, so they alert when a version is published rather than when the network moves. They know nothing about LSUs, Daml package vetting or Utility releases.
- *Generic monitoring (Prometheus, Grafana):* it can show a version string, but it does not know what version the network expects, when the next LSU is, or which packages must be vetted. Operators would have to build and maintain that logic themselves.
- *Documentation and reminders only:* validators still fall behind despite a published operations calendar. A general reminder does not tell an operator that *their* node is behind or that *their* participant is missing a package.

**Why Upflam.** We operate Canton validators and already run the [prototype](https://github.com/upflam/canton-operator) on them, with live SV consensus, container discovery, release-note classification and Slack alerts. That code is the base for Milestone 1.

---

## Constraints, Limitations and Out of Scope

- **Hosted coverage is limited to public data.** Components not visible on the network (wallet gateway, portfolio, DAR syncer) are covered only by the self-hosted agent. A validator's public version metadata can lag behind its actual version until the validator next updates its license metadata.
- **Not a version authority.** If the SVs do not reach 2/3 agreement, the tool reports no consensus and sends no version alert.
- **Not a recovery tool.** It does not perform late-LSU repair for a validator that is already stranded.
- **Out of scope:** automated upgrades of any kind, SV node monitoring, and deployment methods other than Docker Compose and Kubernetes for the self-hosted agent.

---

## Team Experience

Upflam operates Canton validators and builds infrastructure tooling for the Canton ecosystem. We built the Canton Node Operator prototype described above, and we run DevNet and TestNet validators that will be used for continuous testing throughout the grant and to observe each network for the hosted service.
