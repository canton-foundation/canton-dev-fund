# App upgrades and DAR distribution: design previews

**This is not a funding proposal and is not meant to be merged.**
It is a focal point for aligning the work on app upgrades and DAR distribution across the ecosystem.
We share it as a pull request to this repository because most related proposals are discussed here, in particular those for [RFP 3](https://github.com/canton-foundation/canton-dev-fund/blob/main/2026-2028-strategic-roadmap.md#protocol-infrastructure-scalability--resilience) (automated application management), and every line can be commented on.

An app's .dar files matter at two times.
At **development time**, developers find packages, depend on them and build their own.
At **deployment time**, the packages reach the validator nodes, get vetted, and are used in transactions.

Work on reducing development time friction is well under way.
Deployment time is where a holistic solution is still missing.
Today, rolling out or upgrading a Daml app requires every validator operator that hosts an involved party to obtain, review, upload and vet the app's .dar files.
Several CIPs and Development Fund proposals address parts of this problem.
Digital Asset is working on a design for deployment time as a whole, and mirrors two previews of it here:

- [Canton-native apps](canton-native-apps.md) (working title): who decides which code runs for an app, and how that code reaches validator nodes.
- [Better mixed-version support for SCU](mixed-version-scu.md): how transactions keep working while parties vet different versions of a package.

Both are work in progress and very likely to change. Each section states its status.
The terms shared by this page and the two previews are explained in [Terminology](#terminology) at the end.

## Concerns

| Concern | Today | Direction of the designs | Preview |
|---|---|---|---|
| **Deployment time** | | | |
| A.1 Publish packages, provenance and audits | ad hoc per app provider | app provider publishes app packages to a well-known location | Canton-native apps |
| A.2 Discover and deliver .dar files to nodes | uploaded by each node operator | nodes download them on demand | Canton-native apps |
| A.3 Decide who vets what | the node operator, per participant | the party, per app; secure auto-upgrades | Canton-native apps |
| A.4 Plan and apply vetting changes | scripts per operator | driven by what the app provider publishes | Canton-native apps |
| A.5 Isolate apps from each other | none: one vetting state per participant for all apps; authority delegated in one app can be used on another | a vetting state per app; restricted cross-app calls | Canton-native apps |
| A.6 Transact during a roll-out | one version per package name in a transaction | a version per transaction node | Mixed-version support |
| **Development time** | | | |
| B.1 Find and depend on packages | `data-dependencies` on .dar files obtained ad hoc | out of scope | |
| B.2 Build .dar files and verify them against their source | local builds; no standard way to verify a .dar against its source | out of scope | |

The development-time concerns are listed so that we can refer to them. They depend on deployment time in one place: sharing template libraries between apps (B.1) needs the vetting state isolation of A.5.

## Challenges

We aim for a holistic solution on MainNet in 2027.
It needs changes to the Canton protocol and the Daml engine, and a migration of the apps that are live.
Intermediate solutions might therefore be needed, and several are being built or proposed.

- **The path.** We have not worked out which intermediate solutions to build, and how apps, users, wallets and validator operators move from today to the holistic solution without doing work twice.
- **Coherence.** The solutions to the concerns must fit together into one consistent solution. Several tools for the same job are prone to confuse app providers, users and operators about which one to use, and each of them has to be supported and migrated.

Working on both together is a main reason for sharing these previews early. Input from the teams working on the proposals below is especially welcome.

## Related work

Brief, non-authoritative summaries as of 2026-12-14, limited to what each proposal says about the concerns above; the proposals themselves are the reference. Corrections and additions are welcome.

Overlaps and gaps, by concern:

- **A.1, A.2:** four kinds of well-known location are proposed: Git repositories ([cips#168](https://github.com/canton-foundation/cips/pull/168), and [dev-fund#105](https://github.com/canton-foundation/canton-dev-fund/pull/105) for builds), an OCI registry ([dev-fund#533](https://github.com/canton-foundation/canton-dev-fund/pull/533)), credential claims with a .dar URL template ([cips#305](https://github.com/canton-foundation/cips/pull/305)), and a public URL ([cips#277](https://github.com/canton-foundation/cips/pull/277)).
- **A.3:** all proposals keep the vetting decision with the node operator.
- **A.4:** five tools plan or apply vetting changes per participant: [dev-fund#606](https://github.com/canton-foundation/canton-dev-fund/pull/606), [dev-fund#322](https://github.com/canton-foundation/canton-dev-fund/pull/322), [dev-fund#91](https://github.com/canton-foundation/canton-dev-fund/pull/91), [dev-fund#746](https://github.com/canton-foundation/canton-dev-fund/pull/746) and [dev-fund#1061](https://github.com/canton-foundation/canton-dev-fund/pull/1061).
- **A.5, A.6:** no proposal addresses A.5; [dev-fund#1061](https://github.com/canton-foundation/canton-dev-fund/pull/1061) helps with A.6 by reporting counterparties' vetting and pinning package ids.

### Funded

| Proposal | Summary | Concerns |
|---|---|---|
| [Obsidian: Package Distribution](https://github.com/canton-foundation/canton-dev-fund/blob/main/proposals/2026-07-Obsidian-Package-Distribution.md), [dev-fund#533](https://github.com/canton-foundation/canton-dev-fund/pull/533) | Package registry: keys repository for publishers and auditors, OCI registry, and a `dpm` plugin that resolves and hash-pins .dar files and checks audit attestations. Also source-to-.dar verification and a discovery site. | A.1, B.1, B.2 |
| [PixelPlex and DA: App Metadata and Deployment Standardization](https://github.com/canton-foundation/canton-dev-fund/blob/main/proposals/2026-07-Pixelplex-DA-Canton_Application_Metadata_And_Deployment_Standardization.md), [dev-fund#606](https://github.com/canton-foundation/canton-dev-fund/pull/606) | Finalizes [cips#168](https://github.com/canton-foundation/cips/pull/168). Builds an operator CLI that decompiles Daml-LF to readable Daml, checks dependencies against a participant, and plans and applies upload and vetting per participant after approval. | A.1, A.4 |
| [LYNC: Daml Deployment Toolkit](https://github.com/canton-foundation/canton-dev-fund/blob/main/proposals/2026-05-LYNC-daml_deployment_toolkit.md), [dev-fund#322](https://github.com/canton-foundation/canton-dev-fund/pull/322) | `dpm canton-deploy`: builds and uploads .dar files, optionally vets them, allocates parties and runs scripts, from one configuration per network. | A.4 |
| [Moonsong Labs: Git-Based DAR Dependencies](https://github.com/canton-foundation/canton-dev-fund/blob/main/proposals/2026-03-Moonsong-Labs-canton-git-based-dependencies.md), [dev-fund#105](https://github.com/canton-foundation/canton-dev-fund/pull/105) | `dpm` fetches prebuilt .dar files referenced from Git repositories, pinned to commit SHAs, for use as build dependencies. Delivers them to builds, not to nodes. | B.1 |

### Proposed

Draft CIPs and open funding proposals.

| Proposal | Summary | Concerns |
|---|---|---|
| [cips#168](https://github.com/canton-foundation/cips/pull/168) Standard Package Validation and Distribution | App providers publish signed package metadata and per-network target vetting states in Git, optionally OCI; auditors publish signed attestations. Validator node providers verify them and compute their vet and unvet requests. | A.1, A.2, A.3, A.4 |
| [cips#305](https://github.com/canton-foundation/cips/pull/305) Token Package Discovery | Instrument admins publish the package ids of their token and a .dar URL template as credential claims. Clients download the .dar files and recompute the package ids; vetting stays with the node operator. | A.1, A.2 |
| [dev-fund#1116](https://github.com/canton-foundation/canton-dev-fund/pull/1116) Token Package Discovery | Takes [cips#305](https://github.com/canton-foundation/cips/pull/305) through review and builds a publisher tool, a client library and a conformance checker for it. | A.1, A.2 |
| [cips#277](https://github.com/canton-foundation/cips/pull/277) Token Data Disclosure Standard | Mostly about public token data. Its package part: admins list a token's packages with their status at a public URL and serve one .dar per package. | A.1, A.2 |
| [dev-fund#746](https://github.com/canton-foundation/canton-dev-fund/pull/746) DAR Relay | Service run by each validator provider: developers submit .dar files, operators approve, and it uploads and vets them on the provider's nodes hosting a party. Forwards requests to co-hosting providers, who approve separately. | A.2, A.3, A.4 |
| [dev-fund#91](https://github.com/canton-foundation/canton-dev-fund/pull/91) Party-Aware Daml Upgrade and Vetting Planner | Read-only CLI that snapshots a participant's packages, vetting state and active contracts, analyses new .dar files, and emits an ordered plan to upload, vet, unvet and roll back. | A.4 |
| [dev-fund#1061](https://github.com/canton-foundation/canton-dev-fund/pull/1061) `dpm canton-upgrade` | `dpm` commands for a version upgrade: validate a .dar, report which counterparties vet the new version, pin package ids, migrate contracts, and unvet the old version once no contracts use it. | A.4, A.6 |
| [dev-fund#401](https://github.com/canton-foundation/canton-dev-fund/pull/401) Daml Package Registry | Registry of Daml source packages for `dpm`: publish, resolve, fetch and build, with checksummed lock files. | B.1, B.2 |

## Commenting

Comment on the lines of this pull request, in any of the three files.
The two previews are mirrors of working copies and are refreshed in separate commits; comments on changed lines then show as outdated.
To refer to the text from elsewhere, link to a commit of this pull request.

## Terminology

How to read the terms shared by this page and the two previews. Terms that only one preview uses are defined there.

**Nodes**

- **Validator node, participant:** the same thing; the previews use both names. A participant *hosts* parties.
  In Mixed-version support, *validator* also names a participant in its role of re-running a transaction to confirm it.
- **Node operator, validator operator:** whoever runs a validator node. [cips#168](https://github.com/canton-foundation/cips/pull/168) calls this role the validator node provider.
- **Confirming nodes of a party:** the participants that host the party and confirm transactions on its behalf.

**Packages**

- **.dar file, DAR:** an archive of Daml packages. It is the unit that is distributed; vetting and transactions refer to packages.
- **Package id, package name, version:** a package id is the hash of a package. Packages with the same package name are versions of each other.
  In Mixed-version support, *version* always means one such package id.
- **Upgrade:** of a package, a newer version under the same package name that is compatible under smart contract upgrades (SCU).
  Of an app, a change to the set of packages used for the app's contracts.
- **Roll-out:** the period in which only some parties vet the new version. *Mixed-version* refers to transactions in that period.

**Vetting**

- **Vet, unvet:** to declare, in the topology state, that a package is accepted, or no longer accepted, for validating transactions.
  Canton-native apps also says *whitelist* for this.
- **Vetting state:** the set of vetted packages. Today a participant has one per synchronizer, and a party's vetting state is what all its hosting participants vet.
  With Canton-native apps, a party has one per app that it installed.
  Mixed-version support only depends on the vetting state of parties, so it reads the same under both.
- **Target vetting state, target state:** the set of packages that an app provider wants the parties using its app to vet.
- **Package selection:** the submitting participant's choice of versions for a transaction, given the vetting states of the parties involved. TAPS (topology-aware package selection) is today's algorithm.

**Transactions**

- **Node:** an action in a transaction: a create, exercise or fetch, with its package.
- **Informees, witnesses of a node:** as in the ledger model. The informees are the parties entitled to see the node itself. The witnesses also include the informees of its ancestors, as they see the node as part of a larger action.

**Apps**

- **App:** informally, the Daml packages and services that an organization offers. Canton-native apps makes it precise: the contracts annotated with the same app provider.
- **App provider:** the party that identifies an app; also the organization behind it.
- **User:** a party that uses an app; also the person or organization that controls the party.
- **App install, app manifest:** the topology state proposed by Canton-native apps. The manifest is what an app provider publishes about its app; an install is a party's decision to use an app.
- **Auto-upgrade:** a party accepts changes to an app's target vetting state without deciding on each.
- **Cross-app call:** an action on a contract of one app as a consequence of an action on a contract of another.
