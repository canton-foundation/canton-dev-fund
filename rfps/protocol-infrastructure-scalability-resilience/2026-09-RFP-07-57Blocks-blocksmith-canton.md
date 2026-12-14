# BlockSmith for Canton: An Open-Source Starting Point for Self-Hosted Validators

## Development Fund Proposal

### Proposal Information

| Field | Details |
|---|---|
| **Author** | Diogo Silveira Mendonça \<diogo.silveira@57blocks.com\> · GitHub: [dsm-57b](https://github.com/dsm-57b) |
| **Organization** | 57Blocks ([57blocks.com](https://57blocks.com/)) |
| **RFP** | RFP 7: Expanded Network Access and Validator Onboarding (primary); RFP 23: Validator and Shared Infrastructure Security and Resilience (secondary) |
| **Champion** | Zhe, Bit Dynamics · GitHub: [@zheli](https://github.com/zheli) |
| **Total Funding Request** | 375,000 CC |
| **Project Duration** | 8 weeks of development, then 12 months of maintenance |
| **Status** | Submitted |
| **PR** | [#793](https://github.com/canton-foundation/canton-dev-fund/pull/793) |
| **Created** | 2026-09-15 |
| **Approved** | |
| **Label** | `node-deployment-operations` |

---

## Abstract

BlockSmith for Canton is a free, open-source (Apache 2.0) operator CLI that improves the onboarding experience for Canton validators: it reduces the friction and the time it takes to set up and run a node, guiding operators step by step from their first node onward. It takes a self-hosted validator from "I want to join the network" to a healthy node on DevNet, TestNet, or MainNet, and then handles the changes that follow: upgrade, restore, cleanup, hardening, re-onboarding.

BlockSmith is a starting point, not a destination. It runs the official Splice Docker Compose bundle (`validator_compose`) and does not vendor, fork, or replace it. Every change it makes is shown as a plan with the literal shell commands, so the node stays a standard, documented Compose deployment. An operator can stop using BlockSmith at any time, adopt an automated upgrade agent, or hand the node to a managed provider, and this grant publishes the runbook for doing so.

The value for the community is a shared, CLI-assisted path into Canton. Today, what a new operator needs to know to get a node onto the network and keep it there lives in the documentation. BlockSmith turns that knowledge into a smooth CLI experience that any new operator, application team, trainer, or provider can run, reuse, and improve, at no cost. A smoother and faster onboarding can attract more operators to the network and reduce how many give up partway through.

The product is the deterministic CLI. No API key, no model, and no assistant are required for any onboarding or day-2 command. `ask` is an optional, read-only complement for operators who want a conversation on top of the same code. It never applies a plan.

This proposal supersedes [#84](https://github.com/canton-foundation/canton-dev-fund/pull/84), narrowed to one module in response to reviewer feedback and the published 2026–2028 RFPs, and updated in December 2026 for the current proposal template and the proposals filed since.

A working prototype already runs on 57Blocks' own DevNet validator. Two recordings are linked below so reviewers can watch the default CLI path and the optional `ask` path. They are preview evidence, not a milestone claim.

**CLI path (default).** Deterministic commands only: plan, hash, apply, doctor, status, logs. No model and no API key.

<a href="https://drive.google.com/file/d/14VC3Qf1fWOX_c0mnqJyM8mVfFRlnpB07/view?usp=drive_link" target="_blank" rel="noopener noreferrer">CLI demo (no model)</a>

**Optional `ask` path.** Same node and the same underlying commands, driven as a conversation. The assistant is read-only; the operator still runs every change.

<a href="https://drive.google.com/file/d/1zXbm5MpGM-nvaCeJl_24kbi-4uEXSwPR/view?usp=drive_link" target="_blank" rel="noopener noreferrer"><code>ask</code> demo (optional assistant)</a>

---

## Specification

### 1. Objective

An operator can onboard a validator to a live Canton network, verify its readiness from evidence, keep it on the network through upgrades, and perform every later lifecycle change through a reviewable plan, without a support channel, a committee thread, a pile of ad-hoc scripts, or an AI provider.

The focus is the operator's first months: the first DevNet node, the move to TestNet and MainNet, and the first upgrades. This is where new operators most often get stuck or give up, and where a free, open tool can do the most to shorten setup time and lower the barrier to joining the network.

Self-service onboarding, readiness, and capacity assessment answer RFP 7. Reviewable day-2 changes and recoverability answer RFP 23. The assistant is optional and is not a second objective.

### 2. Implementation Mechanics

Three installables, one workspace: `blocksmith-canton` (operator CLI, laptop or node), `blocksmith-mcp` (stdio server on the validator, short reviewable dependency list), `blocksmith-core` (shared library). Secrets never reach git, diagnostics output, or the model. Redaction is applied before anything leaves the node.

**Self-service onboarding (RFP 7).**

- `init` creates a workspace: environment, deployment shape, sizing and dependency checks. State survives the multi-week onboarding process; the operator closes the laptop and resumes.
- `onboard notify` generates the Foundation form payloads. `onboard quorum` proves allowlist membership from live evidence: 2/3 unique Scan HTTP and sequencer `SERVING` answers, measured from the notified egress IP. Bookkeeping never gates a probe, and a failing probe demotes stale evidence so a later step cannot run on it.
- `up --plan` inspects the official Splice bundle and onboarding state and prints a numbered plan with its hash, including the literal shell recipe for operators who prefer to run every command by hand. `up --apply` requires the reviewed hash.
- Where the validator needs traffic to start or recover, the runbook points to the Foundation-funded [Open Source Traffic Purchase App](https://github.com/canton-foundation/canton-dev-fund/pull/855) rather than building a second purchase flow.

**Staying on the network (RFP 7 and RFP 23).**

- `doctor` warns when a node is falling behind: it compares the running Splice version with the network's announced minimum version and any scheduled Logical Synchronizer Upgrade (LSU), and reports how long the operator has before the node would stop working. This is read-only. Network upgrades follow [Super Validator governance](https://docs.canton.network/global-synchronizer/production-operations/logical-synchronizer-upgrade), and a validator that misses one can need a [recovery procedure](https://docs.canton.network/global-synchronizer/production-operations/validator-recovery-november-2026-lsu); an early warning is the cheapest way to avoid that.

**Reviewable day-2 changes (RFP 23).**

- `upgrade` plans a version-agnostic upgrade against the official release asset and its published SHA-256 digest, budgets backup and disk, takes a cold database volume archive as an exact rollback point, and requires ledger progress after start. `upgrade-restore` returns to that archive.
- `reclaim` frees disk by removing leftover images, leftover containers, and leftover BlockSmith operation directories, never the running version, never the live project, never the newest reset or upgrade rollback.
- `harden`, `reset`/`reset-restore`, and `reonboard` (recovery of a `MemberDisabled` identity) follow the same plan/hash/apply contract.
- `doctor`, `status`, `logs --why`, and `collect-diagnostics` are read-only. `doctor` reads ledger progress from the participant store: `readyz=200` without recent sequenced events is reported as up but not on the network.

**Capacity assessment (RFP 7).**

- `scale --plan` reads disk, memory, and active-contract-set growth (including per-package growth) and emits a sizing recommendation as a reviewable plan. Assessment only; no unattended writes.

**Moving on from BlockSmith.**

- A published runbook explains how to stop using BlockSmith and how to hand a node and its latest cold archive to another host, tool, or provider using standard Splice backup and restore. Any files BlockSmith adds beside the official bundle are plain, documented Compose files that the next operator can keep or remove.

**Assistant, optional and strictly read-only.**

- `ask` is not the product and is not required to use the product. It answers operator questions over a small MCP server started on the validator via the operator's existing SSH session. No new port, no daemon, no LLM on the validator, and it never applies a plan. Every deterministic command works identically without it. The default invocation of the CLI is the command list and help, not the assistant.

**What already runs** on 57Blocks' DevNet validator: onboarding, evidence-based readiness, hash-gated `up`, day-2 `upgrade` / `reclaim` / `harden` / `reset` / `reonboard`, read-only diagnostics, and optional `ask`.

**What this grant pays for:** the public Apache 2.0 repository and runbooks; a CLI-first default; `scale --plan`; the falling-behind and LSU warning in `doctor`; `upgrade-restore --plan --show-commands`; the "moving on" runbook; TestNet and MainNet-ready dogfood with published evidence; and a documented 12-month maintenance window.

**Non-goals.** BlockSmith does not and will not provide: unattended or automatic upgrades; managed hosting or operation of anyone's validator; a Kubernetes operator; high availability or failover; key-management (KMS/HSM) integration; SLA-backed support; a traffic purchase flow; a health-threshold catalogue or dashboards; an operations web console; DAR vetting or package management; wallet or party management. BlockSmith never holds cloud credentials.

**Security, operations, and dependencies.**

- *Operator control.* Every host change is a numbered plan with a hash and the literal commands; nothing changes without `--apply` and the reviewed hash. Upgrades and resets take a cold database archive first, so a failed change has an exact rollback point.
- *Secrets.* Secrets stay on the node. They never reach git, diagnostics bundles, or the optional assistant, and redaction runs before anything leaves the host. `ask` is read-only and cannot apply a plan.
- *Dependencies.* BlockSmith depends on the official `validator_compose` release assets, their published SHA-256 digests, and the documented onboarding process. When Splice changes the bundle layout or the onboarding steps, the maintenance window covers updating the tool; until then, `--show-commands` and the runbooks keep the manual path available.
- *Pace of the network.* Splice ships weekly, and network upgrades follow Super Validator votes. BlockSmith does not change that cadence; it makes it visible (`doctor`) and makes each upgrade reviewable and reversible.
- *Foundation-paced steps.* Form review and allowlist acceptance are outside the tool's control. BlockSmith keeps state across the wait and proves acceptance from evidence, but cannot shorten the Foundation's own review.

### 3. Architectural Alignment

- Composes official Splice artifacts; no protocol, Splice, or node changes required.
- Evidence over attestation matches the roadmap's zero-trust posture: the tool never asks the operator to assert what it can probe.
- Plan-before-change with `--show-commands` keeps the operator, not the tool, in control of a production validator, including operators who choose to copy the commands and never run `--apply` at all.
- Human-in-the-loop upgrades with a rollback archive, plus early warning when a node falls behind, follow the Splice team's guidance that alerting operators about upcoming upgrades is useful while fully automated upgrades make breaking changes harder for app providers ([review comment on #1073](https://github.com/canton-foundation/canton-dev-fund/pull/1073)).
- The default path has no model dependency. `ask` is an optional laptop-side client over a short-lived stdio MCP process. The validator-side component is started by SSH and gone when the session ends. No new port, no TLS certificate, no daemon.

### 4. Backward Compatibility

No backward compatibility impact.

BlockSmith composes the official `validator_compose` bundle. It does not vendor, fork, or replace Splice, Canton, PQS, or Helm. Existing nodes keep their current start path; operators adopt the CLI when they choose and can stop using it at any time.

---

## Milestones and Deliverables

The prototype already exists. The 8-week clock is the remaining public-good work, not a from-scratch build. Foundation-paced waits (form review, network acceptance) do not gate milestone acceptance; they are reported as they occur.

### Milestone 1: Public CLI and DevNet evidence

- **Committed Date:** Week 2 after approval
- **Focus:** Open the tool and publish a DevNet path that anyone can replay without a model.
- **Deliverables / Value Metrics:**
  - Public Apache 2.0 repository with contribution guidelines and operator runbooks, starting with a first-node guide for DevNet
  - CLI-first default (`blocksmith-canton` is help and subcommands; `ask` is opt-in)
  - DevNet bring-up completed on 57Blocks' validator through the published CLI and runbooks, with no model
  - Published DevNet bring-up pack: recordings, plans, and logs another operator can follow
  - Time from `init` to a healthy DevNet node recorded in the bring-up pack, as a public baseline for setup time
  - Runbooks and readiness checks offered for reuse under Apache 2.0 by the Foundation's onboarding material, the Splice documentation, and any operator or provider

### Milestone 2: Lifecycle, capacity, staying current, TestNet

- **Committed Date:** Week 6 after approval
- **Focus:** Finish the missing commands and publish repeatable day-2 evidence, including TestNet.
- **Deliverables / Value Metrics:**
  - `scale --plan` sizing assessment from live disk, memory, and ACS growth
  - Falling-behind and LSU warning in `doctor`
  - `upgrade-restore --plan --show-commands`
  - Published evidence of `upgrade` / `upgrade-restore`, `reset` / `reset-restore`, `reclaim`, `harden`, and `reonboard` on 57Blocks' validator
  - TestNet promotion completed through the tool, with published evidence another operator can follow

### Milestone 3: MainNet-ready dogfood

- **Committed Date:** Week 8 after approval
- **Focus:** Publish a full-lifecycle evidence pack on a MainNet-ready configuration that any operator can follow.
- **Deliverables / Value Metrics:**
  - Onboarding, bring-up, one upgrade-and-restore cycle, reclaim, harden, and the sizing assessment run on 57Blocks' validator in a MainNet-ready configuration
  - Recordings, plans, and logs published so any reviewer or operator can replay the lifecycle without `ask`
  - "Moving on from BlockSmith" runbook published
  - Documented maintenance plan; quarterly maintenance follows

---

## Acceptance Criteria

The Tech & Ops Committee will evaluate completion based on:

- Deliverables completed as specified for each milestone
- Demonstrated functionality or operational readiness
- Documentation and knowledge transfer provided
- Alignment with stated value metrics

The value this grant delivers is a public path any operator can follow, not a tool that only works in its authors' hands. Dogfood on 57Blocks' validator proves each command; the published runbooks and evidence packs let any operator follow the same path.

- **Milestone 1:** The repository is public under Apache 2.0. 57Blocks' DevNet validator is healthy (API responsive, ledger advancing, quorum proven) through the published CLI and runbooks, with no model. Bring-up recordings and logs are in that repository so other operators can replay the flow.
- **Milestone 2:** Published evidence from 57Blocks' validator: one full upgrade with verified artifacts and a demonstrated restore from the cold archive; one `reclaim` and one `harden` through the plan/hash gate; `scale --plan` produces a sizing recommendation from live disk, memory, and ACS growth; `doctor` reports the node's position against the network's minimum version and any scheduled LSU. Restore is inspectable with `--plan --show-commands` before `--apply`. TestNet promotion completed through the tool.
- **Milestone 3:** The full grant command set has been run on 57Blocks' live validator, not a sandbox, and the recordings, plans, and logs are published so any reviewer or operator can replay the lifecycle without `ask`. The "moving on" runbook and the maintenance plan are public.

**Adoption reporting.** BlockSmith collects no telemetry, so adoption is measured from public signals. From Milestone 1 onward, and in each quarterly maintenance update, 57Blocks publishes: operators outside 57Blocks who report a node brought up or maintained with BlockSmith (opt-in, through a pinned GitHub discussion); issues, pull requests, and runbook fixes from outside contributors; repository stars, forks, and release downloads; and any reuse of the runbooks or readiness checks in Foundation or Splice onboarding material. The report also tracks the setup-time baseline from Milestone 1 against later releases. These figures show the ecosystem value of each milestone; they do not gate its payment, because adoption by outside operators depends on Foundation-paced onboarding that 57Blocks does not control.

---

## Funding

**Total Funding Request:** 375,000 CC

### Payment Breakdown by Milestone

- Milestone 1 _(Public CLI and DevNet evidence)_: 100,000 CC upon committee acceptance
- Milestone 2 _(Lifecycle, capacity, staying current, TestNet)_: 175,000 CC upon committee acceptance
- Milestone 3 _(MainNet-ready dogfood)_: 100,000 CC upon final release and acceptance

This keeps #84's CC figure on a narrower scope: a focused module, a small grant, and results in weeks rather than quarters, with each milestone independently verifiable before the next is funded.

57Blocks funds continued quarterly maintenance windows for 12 months after Milestone 3 within this request.

### Volatility Stipulation

The project duration is under 9 months. Should the project timeline extend beyond 9 months due to Committee-requested scope changes, any remaining milestones must be renegotiated to account for significant USD/CC price volatility.

---

## Co-Marketing

Upon release, 57Blocks will collaborate with the Foundation on:

- Announcement coordination
- A technical write-up or case study of the self-service DevNet / TestNet / MainNet-ready path
- Developer or ecosystem promotion of the public CLI and runbooks

---

## Motivation

The roadmap targets 10,000 validators and operators who "can self-onboard to the network, merely requiring a traffic purchase." Today onboarding is a multi-week process: a Foundation notification form, an IP allowlist, sponsor super validator selection, two quorum-acceptance waits, and a first bring-up whose failures only experience explains. There is no shared tool that holds state across the wait, proves network acceptance from evidence, or makes the first start reviewable before it runs.

Every week of friction is a chance for a prospective operator to give up before their node ever joins the network. Shortening setup and guiding operators through each step serves the roadmap's growth target directly: more of the operators who start onboarding finish it.

The same gap continues after day 1. A validator that returns `readyz=200` can still be off the network. An upgrade can fail on disk that leftover images consumed. Splice ships weekly, network upgrades are scheduled by Super Validator vote, and a node that misses one stops working; validators that missed the November 2026 MainNet LSU needed a [recovery procedure](https://docs.canton.network/global-synchronizer/production-operations/validator-recovery-november-2026-lsu) that can mean a new participant ID. A node offline too long comes back `MemberDisabled`. Each of these is documented somewhere; none of them is executable.

RFP 7 asks for "self-service onboarding tooling," "automated readiness checks," and "capacity monitoring" that "reduce or eliminate Foundation and committee coordination of network access." The Foundation has funded the traffic side of that problem ([#855](https://github.com/canton-foundation/canton-dev-fund/pull/855)); no funded work covers the operator's own path from onboarding through upgrades.

Who benefits:

- **New operators** running their first Canton node, from a first DevNet experiment to MainNet, when onboarding and the first upgrades are most likely to go wrong.
- **Application teams and smaller organizations** that want their own validator but have no budget for a managed contract or a dedicated SRE team.
- **Trainers, community members, and support channels**, who can point newcomers to one public, tested path instead of repeating the same answers.
- **Managed providers and the wider ecosystem**, because every operator who gets started successfully is a potential future customer, partner, or contributor, and public runbooks raise the baseline for everyone.

The common need is a free, open, and reliable first experience. Operators who later move to an automated agent or a managed provider still benefit from a documented node and a published path to hand it over.

**Adoption plan.** The tool reaches operators where they already look for help: the runbooks and the first-node DevNet guide are offered to the Foundation's onboarding material and the Splice documentation under Apache 2.0; each milestone is presented in the Node Deployment & Operations SIG; and support-channel answers can point to one public, tested path. The Co-Marketing commitments above announce each public release. Uptake is reported as described under Acceptance Criteria.

---

## Rationale

This is an operator CLI that composes official Splice artifacts. The default approach is to extend what exists: `validator_compose`, published release SHA-256s, and the current onboarding process. BlockSmith does not replace those components.

BlockSmith is meant to be the open starting point that works alongside other tools and services rather than competing with them. More than one way to operate a validator is healthy for the network, and open runbooks any operator or provider can use keep operators free to choose. RFP 23 anticipates "approving multiple grants in this area as work progresses," and asks that proposals complement rather than duplicate existing work.

| Work | Relationship |
| :--- | :--- |
| Official Splice artifacts: `validator_compose`, Helm charts, PQS ([#67](https://github.com/canton-foundation/canton-dev-fund/pull/67)) | Never vendored. This grant composes the Compose bundle. Helm and PQS are out of scope. |
| Canton Node Operator ([#1073](https://github.com/canton-foundation/canton-dev-fund/pull/1073)) | Complementary approaches to upgrades. #1073 follows Super Validator consensus automatically; BlockSmith plans each upgrade for operator review, verifies artifacts, and keeps a rollback archive. BlockSmith's falling-behind warning suits operators who upgrade by hand; operators who want unattended upgrades can adopt an agent, and the "moving on" runbook covers that switch. |
| Open Source Traffic Purchase App ([#855](https://github.com/canton-foundation/canton-dev-fund/pull/855), approved) | Complementary. BlockSmith's onboarding runbook points to it at the traffic step instead of building its own purchase flow. |
| Canton Validator Reliability Suite ([#747](https://github.com/canton-foundation/canton-dev-fund/pull/747), [#748](https://github.com/canton-foundation/canton-dev-fund/pull/748), [#749](https://github.com/canton-foundation/canton-dev-fund/pull/749)) and Canton Horizon ([#861](https://github.com/canton-foundation/canton-dev-fund/pull/861)) | Complementary. The suite assesses read-only and by design "writes nothing"; Horizon estimates traffic and Canton Coin runway. BlockSmith is the reviewable path that onboards and changes the node, and `scale --plan` sizes disk, memory, and ACS rather than traffic. An operator can run the suite to find an issue and BlockSmith to act on it. We ship no competing check catalogue, thresholds, or dashboards. |
| Managed validator hosting and operations platforms | Complementary. These serve organizations that need Kubernetes deployments, high availability and failover, key-management integration, consoles, and SLA-backed support, all non-goals for BlockSmith. BlockSmith serves the step before: a single-host Compose node and the operator's first months on the network, free of charge. When an operator outgrows it, its runbooks and cold archives make the handover to a provider documented rather than ad hoc. |
| Hacken Canton Monitor ([#302](https://github.com/canton-foundation/canton-dev-fund/pull/302), accepted) | Party-risk monitoring. No overlap; we do not define health metrics. |
| DevKit ([#18](https://github.com/canton-foundation/canton-dev-fund/pull/18)), Denex ([#318](https://github.com/canton-foundation/canton-dev-fund/pull/318)), dAppBooster ([#390](https://github.com/canton-foundation/canton-dev-fund/pull/390)) | Developer onboarding to LocalNet. BlockSmith onboards a validator operator to a live network. Different persona, no overlap. |
| Canton CRO ([#573](https://github.com/canton-foundation/canton-dev-fund/pull/573)), CantonVet ([#746](https://github.com/canton-foundation/canton-dev-fund/pull/746)) | Party replication and DAR vetting are out of our scope by design. |

**Why narrower than #84.** That filing described a full operator platform. Reviewers asked for a concrete product and a clear difference from existing work. Since then the Foundation published the RFPs, which fund focused modules, and adjacent areas we had listed (dashboards, health ranges, configuration assessment, PQS operation) are now covered elsewhere. This filing keeps the original ask and concentrates it on the operator's own onboarding-to-upgrade path, which remains open.

57Blocks is a 300-engineer firm focused on Web3 infrastructure. We operate our own Canton validator and built this tool against our own DevNet bring-up, and every failure mode in this proposal is one we hit ourselves. BlockSmith is 57Blocks' toolchain brand: [blocksmith.co](https://www.blocksmith.co/) is the same one-workflow idea for Stellar Soroban developers; this proposal is its Canton edition, for validator operators. Deliverables, code, and documentation are produced and reviewed by our human engineering team, with AI-assisted development used as standard practice under the repository's AI policy.
