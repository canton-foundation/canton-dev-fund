## Development Fund Proposal: DecMan dApp (Decentralization Manager Phase 3)

| Field | Details |
|---|---|
| **Authors** | Gabija Tuinaite, BitSafe ([@gabitu7](https://github.com/gabitu7)); Remo Glauser, Digital Asset ([@remoglauser-da](https://github.com/remoglauser-da)); Sergey Kisel, Digital Asset ([@skisel-da](https://github.com/skisel-da)) |
| **Primary Contact** | Gabija Tuinaite, BitSafe ([@gabitu7](https://github.com/gabitu7)) |
| **Organization** | BitSafe and Digital Asset (joint proposal) |
| **RFP** | RFP-2: Application Decentralization (Protocol, Infrastructure, Scalability & Resilience) |
| **Champion** | Tobias von Vignau, Digital Asset ([@VinyoDA](https://github.com/VinyoDA)) |
| **SIG** | Decentralized Attestor Pools / DAOs and MultiSig |
| **Total Funding Request** | 16,550,000 CC |
| **Project Duration** | 14 months |
| **Status** | Submitted |
| **PR** | [#1364](https://github.com/canton-foundation/canton-dev-fund/pull/1364) |
| **Created** | 2026-12-11 |
| **Approved** | |
| **Label** | attestor-pools-daos-multisig |
| **Builds on** | Decentralization Manager ([PR #298](https://github.com/canton-foundation/canton-dev-fund/pull/298)) and Decentralization Manager Phase 2 ([PR #530](https://github.com/canton-foundation/canton-dev-fund/pull/530)) |
| **Related** | Party Mobility Phase 1: Online Party Replication ([PR #810](https://github.com/canton-foundation/canton-dev-fund/pull/810)) |

---

## Abstract

Grants 1 and 2 funded the Decentralization Manager (DecMan), which creates and operates decentralized parties on Canton: parties jointly controlled by several **owners**, the people or organizations whose keys must meet a threshold to act for the party. DecMan orchestrates topology transactions across validators that the owners operate themselves. This proposal brings the same capability to owners whose parties are hosted by a CIP-103 compliant wallet, with every step approved in their own wallet.

It does so with the **DecMan dApp**, which lets the owners of a decentralized party create and use it from their existing CIP-103 wallets. Owners need nothing beyond their wallet: no backend to operate, and no admin rights on the validator that hosts them. The DecMan dApp runs in the browser and reaches the ledger only through the owner's wallet. It collects owner signatures asynchronously through a Daml coordination contract on the ledger, and every signature is made in the owner's own wallet. To other dApps, the DecMan dApp is the decentralized party's wallet. A third-party dApp connects to it over WalletConnect, picks the decentralized party as its account and submits transactions as usual. The DecMan dApp holds each transaction until the owners have signed it up to the signing threshold, has it executed, and reports the outcome to the dApp. The owners' own wallets only sign, and none of them needs to support decentralized accounts.

Until now, decentralized parties have been practical mainly for teams with Canton expertise, who run DecMan nodes or work directly against the console and the Ledger API. The DecMan dApp opens them to any group of owners that can use a wallet, and lets the dApps those owners already rely on work with the party as an account. This puts stronger security and operational resilience within reach of any organization that operates on Canton: no single key or validator is a point of failure, whether the party holds assets, signs transactions or runs a shared service.

The grant funds:

1. **Wallet capabilities:** owners' wallets sign the setup of a decentralized party and its transactions. Each wallet shows the owner what they are signing and submits nothing itself. We use the Wallet Gateway as our reference wallet. It and the dApp SDK, including its WalletConnect support, are extended, as a proof of concept for a later CIP-103 amendment, so that third-party dApps can use a decentralized party as an account over WalletConnect.
2. **The DecMan dApp and its Daml coordination package:** creating decentralized parties with namespace, signing and confirmation thresholds and optional covalidators, and using them from any dApp over WalletConnect. DecMan is extended so that a node operator can approve hosting requests for these parties automatically, under their own policy, or review them manually.
3. **DecMan migration off Noise:** moving DecMan's peer-to-peer coordination off the Noise protocol and onto the ledger, using the same on-ledger signature collection as the DecMan dApp. Package (DAR) distribution between nodes is not part of the migration.
4. **Ledger API for managing decentralized parties:** owners without participant-admin rights can read a decentralized party's current setup and change it with their own signatures, and the participant generates the setup of new decentralized parties.
5. **Managing existing parties:** discovering owners from their party id, changing owners, keys and thresholds, adding and removing hosts, and covalidation of parties that have one owner.
6. **Governance modules:** policies for a decentralized party's Token Standard assets. The first is a treasury contract: a named delegate sends approved tokens to approved recipients, up to a set amount per period, without collecting the full signing quorum. The protocol already enforces generic multisig, so the modules add rules for specific assets.

All work is released under Apache 2.0.

---

## Specification

### 1. Objective

Enable a group of owners to create, use and manage a decentralized party from their existing CIP-103 wallets, without operating a backend or holding admin rights on their hosting validator, and to use that party from any third-party dApp that supports WalletConnect. The following functionalities are provided:

- **User Interface:** oversee the governance and topology configuration in a user-friendly dApp UI.
- **Connect and Play:** connect your CIP-103 compliant wallet to configure and manage your decentralized parties.
- **Wallet Agnostic:** works with any CIP-103 wallet that supports the signing extensions of Milestone 1, whether keys are held in the wallet or in an external key management system that supports raw signing. Owners' wallets do not need to support decentralized accounts.
- **Multi-Sig Workflow:** user-friendly process for gathering signatures on ledger and topology transactions while monitoring approval progress.
- **dApp Interoperability:** connect any dApp that supports WalletConnect to the DecMan dApp and use the decentralized party as its account, with no change to the dApp.
- **Covalidation:** add covalidators by participant ID. Nodes that run DecMan approve the hosting request automatically, under their operator's policy.
- **Governance module:** set policies for the party's Token Standard assets, such as spend limits and approved recipients, on top of the protocol's multisig.
- **Wallet-side signing:** every owner signs in their own wallet, and the wallet computes the hash itself.

#### Out of scope

This grant does not fund:

- Clear signing, which decides how a wallet displays topology changes and transactions. A separate CIP draft covers it ([canton-foundation/cips#299](https://github.com/canton-foundation/cips/pull/299)).
- Merkle tree signatures, where one signature covers several topology or ledger transactions. Each owner signs each transaction separately.
- Wallet transports other than WalletConnect.
- Automated distribution of the coordination (ceremony) contract package. Owners' participants vet the DAR themselves, as listed in dependency D2, and the grant publishes it with vetting guidance.
- Party replication itself. Party Mobility Phase 1 delivers it ([PR #810](https://github.com/canton-foundation/canton-dev-fund/pull/810)).
- A CIP-103 amendment that standardises the wallet extensions. Milestone 1 delivers a proof of concept for it.

### 2. Implementation Mechanics

#### 2.1 Definitions

- **Owner:** a key pair in the decentralized namespace responsible for authorizing topology transactions according to a defined owner quorum threshold.
- **Signer:** a key pair with ledger transaction signing authority for the decentralized party, governed by a signer quorum threshold.
- **Host:** a participant node hosting the decentralized party with transaction confirmation rights.
- **Covalidator:** a participant that hosts the party in addition to the participants hosting the owners' own parties. Owners add it by participant ID, and its operator consents to hosting. Nodes that run DecMan can consent automatically.
- **Governance module:** a Daml contract, signed by the decentralized party once its owners approve it, that lets a named delegate act for the party within set limits, such as sending an approved token to approved recipients up to an amount per period. The delegate has no other authority over the party.

#### 2.2 Architecture

This grant builds five components:

- **Wallet extensions.** Owners' wallets gain two capabilities, added to CIP-103 as message types of its existing message-signing method:
  1. **W1, sign topology transactions**
  2. **W2, sign a prepared transaction as an owner**

  The reference wallet and the dApp SDK's WalletConnect support are adjusted for accounts controlled by several keys, whose transactions complete only after other owners sign.
- **Ledger API for decentralized parties.** Clients without participant-admin rights can read a decentralized party's hosts, namespace and owners, including the parties a given owner co-owns. They can also submit changes that do not add hosts, authorized by the owners' signatures. The participant generates the topology transactions for new decentralized parties.
- **Coordination contract.** A Daml contract that collects signatures from a known set of signers, usually the party's owners, over a single payload, on the ledger. The same contract covers all payload kinds: party creation (serialized topology transactions, signed by all owners), ledger transactions (a prepared transaction, signed up to the party's signing threshold) and topology changes to existing parties. The proposal stores the payload itself, so each owner's wallet can decode and display it before signing. Signers can sign or reject, each proposal has a deadline, and its status is derived from Canton. The contract only collects signatures and grants no authority over the party: Canton verifies every signature and threshold on submission. A bug in the contract can delay or block signature collection, but cannot make Canton accept a transaction or topology change that the required owners have not signed.
- **DecMan dApp.** A browser-only application that reaches the ledger only through the owner's wallet, and acts as the decentralized party's wallet towards other dApps over WalletConnect. It keeps no state off the ledger. It builds topology bundles, creates and signs proposals, verifies every signature locally against the signer's key and preimage, and submits completed payloads: external party allocation on each owner's participant for creation, interactive submission for ledger transactions.
- **DecMan hosting approval.** Owners add a covalidator by its participant ID, and the dApp includes it in the party's hosting proposal. The proposal reaches the covalidator through the synchronizer, so the dApp needs no backend and no login. DecMan on the covalidator's node reads pending proposals that name its node. It approves them automatically under its operator's policy, or shows them for manual approval. Operators without DecMan approve manually.

#### 2.3 Flows

**Create a party.** One owner, the initiator, enters the other owners' details, any covalidators by participant ID, and the party's thresholds: how many owners must approve changes to the party's topology (namespace threshold), how many must sign its transactions (signing threshold), and how many of its hosting participants must confirm them (confirmation threshold). The dApp builds the topology transactions that define the party. The initiator signs them in their wallet (W1) and creates the proposal. Each other owner signs and adds their signature. Once all owners have signed, each owner's DecMan dApp submits the bundle to that owner's participant through external party allocation. That submission is the participant's consent to host. Covalidators authorize the pending topology proposal on the synchronizer.

**Transact as the party.** A dApp connects to the DecMan dApp over WalletConnect and picks the decentralized party as its account. When the dApp submits a transaction, the DecMan dApp prepares it as the party through the connected owner's wallet and opens a signing proposal. Owners each review and sign it in their own wallets (W2). The owner whose signature meets the signing threshold executes it through their wallet's Ledger API passthrough, and the DecMan dApp reports the outcome to the dApp. Owners must collect enough signatures before the prepared transaction expires. It expires at the earliest of the synchronizer's preparation time tolerance, the transaction's maximum record time, or its ledger time bounds. The DecMan dApp shows owners this deadline. An expired transaction has to be submitted again.

**Change an existing party.** A topology change proposal, signed by the namespace threshold of current owners plus every newly introduced key, covers owner changes, namespace, signing and confirmation threshold changes, signing key rotation, replacing a compromised owner, and adding or removing a host. Adding a host to a party that already holds contracts also replicates the party's contracts to the new host (see Party replication in §3). Until online party replication is available, the new host's operator runs the replication while the party is frozen. With online party replication, authorizing the change starts replication automatically and the party keeps transacting. In both cases the dApp shows the party's hosting state from the topology (pending, replicating, frozen, active) and lets owners remove a host whose replication does not complete.

**Use a governance module.** The owners approve a governance module for the party with a normal proposal, signed up to the signing threshold. The module is a Daml policy over the party's Token Standard assets. For example, the party moves funds into a treasury contract. The contract lets a named delegate send an approved token to approved recipients, up to a set amount per period. The delegate can only spend through this contract, so the limit is enforced on the ledger. Transfers within the limit execute without collecting the full quorum. Transfers above the limit go through the normal signing flow. The owners can change or revoke the module with another proposal.

#### 2.4 Key design properties

- **Wallet-side signing:** every owner signs in their own wallet, and the wallet computes the hash it signs itself.
- **No backend with authority, no key custody:** keys stay in owners' wallets, all coordination state is on the ledger, and the DecMan dApp reaches the ledger only through the owner's wallet. dApps connect over WalletConnect, so no server of ours is involved.
- **Wallet-agnostic:** the dApp works with any CIP-103 wallet that supports the signing extensions of Milestone 1.
- **dApp-agnostic:** any dApp that supports WalletConnect uses a decentralized party like any other account, with no change.
- **Participants consent individually:** every hosting participant authorizes hosting itself.
- **Extensible:** the same coordination model covers creation, transacting and topology changes, including adding hosts to parties that already hold contracts, and new payload kinds can be added without changing the dApp's architecture.

### 3. Architectural Alignment

- **Native Canton primitives.** The project builds on decentralized namespaces, multi-hosted parties with confirmation thresholds, external-party signing (prepare / sign / execute) and party replication. It does not introduce new protocol mechanisms.
- **CIP-103 (dApp/wallet API):** the DecMan dApp uses CIP-103 in both directions: as a dApp towards the owners' wallets, through message signing extended with W1 and W2, and as a wallet towards other dApps over WalletConnect. Milestone 1 builds both extensions as a proof of concept for a later amendment of the standard.
- **WalletConnect:** dApps connect to the DecMan dApp through the dApp SDK's WalletConnect support, which is end-to-end encrypted and needs no server of ours. Milestone 1 adjusts it for accounts whose transactions complete only after other owners sign.
- **Canton external parties and interactive submission:** the dApp uses external party allocation with multi-hash signatures, and interactive submission with several party signing keys, as they exist today.
- **Non-Admin Ledger API completeness:** the Ledger API component implements the parts of the Non-Admin Ledger API completeness work that decentralized parties need: topology reads, non-admin topology changes and topology generation. Creating and using decentralized parties needs none of them.
- **Party replication:** adding hosts to a party that already has contracts relies on party replication from "[Party Mobility Phase 1: Online Party Replication](https://github.com/canton-foundation/canton-dev-fund/pull/810)", which is outside of this proposal. It uses per-party replication with the party frozen from its Milestone 2, replication triggered by authorizing the onboarding topology change from its Milestone 3, and online replication on DevNet from its Milestone 6. The DecMan dApp collects the owners' authorization and shows the hosting state from the topology. This relies on the onboarding change being accepted through the Ledger API with the owners' external signatures at the namespace threshold, without participant-admin rights. Party Mobility Phase 1 bases its generally available API (its Milestone 7) on general topology management through the Ledger API; this proposal's Ledger API component provides that for decentralized parties.
- **Relationship to the Decentralization Manager:** the DecMan dApp is the third phase of BitSafe's Decentralization Manager (DecMan). DecMan remains the node-based tool for operators who run validators. Node operators that run DecMan can approve hosting of DecMan dApp parties automatically. The DecMan dApp serves owners who hold only a wallet. Both produce standard Canton decentralized parties.
- **Migration off Noise:** DecMan nodes coordinate today over the Noise peer-to-peer protocol. Milestone 3 moves this coordination onto the ledger, using the same on-ledger signature collection as the DecMan dApp.

### 4. Dependencies

None of the following is funded by this grant.

| Dependency | Needed for | Notes |
| --- | --- | --- |
| D1: Wallets implementing the Milestone 1 extensions | Owners using wallets other than the reference wallet | Milestones are demonstrated with the reference wallet. Other wallets adopt the extensions on their own schedule, once they are standardised |
| D2: Coordination package vetted on owners' participants | All DecMan dApp flows (Milestones 2 and 5–7) | Operator action. The package is published and documented for vetting |
| D3: Covalidators approve hosting | Covalidated parties | Nodes that run DecMan approve automatically under their operator's policy (Milestone 2). Other operators approve manually, outside the dApp |
| D4: Party replication (Party Mobility Phase 1) | Milestone 6 | Per-party replication with the party frozen from its Milestone 2; replication triggered by the onboarding topology change from its Milestone 3 (early access); online replication on DevNet from its Milestone 6. Requires protocol version 37 and sequencer channels enabled on the synchronizer |
| D5: WalletConnect relay | dApp connections | Operated by WalletConnect; messages are end-to-end encrypted |

### 5. Backward Compatibility

The dApp and its Daml package are application-layer additions and do not change Canton protocol behavior, existing Ledger APIs, the wallet standard or existing contracts. Parties created by the DecMan dApp are standard Canton decentralized parties and interoperate with DecMan and other tooling.

*No backward compatibility impact on existing systems.*

---

## Milestones and Deliverables

### Milestone 1: Wallet Capabilities

| Field | Details |
| --- | --- |
| **Estimated Delivery** | 4 weeks, starts at grant start |
| **Focus** | Owners sign for a decentralized party from their own wallet, and third-party dApps can use a decentralized party over WalletConnect |

This milestone is a proof of concept for later work on typed data signing. The wider wallet ecosystem needs a standard before it can adopt this approach. A future grant proposal will turn this proof of concept into that standard, and drive its adoption with other wallet providers. This milestone is a prerequisite for that proposal.

**Deliverables:**

- **Signing the setup of a decentralized party.**
- **Signing a transaction for a decentralized party without submitting it**, so that several owners can sign the same transaction.
- **A proof of concept of the CIP-103 and dApp SDK changes for accounts controlled by several keys**, whose transactions complete only after other owners have signed. It is the basis for a later CIP-103 extension of the existing message-signing method.

**Acceptance Criteria.** Demonstrated on DevNet:

- The reference wallet signs the setup of a new decentralized party and a transaction for it, and Canton accepts both signatures.
- The extension is documented as a basis for a CIP-103 amendment, and the reference wallet and the dApp SDK are released with it.

**Contributors:**

- Digital Asset: wallet capabilities in the reference wallet and the dApp SDK, CIP-103 proposals

### Milestone 2: DecMan dApp MVP

| Field | Details |
| --- | --- |
| **Estimated Delivery** | 5 weeks after Milestone 1 |
| **Focus** | Create decentralized parties and transact as them from any dApp, with no backend |

**Deliverables:**

- Daml coordination package for collecting owner signatures on party creation and on ledger transactions
- DecMan dApp: create a party with N ≥ 2 owners, namespace, signing and confirmation thresholds, and optional covalidators; asynchronous signature collection; automatic submission on each owner's participant; acting as the decentralized party's wallet towards other dApps over WalletConnect: the owner approves each connection and reviews each transaction, the owners sign, and the dApp is told the outcome; viewing the party's owners and hosts.
- DecMan hosting approval: DecMan reads pending hosting proposals that name its node, for parties with any number of signing keys and thresholds. It approves them automatically under its operator's policy, or shows them for manual approval.
- Security review: an external Daml audit of the coordination package and a pentest of the DecMan dApp
- A hosted reference deployment of the DecMan dApp, with instructions for self-hosting
- Open-source release under Apache 2.0 with developer and operator documentation, including package vetting guidance

**Acceptance Criteria.** Demonstrated on DevNet, with the Milestone 1 reference wallet:

- Owners on at least two participants, plus one covalidator, create a decentralized party using only their wallets
- A covalidator that runs DecMan, for example BitSafe's node, approves hosting automatically under its operator's policy
- A third-party dApp, for example the DA Registry frontend, connects over WalletConnect and performs a Token Standard transfer as that party, with the signing threshold met through the DecMan dApp
- Every owner signature is made in the owner's own wallet, which computes the hash it signs itself

**Contributors:**

- BitSafe: DecMan dApp (UI, topology bundle building, local signature verification, submission), WalletConnect integration and wallet screens (holdings, connected dApps, incoming requests, history), DecMan hosting approval, dApp pentest, reference deployment
- Digital Asset: Daml coordination package and its external security audit

### Milestone 3: Migration off Noise

| Field | Details |
| --- | --- |
| **Estimated Delivery** | 4 months, starts in parallel with Milestone 2 |
| **Focus** | Move all coordination between DecMan nodes off the Noise protocol and onto the ledger, excluding package (DAR) distribution |

**Deliverables:**

- DecMan id: each DecMan node has a Canton party of its own. Operators share their DecMan ids and add each other as peers by that id. No address, port or public key is exchanged.
- Signature collection through the Milestone 2 coordination package: the initiating node creates the proposal and names the other nodes' DecMan ids as signers. Each node signs or rejects when its operator decides.
- DecMan workflows on the ledger: create a party, add a member, remove a member, change a threshold, and deploy contracts as the party.
- Coordination package setup: DecMan installs and vets the coordination package on its own participant.
- Staged releases: each release works with the release before it, so operators upgrade one at a time.
- Final release without Noise: the Noise listener, the node keys and the peer addresses are removed.
- Open-source release under Apache 2.0, with operator documentation and an upgrade guide.

**Acceptance Criteria.** Demonstrated on DevNet:

- The nodes have no network path to each other. They create a decentralized party, add a member, remove a member, change a threshold and deploy a contract as the party.
- An operator adds a peer with only its DecMan id.
- One node is offline while the others sign. When it returns, it signs, and the workflow completes.
- A node on the previous release and a node on the new release complete a workflow together.
- A node with no proposal in progress writes nothing to the ledger.
- A node on the final release has one listening port, its HTTP API. The released source contains no Noise code and no Noise dependency.

**Contributors:**

- BitSafe: all DecMan changes

### Milestone 4: Ledger API for Decentralized Parties

| Field | Details |
| --- | --- |
| **Estimated Delivery** | 4 months, starts in parallel with Milestone 2 |
| **Focus** | Owners without participant-admin rights read and change a decentralized party with their own signatures |

**Deliverables:**

- Reading a decentralized party's setup (hosts, owners, thresholds and signing keys), and the parties a given owner co-owns, without participant-admin rights
- Submitting changes to an existing decentralized party that do not add hosts, authorized by the owners' signatures, without participant-admin rights
- Topology generation for modifications of decentralized parties, so the participant builds their setup for the protocol version it runs
- Released in Canton, with Ledger API documentation

**Acceptance Criteria.** Demonstrated with a released Canton version:

- A client without participant-admin rights reads a decentralized party's setup and lists the parties an owner co-owns
- The participant generates the setup of a modified decentralized party, ready to be signed with the owners' signatures
- The same client changes the party's signing threshold with the owners' signatures, and a change without enough signatures is rejected

**Contributors:**

- Digital Asset: Ledger API changes in Canton

### Milestone 5: Managing Existing Parties

| Field | Details |
| --- | --- |
| **Estimated Delivery** | 4 weeks; starts when Milestone 4 is on DevNet |
| **Focus** | Discovery from party id and topology changes that do not move data |

**Deliverables:**

- Creating a party from the owners' party ids alone, with the rest of their details read from the ledger
- Topology changes to existing parties: add, remove or replace owners; change namespace, signing and confirmation thresholds; rotate party signing keys; remove a hosting participant, or add one to a party that holds no active contract set (ACS) yet
- New parties with one owner and one or more covalidators, through the DecMan dApp
- Coordination package support for topology change proposals

**Acceptance Criteria.** Demonstrated on DevNet:

- A decentralized party is created by entering only the owners' party ids
- A compromised owner is replaced, a signing key is rotated, and a host is removed on a live party, and the party keeps transacting afterwards

**Contributors:**

- Digital Asset: coordination package support for topology change proposals
- BitSafe: DecMan dApp UI

### Milestone 6: Adding Hosts to Existing Parties

| Field | Details |
| --- | --- |
| **Estimated Delivery** | 3 weeks; starts after Milestone 5, once per-party replication from Party Mobility Phase 1 is on DevNet |
| **Focus** | Add a host, such as a covalidator, to a decentralized party that already holds contracts, with the owners' authorization collected in the DecMan dApp |

**Deliverables:**

- Adding a host to a party that already holds an active contract set (ACS): owners sign the change in the DecMan dApp, which shows the party's hosting state (pending, replicating, frozen, active) from the topology and lets owners remove a host whose replication does not complete
- Requests for a host that is already onboarding another party are shown as waiting
- DecMan hosting approval for existing parties, under its operator's policy
- Ledger API support for submitting the onboarding change with the owners' signatures, without participant-admin rights, aligned with Party Mobility Phase 1
- Once online party replication is on DevNet, the DecMan dApp uses it, so the party keeps transacting while the new host is added

**Acceptance Criteria.** Demonstrated on DevNet:

- A covalidator is added to a live party that holds contracts, with the owners signing only in their wallets. The DecMan dApp shows the hosting state until the host is active, and the party then transacts with the new host confirming
- If online party replication is on DevNet by then, the party keeps transacting while the host is added

**Dependencies:**

- D4: Party replication (Party Mobility Phase 1)

**Contributors:**

- BitSafe: DecMan dApp screens for adding hosts, DecMan hosting approval for existing parties
- Digital Asset: Ledger API support for owner-signed onboarding

### Milestone 7: Governance Modules

| Field | Details |
| --- | --- |
| **Estimated Delivery** | 6 weeks, including 1 week for security audit, in parallel with Milestones 4–6 |
| **Focus** | Policies for a decentralized party's Token Standard assets, on top of the protocol's multisig |

**Deliverables:**

- Governance modules for Token Standard assets: a treasury management template library, with a spend-limit module or similar as the reference example
- DecMan dApp screens to propose, approve and revoke a module
- Security audit: an external audit of the governance module contracts by an independent auditor, with findings fixed before release

**Acceptance Criteria.** Demonstrated on DevNet:

- A delegate sends an approved token held by the party to an approved recipient, within the limit, without the owners signing. A transfer over the limit, or to another recipient, is rejected
- The audit report is published, with no open critical or high severity findings

**Contributors:**

- BitSafe: governance module contracts and DecMan dApp screens

### Milestone 8: Ongoing Maintenance

| Field | Details |
| --- | --- |
| **Estimated Delivery** | Begins after delivery of Milestone 2; covers 12 months |
| **Focus** | Keep the dApp, DecMan changes and Daml packages healthy across Canton releases |

**Maintenance covers:**

- Security patches: critical within 7 days of disclosure, high severity within 30 days
- Compatibility with new Canton protocol versions, the Daml SDK and the dApp SDK, including upgrades of the coordination package
- External PR and issue triage, with a target first response within 5 business days
- CI/CD upkeep and release tagging
- Running the hosted reference deployment of the DecMan dApp

**Acceptance Criteria.** Repositories remain healthy across the 12-month window (green CI, no outstanding critical vulnerabilities, compatibility with current MainNet releases), reported quarterly.

**Contributors:**

- BitSafe: DecMan dApp and its WalletConnect integration, DecMan hosting approval, DecMan coordination on Canton primitives, governance modules, the hosted reference deployment
- Digital Asset: Daml coordination package, wallet capabilities, Ledger API

### Milestone 9: Ecosystem Adoption

| Field | Details |
| --- | --- |
| **Estimated Delivery** | Within 6 months after Milestones 2–7 are delivered |
| **Focus** | Adoption of the DecMan dApp on Canton MainNet |

**Deliverables:**

- Integration support and office hours for adopting teams, and for dApps that enable WalletConnect
- End-user and integration documentation

**Acceptance Criteria.** On Canton MainNet:

- At least 2 additional wallets adopt the wallet capabilities and vet the coordination packages on their validators to support decentralized party management through the DecMan dApp
- At least 3 app or asset projects or treasuries (excluding the grant proposers) create decentralized parties through the DecMan dApp and actively transact
- At least 3 distinct third-party dApps are used by decentralized parties through the DecMan dApp

**Contributors:**

- BitSafe & Digital Asset: integration support for adopting teams, end-user documentation, outreach to wallet providers, node operators, dApps and partners
- Digital Asset: support for wallet providers implementing the Milestone 1 wallet capabilities

---

## Acceptance Criteria

The Tech & Ops Committee will evaluate completion based on:

- Deliverables completed as specified for each milestone
- Functionality demonstrated on DevNet (Milestones 1–3 and 5–7), in a released Canton version (Milestone 4), and adoption on MainNet (Milestone 9)
- Documentation and knowledge transfer: developer, operator and user documentation
- Open-source release under Apache 2.0 for all funded deliverables

---

## Timeline and Sequence

Months count from grant start.

| Milestone | Lead | Months | Duration | Starts |
| --- | --- | --- | --- | --- |
| M1 Wallet capabilities | Digital Asset | 1 | 4 weeks | At grant start |
| M2 DecMan dApp MVP | Both | 2–3 | 5 weeks | After M1 |
| M3 Migration off Noise | BitSafe | 2–5 | 4 months | In parallel with M2 |
| M4 Ledger API for decentralized parties | Digital Asset | 2–5 | 4 months | In parallel with M2 |
| M5 Managing existing parties | BitSafe | 6 | 4 weeks | When M4 is on DevNet |
| M6 Adding hosts to existing parties | BitSafe | 7 at the earliest | 3 weeks | After M5, once per-party replication from Party Mobility Phase 1 is on DevNet (external) |
| M7 Governance modules | BitSafe | 3–4 | 6 weeks | In parallel with M4–M6; includes a 1-week audit |
| M8 Ongoing maintenance | Both | 3–14 | 12 months | After M2 |
| M9 Ecosystem adoption | Both | 7–13 | Up to 6 months | Within 6 months after M2–M7 are delivered |

---

## Funding

**Total Funding Request:** 16,550,000 CC

### Payment Breakdown by Milestone

| Milestone | Amount (CC) | Digital Asset (CC) | BitSafe (CC) | Payment Trigger |
| --- | --- | --- | --- | --- |
| M1 - Wallet Capabilities | 1,800,000 | 1,800,000 | n/a | Committee acceptance of Milestone 1 criteria on DevNet + release of the reference wallet and dApp SDK |
| M2 - DecMan dApp MVP | 2,250,000 | 1,000,000 | 1,250,000 | Committee acceptance of Milestone 2 criteria on DevNet + security review + open-source release |
| M3 - Migration off Noise | 2,000,000 | n/a | 2,000,000 | Committee acceptance of Milestone 3 criteria on DevNet + open-source release |
| M4 - Ledger API for Decentralized Parties | 3,450,000 | 3,450,000 | n/a | Committee acceptance of Milestone 4 criteria in a released Canton version |
| M5 - Managing Existing Parties | 1,000,000 | n/a | 1,000,000 | Committee acceptance of Milestone 5 criteria on DevNet + open-source release |
| M6 - Adding Hosts to Existing Parties | 750,000 | n/a | 750,000 | Committee acceptance of Milestone 6 criteria on DevNet + open-source release |
| M7 - Governance Modules | 1,375,000 | n/a | 1,375,000 | Committee acceptance of Milestone 7 criteria on DevNet + open-source release |
| M8 - Ongoing Maintenance (12 months) | 2,425,000 | 800,000 | 1,625,000 | Four equal quarterly payments of 606,250 CC (200,000 CC Digital Asset, 406,250 CC BitSafe), each against a quarterly maintenance report |
| M9 - Ecosystem Adoption | 1,500,000 | 750,000 | 750,000 | Adoption criteria met on MainNet. Each of the three adoption targets pays 500,000 CC (250,000 CC Digital Asset, 250,000 CC BitSafe) when it is met |
| **Total** | **16,550,000** | **7,800,000** | **8,750,000** | |

Delays caused only by the dependencies listed in [Dependencies](#4-dependencies) do not count against the delivery estimates.

### Volatility Stipulation

The project duration is greater than 6 months. The grant is denominated in fixed Canton Coin and will require a re-evaluation at the 9-month mark.

---

## Co-Marketing

Upon release, the implementing entities will collaborate with the Foundation on:

- Announcement coordination for the DecMan dApp release
- A technical blog post on decentralized parties
- Case studies with early adopters

---

## Licensing

All code produced under this proposal (the DecMan dApp, DecMan changes, governance modules and the Daml coordination package) is released under the Apache 2.0 license.

---

## Sustainability

- During the grant, Milestone 8 funds 12 months of maintenance, split between the two organizations as listed there.
- After the grant, BitSafe maintains the DecMan dApp, DecMan and the governance modules in the open-source Decentralization Manager repository. BitSafe already does this for the work that Grants 1 and 2 funded.
- After the grant, Digital Asset maintains the Ledger API changes as part of Canton, the wallet capabilities as part of the reference wallet and the dApp SDK, and the Daml coordination package.
- The DecMan dApp needs no backend, and Milestone 2 ships self-hosting instructions. Any operator can host the dApp.

---

## Team

- **BitSafe** builds and maintains the Decentralization Manager, funded by Grants 1 and 2 ([PR #298](https://github.com/canton-foundation/canton-dev-fund/pull/298), [PR #530](https://github.com/canton-foundation/canton-dev-fund/pull/530)). DecMan is open source under Apache 2.0 at [DLC-link/decentralization-manager](https://github.com/DLC-link/decentralization-manager). It runs CBTC governance on Canton MainNet.
- **Digital Asset** builds Canton and its Ledger API. It also builds the reference wallet and the dApp SDK ([wallet gateway proposal](https://github.com/canton-foundation/canton-dev-fund/blob/main/proposals/2026-03-DA-wallet-gateway-reference-implementation.md), [dApp SDK proposal](https://github.com/canton-foundation/canton-dev-fund/blob/main/proposals/2026-03-DA-Canton-Network-dapp-sdk-and-tooling.md)), and delivers Party Mobility Phase 1 ([PR #810](https://github.com/canton-foundation/canton-dev-fund/pull/810)).

---

## Motivation

**RFP alignment.** RFP 2 (Application Decentralization) asks for "applications, workflows, and tooling that support the decentralized control and execution of applications", including "managing a decentralized party on a decentralized deployment". The roadmap's target state is that "application providers can set up parties with decentralized control (e.g. for DeFi protocols) with ease, allowing each key controller to choose their own key management solution". This proposal delivers exactly that: each owner keeps their own wallet and key management, and no shared deployment is required. It is also relevant to RFP 14 (Wallet and dApp Integration tooling), as account and party management for decentralized parties across CIP-103 wallets.

**Decentralized parties are hard to set up today.** A Canton party can be decentralized at three independent layers: a decentralized namespace that authorizes topology changes, several hosting participants with a confirmation threshold, and several party signing keys with a signing threshold. Configuring all three requires owners to:

- construct the topology transactions by hand, since the Ledger API's topology generation leaves multi-signature and decentralized parties to the client, or use the Canton Console or Admin API, which needs participant-admin access;
- exchange keys, participant identifiers and signatures off-ledger;
- do without wallet support. CIP-103 wallets work only with parties that have a single signing key held by the wallet.

**Node-based tooling excludes wallet users.** DecMan serves institutional owners who operate their own validators, as CBTC governance on MainNet shows. DecMan grant 2 extends hosting to external parties through a tenant API that a wallet provider operates. Neither lets an individual wallet holder co-own a party with others using only their wallet. This proposal adds that path while keeping DecMan as the node-based option.

**Ecosystem demand.** Easy decentralized party setup is a prerequisite for scaling the number of multi-hosted and decentralized applications in the network. It also benefits any group that holds assets or acts jointly (treasuries, DAOs, multisig custody, attestor pools), as well as individual users who want their own party covalidated for resilience. Because the dApp works with any wallet implementing the Milestone 1 capabilities and any dApp that supports WalletConnect, its reach grows with wallet adoption.

**Evidence.** The Foundation's roadmap names this target state under RFP 2, and lists DecMan Grant 1 as a prior example for that RFP. CBTC governance runs on DecMan on MainNet today. The Grant 2 amendment ([PR #782](https://github.com/canton-foundation/canton-dev-fund/pull/782)) records MainNet demand to decentralize an existing party, a DEX executor party, across several validators.

---

## Rationale

**Use the wallets owners already have.** Owners already hold their keys in CIP-103 wallets. Building on these wallet capabilities lets an owner use any wallet that implements them, once they are standardised.

**Follows a proven model.** On Ethereum, Safe (formerly Gnosis Safe) established the pattern of owners approving from their own wallets while a shared app collects signatures, and of the multisig acting as an account in ordinary dApps. The DecMan dApp brings this pattern to Canton. Signatures are collected on the ledger rather than by a coordination service, the threshold is enforced by the protocol, and the party can also be multi-hosted across several participants.

**Coordinate on the ledger.** The ledger already connects all owners. Storing proposals and signatures there needs no additional server, and the DecMan dApp holds no state or authority of its own.

**Rely on the protocol for security.** The dApp cannot sign, lower a threshold or submit on an owner's behalf. Canton verifies every signature and threshold, and each hosting participant consents to hosting. Whether an owner signs what they intend to sign depends on what their wallet shows them, and each wallet computes the hash it signs itself. Clear signing decides how a wallet displays topology changes and transactions. A separate CIP draft covers clear signing ([canton-foundation/cips#299](https://github.com/canton-foundation/cips/pull/299)). This proposal does not fund it, and it belongs to the wallet's audit scope. The dApp and its Daml package still receive a security review as part of Milestone 2.

**Builds on today's Ledger API.** External party allocation with multi-hash signatures and interactive submission with several party signing keys already support creating and using decentralized parties, so Milestone 2 needs no Ledger API change.

**Complements the Decentralization Manager.** DecMan serves node operators with Admin API access. The DecMan dApp serves owners who hold only a wallet. Both produce standard Canton decentralized parties, so a party can be managed by whichever tool fits its owners.

**One coordination model for DecMan and the DecMan dApp.** Milestone 3 moves DecMan onto the coordination package that Milestone 2 builds. DecMan operators then no longer open a port or exchange addresses and keys, and DecMan and the DecMan dApp share one on-ledger coordination model.

**Phased around dependencies.** Creating and using decentralized parties (Milestone 2) needs only the wallet capabilities of Milestone 1, not Ledger API changes. Managing existing parties (Milestone 5) needs the Ledger API of Milestone 4 on DevNet. Adding hosts to parties that already hold contracts (Milestone 6) also needs per-party replication from Party Mobility Phase 1 on DevNet, and adopts its online replication once that reaches DevNet. The migration off Noise (Milestone 3) and governance modules (Milestone 7) depend on neither.
