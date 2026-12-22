# BlockSmith for Canton: An Open-Source Starting Point for Self-Hosted Validators

## Development Fund Proposal

### Proposal Information

| Field | Details |
|---|---|
| **Author** | Diogo Silveira Mendonça \<diogo.silveira@57blocks.com\> · GitHub: [dsm-57b](https://github.com/dsm-57b) |
| **Organization** | 57Blocks ([57blocks.com](https://57blocks.com/)) |
| **RFP** | RFP 7: Expanded Network Access and Validator Onboarding (primary); RFP 23: Validator and Shared Infrastructure Security and Resilience (secondary) |
| **Champion** | Zhe, Bit Dynamics · GitHub: [@zheli](https://github.com/zheli) |
| **Total Funding Request** | 645,000 CC (375,000 CC for delivery, up to 270,000 CC for adoption) |
| **Project Duration** | 8 weeks of development, adoption until month 12, and 12 months of maintenance after Milestone 3 |
| **Status** | Submitted |
| **PR** | [#793](https://github.com/canton-foundation/canton-dev-fund/pull/793) |
| **Created** | 2026-09-15 |
| **Approved** | |
| **Label** | `node-deployment-operations` |

---

## Abstract

BlockSmith is a free, open source (Apache 2.0) command line interface which helps Canton network operators to easily deploy and operate their nodes. It transitions a self-hosted node from the desire to ‘join’ a network to successfully operating on either DevNet, TestNet and/or MainNet – and then facilitates further operations such as node upgrades, recovery, clean-up and re-bootstrapping as well as security hardening.

BlockSmith utilises, rather than modifying or replacing, the official Splice `validator_compose` Docker Compose configuration. All modifications made by BlockSmith are presented as a script-based plan which ensures that nodes continue to be deployed using the original, well-documented Compose definition. At any point operators may choose to cease using BlockSmith and use another automated upgrade tool or transfer their node to a service provider. This grant publishes the runbook for doing so.

Currently, information to allow operators to deploy and maintain nodes on networks using Canton is contained within documentation. BlockSmith converts this information into an easy-to-use command line process which can be used, and further developed, by any new operator, application group, educator and/or service provider – at no cost. Improving the ease with which operators can deploy and maintain nodes may encourage more to participate and help to avoid operators abandoning their nodes.

No API key, model or ‘assistant’ is needed to use BlockSmith for either initial or post-deployment operations. However, operators wishing to have a conversation on top of the same code may use the optional, read-only `ask` feature – but `ask` never applies a plan.

This proposal replaces [#84](https://github.com/canton-foundation/canton-dev-fund/pull/84). In line with comments received and the published 2026-2028 RFPs, it has been revised to concentrate on a single component. Further updates were made in December 2026 to conform to the present proposal format and to take account of later proposals.

A prototype version of BlockSmith is already operating on 57Blocks’ DevNet node. Two videos are provided below which demonstrate both the basic BlockSmith CLI and the optional `ask` interaction. Note that these are indicative only and are not a milestone claim.

**CLI path (default).** Only deterministic commands are used – plan, hash, apply, doctor, status and logs. Neither a model nor an API key is needed.

<a href="https://drive.google.com/file/d/14VC3Qf1fWOX_c0mnqJyM8mVfFRlnpB07/view?usp=drive_link" target="_blank" rel="noopener noreferrer">CLI demo (no model)</a>

**Optional `ask` path.** The same node and the same underlying commands, driven as a conversation. The assistant provides read-only access; operators still execute every change.

<a href="https://drive.google.com/file/d/1zXbm5MpGM-nvaCeJl_24kbi-4uEXSwPR/view?usp=drive_link" target="_blank" rel="noopener noreferrer"><code>ask</code> demo (optional assistant)</a>

---

## Specification

### 1. Objective

Operators may bootstrap nodes to participate in any running Canton network, confirm from evidence that they are correctly prepared to do so and continue to maintain them (including upgrading) – and execute all subsequent operations using a checkable plan – without needing to engage any support service, discuss with any group or maintain a collection of arbitrary scripts, nor involve any AI service.

Many operators have trouble, and often desist, during the initial phases of operating nodes – firstly deploying a node on DevNet, then transitioning to TestNet and MainNet and subsequently upgrading. A free and open source solution can provide significant assistance to overcome these issues and encourage more operators to participate.

Self-service bootstrapping, readiness and capacity checks are addressed by RFP 7. Checkable post-deployment operations and recovery address RFP 23. As mentioned, the `ask` feature is optional and is not a further aim.

### 2. Implementation Mechanics

Three components: `blocksmith-canton` (operator CLI, on a laptop and/or the node), `blocksmith-mcp` (stdio server on the validator plus a short, reviewable list of dependencies) and `blocksmith-core` (shared library). Secrets never reach git, diagnostic output or the model – and data is redacted prior to leaving the node.

**Self-service onboarding (RFP 7).**

- `init` initialises a working environment and checks the deployment, sizing and dependencies. State is kept, so the operator can re-connect after a period of several weeks’ on-boarding.
- `onboard notify` generates the payloads for the Foundation forms. `onboard quorum` confirms that a node is on the allow-list by analysing two thirds of distinct Scan HTTP and sequencer `SERVING` responses (from the notified egress IP address). Record-keeping never blocks a probe, and unsuccessful probes discard old confirmations, preventing further processing based on them.
- `up --plan` analyses both the official Splice bundle and on-boarding information to produce a numbered plan with associated hash – and a verbatim list of commands for operators wishing to execute each command themselves. `up --apply` needs the approved hash.
- When a validator requires traffic to start (or to recover), the runbook refers to the Foundation-sponsored [Open Source Traffic Purchase App](https://github.com/canton-foundation/canton-dev-fund/pull/855) – and does not create a separate purchasing mechanism.

**Staying on the network (RFP 7 and RFP 23).**

- `doctor` monitors whether a node is lagging. It compares the currently-installed Splice version with the minimum version announced by the network (and any planned Logical Synchronizer Upgrade (LSU)) and indicates how long before the node would become non-functional. It is read-only. Network upgrades are decided by [Super Validator governance](https://docs.canton.network/global-synchronizer/production-operations/logical-synchronizer-upgrade) and validators may require a [recovery procedure](https://docs.canton.network/global-synchronizer/production-operations/validator-recovery-november-2026-lsu) if they miss one. Providing early notification is the most cost-effective way to avoid this.

**Reviewable day-2 changes (RFP 23).**

- `upgrade` arranges a version-agnostic upgrade using the official release asset and its published SHA-256 checksum. It also budgets for the backup and disk space. A cold database volume archive provides a precise point for rolling back to, and ledger activity must be confirmed following start-up. `upgrade-restore` reverts to this archive.
- `reclaim` liberates storage by deleting leftover images, containers and BlockSmith working directories (but not the current node version, nor the live project, nor the latest reset/upgrade roll-back).
- `harden`, `reset`/`reset-restore` and `reonboard` (to recover a `MemberDisabled` identity) also use the plan/hash/apply pattern.
- `doctor` inspects ledger progress held at the participant and indicates when a node is ‘up’ (but not connected) – returning 200 for `readyz` and with no recently-sequenced events. `doctor`, `status`, `logs --why` and `collect-diagnostics` are all read-only.

**Capacity assessment (RFP 7).**

- `scale --plan` examines and assesses storage and memory usage and the growth of the active contract set (and individual packages) to recommend suitable resources – again for manual evaluation. Automatic actions are not taken.

**Moving on from BlockSmith.**

- A runbook explains how to stop using BlockSmith and migrate both a node and latest cold archive to a different environment, tool and/or service. Extra files created by BlockSmith alongside the primary package are easy-to-understand Compose files which may be kept or removed by later users.

**Assistant, optional and strictly read-only.**

- `ask` is not part of the product and the product does not require it. Instead, it answers operator questions by communicating with a small MCP service (also started on the validator) across an operator’s existing SSH link. No new ports are opened and there is no background process or LLM on validators. Furthermore, `ask` does not run any plans. All ‘deterministic’ functions behave identically whether or not `ask` is used. By default, the command list and associated help are displayed – `ask` is not used.

**Live on 57Blocks’ DevNet validator:** On-boarding, verified ‘ready’, hash-activated `up`, day-2 functions (`upgrade`, `reclaim`, `harden`, `reset` and `reonboard`), read-only information and (optionally) `ask`.

**Funded by this grant:** Open source code (Apache 2.0) and runbooks; a CLI-first default; `scale --plan`; ‘falling behind’ and LSU notifications (from `doctor`); `upgrade-restore --plan --show-commands`; a local `report` command for adoption evidence; ‘moving on’ runbook; TestNet and MainNet-ready dogfooding (with published evidence); and a 12 month period for which maintenance is documented.

**Non-goals.** BlockSmith does not and will not perform automatic updates. Nor will it operate or manage any user’s validators, nor provide a Kubernetes operator. Nor will it offer high-availability and fail-over, key storage (KMS/HSM) or SLA-supported support. Nor will it provide a service to purchase network traffic, a list of health criteria or dashboards, or a web-based operational interface. Nor will it vet DARs or manage packages – nor manage user wallets and parties. BlockSmith never stores cloud access information.

**Security, operations, and dependencies.**

- *Operator control.* All node reconfigurations require both a plan (and hash) and explicit commands. No action is taken without both `--apply` and the approved hash. Both upgrades and resets initially take a cold database archive to define a particular point-in-time to which a node can be rolled back if reconfiguration encounters problems.
- *Secrets.* Secrets remain on the node. No secrets are sent to git, diagnostic bundles or (optional) `ask`. Secrets are redacted before being transmitted from a node. As stated, `ask` cannot run plans.
- *Dependencies.* BlockSmith depends on official Splice `validator_compose` resources and their published SHA-256 hashes and the on-boarding procedure. If Splice modifies either of these then BlockSmith is updated during the maintenance period. Before then, `--show-commands` and runbooks continue to support manual processes.
- *Pace of the network.* New Splice versions come out every week. Network updates are decided by Super Validators. Again, BlockSmith does not modify this process but provides visibility of it (via `doctor`) and allows each update to be both examined and reversed.
- *Foundation-paced steps.* Form review and allow-list approval are outside BlockSmith’s remit. Whilst BlockSmith keeps its state during the wait and confirms acceptance (using evidence), it cannot speed-up the Foundation’s processing.

### 3. Architectural Alignment

- Built on official Splice artifacts. No modifications to the protocol, Splice or nodes are required.
- Rather than relying on operator statements (in line with the roadmap’s zero-trust posture), BlockSmith never asks operators to state information which it can verify.
- Plan then apply (with `--show-commands`): operators, and not BlockSmith, control their production validators. They may also avoid using `--apply` and manually run the commands (as they choose) to achieve their desired result.
- Operators are alerted when a node lags, and each upgrade takes a rollback archive. As recommended by the Splice team ([review comment on #1073](https://github.com/canton-foundation/canton-dev-fund/pull/1073)), alerting operators about upcoming upgrades is useful. Fully automatic upgrades however complicate the process for application providers to handle breaking changes.
- No model on the default path. `ask` is an optional application on operators’ laptops which interacts with a temporary stdio MCP process. On the validator side, a process is initiated via SSH and closed when the session ends. Neither new ports nor TLS certificates are used and there is no background process.

### 4. Backward Compatibility

No backward compatibility impact.

BlockSmith is built atop the official `validator_compose` package. It does not vendor, fork or replace Splice, Canton, PQS or Helm. Existing nodes continue to use their existing method to initiate. At any point operators may start using – and later stop using – the BlockSmith command line interface.

---

## Milestones and Deliverables

The prototype already exists. Rather than building ‘from-scratch’, the 8 week timespan represents further work to be done for the public good. Foundation processes such as form review and network approval do not block acceptance of milestones – they are simply reported as they occur.

### Milestone 1: Public CLI and DevNet evidence

- **Committed Date:** Week 2 after approval
- **Focus:** Open the tool and share a DevNet path which can be re-run by anyone – without using a model.
- **Deliverables / Value Metrics:**
  - Public Apache 2.0 source code, contribution guidelines and operator guidance (starting with a first-node guide for DevNet)
  - CLI as default (`blocksmith-canton` provides help and sub-commands; `ask` is optional)
  - DevNet successfully initialised on 57Blocks’ validator using the shared tool and guidance – again, without using a model
  - Published DevNet bring-up pack with recordings, plans and logs for other operators to use
  - Time taken from `init` to a healthy DevNet node – also recorded in the bring-up pack – providing a public benchmark for operators
  - Runbooks and readiness checks offered for re-use (under Apache 2.0) to the Foundation’s on-boarding information, Splice documentation and any operator or service provider

### Milestone 2: Lifecycle, capacity, staying current, TestNet

- **Committed Date:** Week 6 after approval
- **Focus:** Complete additional commands and share reproducible day-2 information (including TestNet).
- **Deliverables / Value Metrics:**
  - `scale --plan` to analyse disk, RAM and ACS expansion to recommend appropriate resource requirements
  - Warning of lagging and LSU events – in `doctor`
  - `upgrade-restore --plan --show-commands`
  - `blocksmith-canton report`: a local summary of the plans applied on a node (commands, plan hashes, dates and validator party), with no telemetry
  - Published evidence of 57Blocks’ successful performance of `upgrade` and `upgrade-restore`, `reset` and `reset-restore`, `reclaim` and `harden` and `reonboard` on its validator
  - TestNet successfully promoted using the tool – with evidence published for others to follow

### Milestone 3: MainNet-ready dogfood

- **Committed Date:** Week 8 after approval
- **Focus:** Share end-to-end information on a MainNet-ready setup for any operator to follow.
- **Deliverables / Value Metrics:**
  - On-boarding and initial node set-up, one upgrade/restore, `reclaim` and `harden` plus the `scale --plan` analysis performed on 57Blocks’ validator (in a MainNet-ready environment)
  - Recordings, plans and logs for any reviewer or operator to re-run without using `ask`
  - ‘Moving on from BlockSmith’ guidance
  - A documented maintenance programme – with maintenance undertaken every three months

### Milestone 4: Adoption

- **Committed Date:** Month 12 after approval
- **Focus:** Outside teams run their own validators with BlockSmith.
- **Deliverables / Value Metrics:**
  - Up to four qualifying teams, each running its own validator
  - 60,000 CC per qualifying team, plus 30,000 CC when the fourth team qualifies
  - Qualification rules and an adopter report template in the repository from Milestone 1

Any entity (including 57Blocks’ clients) that runs its own validator(s) and uses BlockSmith to perform any of: on-board (`up --apply`), upgrade, `reclaim` and/or `harden` – on either TestNet or MainNet – qualifies. Their validator(s) must remain on the relevant network for at least 30 days. Validators that 57Blocks operates do not qualify. To demonstrate qualification, teams provide both the output of `blocksmith-canton report` and a brief statement confirming that they used BlockSmith for a particular task – either in a public GitHub discussion or confidentially to the Foundation. The Committee can also view the validator party’s activity on Scan. Multiple validators owned by the same entity form part of a single team. Current validators also qualify via an upgrade and therefore teams do not need to await further on-boarding to qualify. Unpaid Milestone 4 funds expire at month 12. Should teams still be within their 30 day period at month 12, the Committee may prolong the deadline by up to three months.

---

## Acceptance Criteria

The Tech & Ops Committee will evaluate completion based on:

- Deliverables completed as specified for each milestone
- Demonstrated functionality or operational readiness
- Documentation and knowledge transfer provided
- Alignment with stated value metrics

As noted above, this provides a public route which all operators can use – not a tool restricted to its creators. 57Blocks tests each function on its own validator and operators can then follow exactly the same process.

- **Milestone 1:** The code is publicly available (Apache 2.0) and 57Blocks’ DevNet validator is healthy (processing API requests and advancing its ledger and with quorum proven) using the shared tool and guidance – again, without using a model. Bring-up recordings and logs are also in the same repository for other operators to re-run.
- **Milestone 2:** Published evidence from 57Blocks’ validator showing: one successful upgrade with verified artifacts and one successful cold archive restore; one `reclaim` and one `harden` (using plan/hash gate); and `scale --plan` producing a recommended resource requirement based on real-time disk, RAM and ACS expansion. `doctor` also reports where a node stands relative to the minimum network version and any planned LSU events. Prior to executing `--apply`, the restore operation can be analysed using `--plan --show-commands`. TestNet was also successfully promoted using the tool.
- **Milestone 3:** The full grant command set has been executed on 57Blocks’ live validator (not test environment) and recordings, plans and logs are published for any reviewer or operator to re-run without using `ask`. Both ‘moving on’ guidance and the maintenance programme are also publicly available.
- **Milestone 4:** The Committee, or the Foundation (confidentially), has the reports and statements relating to all qualifying teams. Payments are made per team.

**Adoption reporting.** BlockSmith does not collect any telemetry so adoption is analysed from public signals. From Milestone 1 and in each subsequent 3-monthly maintenance period, 57Blocks reports on:

- External operators who use BlockSmith to start and/or maintain nodes (voluntarily, by posting in a pinned GitHub discussion);
- External contributions (both issues and pull requests and corrections to runbooks);
- GitHub stars, forks and release downloads, and
- Any re-use of runbooks and/or checks in the Foundation and/or Splice on-boarding information.

It also monitors and compares a baseline set-up time (from Milestone 1) with later releases. Stars, forks and downloads are provided as indicative information only and are in addition to Milestone 4 payments, which relate solely to qualifying teams.

---

## Funding

**Total Funding Request:** 645,000 CC

### Payment Breakdown by Milestone

- Milestone 1 _(Public CLI and DevNet evidence)_: 100,000 CC upon committee acceptance
- Milestone 2 _(Lifecycle, capacity, staying current, TestNet)_: 175,000 CC upon committee acceptance
- Milestone 3 _(MainNet-ready dogfood)_: 100,000 CC upon final release and acceptance
- Milestone 4 _(Adoption)_: up to 270,000 CC: 60,000 CC per qualifying team for up to four teams, plus 30,000 CC when the fourth team qualifies

The 375,000 CC for Milestones 1 to 3 applies the CC asked for in #84 to a more limited scope – a specific component and a limited grant – and achieves results in weeks (not quarters). Each milestone can be confirmed prior to seeking funding for the next. Under Milestone 4, up to 270,000 CC – around 42% of the total – is paid only for confirmed adoption.

Within this request 57Blocks also funds 12 months’ worth of 3-monthly maintenance periods following Milestone 3.

### Volatility Stipulation

The project duration is greater than 6 months. The grant is denominated in fixed Canton Coin and will require a re-evaluation at the 9-month mark.

---

## Co-Marketing

Upon release, 57Blocks will collaborate with the Foundation on:

- Announcement coordination
- A technical write-up or case study of the self-service DevNet / TestNet / MainNet-ready path
- Developer or ecosystem promotion of the public CLI and runbooks

---

## Motivation

The roadmap targets 10,000 validators and operators who "can self-onboard to the network, merely requiring a traffic purchase." Currently, operators must spend several weeks on a multi-step process (including submitting a form to the Foundation, establishing an IP allow-list and selecting a Super Validator to sponsor them) to begin on-boarding. They then wait for two further periods for network quorum to approve them and then perform an initial node set-up – the problems with which can only be identified after they have been attempted. There is no common mechanism to track operators’ progress through these stages, confirm network approvals from evidence, or make a first node set-up reviewable before it runs.

Every week of friction is a chance for operators to give up on joining the network before their node is approved. Improving the on-boarding process and providing operators with clear guidance through each stage therefore assists in reaching the targeted number of operators who successfully complete on-boarding.

Even validators returning a `readyz=200` status may not be on the network. Upgrades can also fail due to old images consuming all disk space. New Splice versions are released weekly and network upgrades are decided by Super Validator vote. Any node which misses one stops working. For example, validators who missed the November 2026 MainNet LSU had to undertake a [recovery process](https://docs.canton.network/global-synchronizer/production-operations/validator-recovery-november-2026-lsu) – potentially involving acquiring a new participant identity. Similarly, nodes which are offline for extended periods become `MemberDisabled`. Again, whilst these scenarios are documented, none of that documentation can be run.

RFP 7 asks for "self-service onboarding tooling," "automated readiness checks," and "capacity monitoring" that "reduce or eliminate Foundation and committee coordination of network access." The Foundation has funded aspects relating to traffic (see [#855](https://github.com/canton-foundation/canton-dev-fund/pull/855)) but no work has been funded to address operators’ own on-boarding and upgrade process.

Who benefits:

- **New operators** establishing their first Canton node – from experimenting with DevNet through to participating on MainNet – and most likely to face problems both on-boarding and during initial upgrades.
- **Application teams and smaller organisations** wanting to operate their own validator(s) but without the resources to engage a managed service or employ a dedicated SRE team.
- **Trainers, community and support** – to direct new operators to one well-tested public resource rather than needing to re-provide information.
- **Managed services and the broader community** – as every operator who successfully starts a node represents a possible future customer, collaborator or contributor. Public runbooks also set a standard for everyone.

All operators need an open, free and reliable means to commence. Even those who later use an automated agent or engage a managed service benefit from having both a documented node and a published process to transfer it.

**Adoption plan.** Operators already go to particular places to obtain assistance. Runbooks and the first-node DevNet guide are offered to both the Foundation’s on-boarding information and Splice documentation (both under Apache 2.0). Each milestone is presented in the Node Deployment & Operations SIG and support can direct operators to the single, well-tested resource. As mentioned above, each public release is announced via Co-Marketing commitments. Adoption is analysed as described in the Acceptance Criteria. Upon release of Milestone 1, 57Blocks posts on both the Canton forum and the SIG encouraging operators to test BlockSmith, providing a link to the adopter report template. We expect between four and six external teams to use BlockSmith to operate validators during the first year – predominantly new operators and smaller teams. Milestone 4 pays for four of them.

---

## Rationale

This tool utilises official Splice components. By default it extends existing functionality – namely `validator_compose`, published release SHA-256 checksums and current on-boarding – and does not replace these.

Rather, BlockSmith provides a freely available and open resource which co-exists with – and does not compete with – other tools and services. There are multiple ways to operate a healthy validator and operators are free to select their preferred method. RFP 23 anticipates "approving multiple grants in this area as work progresses," and asks that proposals add to – rather than repeat – existing work.

| Work | Relationship |
| :--- | :--- |
| Official Splice artifacts: `validator_compose`, Helm charts, PQS ([#67](https://github.com/canton-foundation/canton-dev-fund/pull/67)) | Never vendored. This grant uses the Compose package. Helm and PQS are outside the scope. |
| Canton Node Operator ([#1073](https://github.com/canton-foundation/canton-dev-fund/pull/1073)) | Complementary upgrade mechanisms. While #1073 automatically follows Super Validator agreement, BlockSmith creates and presents upgrade plans for operator examination and verifies the artifacts. It also keeps a rollback archive. The BlockSmith lagging alert is suitable for operators performing manual upgrades. Operators wishing to automate upgrades can introduce an agent – the ‘moving on’ guidance describes this transition. |
| Open Source Traffic Purchase App ([#855](https://github.com/canton-foundation/canton-dev-fund/pull/855), approved) | Complementary. BlockSmith’s on-boarding guidance refers to this tool for the traffic part of the process – rather than creating its own traffic purchasing functionality. |
| Canton Validator Reliability Suite ([#747](https://github.com/canton-foundation/canton-dev-fund/pull/747), [#748](https://github.com/canton-foundation/canton-dev-fund/pull/748), [#749](https://github.com/canton-foundation/canton-dev-fund/pull/749)) and Canton Horizon ([#861](https://github.com/canton-foundation/canton-dev-fund/pull/861)) | Complementary. The suite checks read-only and by design "writes nothing"; Horizon estimates traffic and Canton Coin runway. BlockSmith is the reviewable path to both on-board and modify nodes. Disk, RAM and ACS are analysed by `scale --plan` – not traffic. Operators can use the reliability tools to identify problems and BlockSmith to address them. We do not provide alternative sets of checks, criteria or visualisations. |
| Managed validator hosting and operations platforms | Complementary. These cater for organisations requiring advanced functionalities such as Kubernetes, high-availability and fail-over, key management and user interfaces together with SLA-supported support – none of which are objectives for BlockSmith. BlockSmith addresses the earlier stage – providing a single-host validator set-up using Compose and supporting operators’ initial period on the network, free of charge. Once operators progress beyond this, runbooks and cold archives ensure that they transfer to a service provider in a documented manner – rather than informally. |
| Hacken Canton Monitor ([#302](https://github.com/canton-foundation/canton-dev-fund/pull/302), accepted) | Party-risk monitoring. No overlap – we do not define health metrics. |
| DevKit ([#18](https://github.com/canton-foundation/canton-dev-fund/pull/18)), Denex ([#318](https://github.com/canton-foundation/canton-dev-fund/pull/318)), dAppBooster ([#390](https://github.com/canton-foundation/canton-dev-fund/pull/390)) | Developer on-boarding to LocalNet. BlockSmith on-boards a validator operator to a live network. Different role – no overlap. |
| Canton CRO ([#573](https://github.com/canton-foundation/canton-dev-fund/pull/573)), CantonVet ([#746](https://github.com/canton-foundation/canton-dev-fund/pull/746)) | Party replication and DAR vetting are outside our scope by design. |

**Why narrower than #84.** A more comprehensive operator solution was suggested in #84. Reviewers requested both a defined solution and indication of how this differed from existing work. Since then, the Foundation has issued further RFPs to fund specific areas. Some of the areas originally indicated (including dashboards, health criteria and configuration and PQS operations) are now addressed by other work. Here we retain and narrow the original request to focus on operators’ own on-boarding and upgrade process – which remains open.

57Blocks is a 300-engineer company specialising in Web3 infrastructure. We operate our own Canton validator and developed BlockSmith in conjunction with our own DevNet set-up. All of the problem scenarios described in this proposal were ones we experienced. BlockSmith is our brand for operator tools. Just as [blocksmith.co](https://www.blocksmith.co/) provides a unified process for Stellar Soroban developers, this proposal is its Canton edition, for validator operators. Our human engineering team produces and reviews all deliverables, code and documentation. AI is used as standard to assist with development (as detailed in the AI policy for this code-base).
