# Design: Canton-native apps (working title)

> **Preview of work in progress. Very likely to change.**
> "Canton-native apps" is a working title.
> This is a challenging design topic that we have not settled.
> We share this preview for people thinking about the same problems, and to help the ecosystem align.
> Context and how to comment: [README](README.md).
>
> Author: @meiersi-da. Last updated: 2026-12-07.
> This file mirrors a working copy that is edited elsewhere; references to non-public issue trackers are omitted.

# Motivation

> **Status: draft**: complete enough to review; comments wanted.

Apps are a core idea used by people talking and thinking about Canton Network: featured apps, app upgrades, app development, app deployment, or recovery of app data (e.g., [asset recovery from key](https://docs.digitalasset.com/registry/features/asset-recovery)) are all examples of concepts derived from that idea.

The entities building and operating an app, the app providers, often have a high-trust status. For example, registrars operating a registry app may have the option for a [forced transfer to comply with a court order](https://docs.digitalasset.com/registry/features/force-transfer). Nevertheless users are OK holding assets in such a registry, as they trust the registrar to only make use of a forced transfer in accordance with law.

At the Canton protocol level, there is no notion of apps, which causes problems along two axes:

- supporting common app concerns: improving protocol-level support for common app concerns is difficult without a first-class notion of apps in Canton. We observe that this creates unnecessary friction (e.g., Daml package upgrades are not isolated across apps) or forces app providers to reinvent the wheel (e.g., Canton Coin and DA registry both built their own “recovery from key procedure”).
- leveraging trust assumptions: a first-class notion of apps in Canton opens up new avenues for delegating authority to the app provider (e.g., to control or propose app upgrades) or reducing trust in other entities (e.g., to reduce trust in confirming nodes by having app providers also verify external party signatures).

All of the examples mentioned above are actual problems encountered in the Canton Network ecosystem. This design aims to solve them among others by proposing an implementation of Canton-native apps. The design aims to both solve the acute pain points for Canton apps and provide a foundation for future improvements to securely and effectively develop, operate, and use Canton apps.

# Requirements

> **Status: draft**: complete enough to review; comments wanted.

| Nr. | Requirement |
| --- | --- |
| R1 | **Native apps:** the Canton protocol knows about apps and can distinguish between the contracts of different apps.  Different Apps may share Daml packages, for example, two app providers using the same Daml workflows. Apps therefore must be a native concept that is independent of Daml package names. |
| R2 | **Enterprise readiness:** app installs and party vetting states can be managed by IT teams using the same processes that they use to manage enterprise SaaS installs. |
| R3 | **Retail readiness:** retail users can think about and manage the apps they use in the same way as they manage the apps on their phones. For example, just installing an app must be safe by default. |

## App isolation

| Nr. | Requirement |
| --- | --- |
| I1 | **App authority isolation:** an app cannot abuse a party’s authority delegated within the app to act in the name of the party on another app. |
| I2 | **App vetting state isolation:** package resolution and transaction validity for one app’s contracts depend only on the vetting state of that app. |
| I3 | **Apps control their Daml API surface:** only choices and templates whitelisted by an app can be exercised or fetched in other apps, so that app builders can change their internal structure without breaking composing apps rely on properties that depend on app users not calling internal choices |
| I4 | **Apps communicate their Ledger API surface:** choices and templates are annotated such that Ledger API clients know whether they are relying on the public or internal API surface of an app. Read access to internal templates and choices is allowed, as it is useful to build debuggers and explorers. |

## Reduced validator node dependence

| Nr. | Requirement |
| --- | --- |
| V1 | **User driven app installs:** users can decide whether they want to install an app independently of their validator node operators. |
| V2 | **Parties control vetting state:** parties can opt-in to take full control of the set of Daml packages that can be used for transactions that they confirm or witness; i.e., they can control their own vetting state independently of their validator node operators. |
| V3 | **App driven upgrades:** app providers publish the target state for their apps in a form that allows all users to determine whether their vetting state is out of date and accept or deny an upgrade. |
| V4 | **Parties can auto-upgrade:** parties can opt-in on a per-app basis to automatically accept upgrades published by the app provider. |
| V5 | **App verified delegation usage:** parties that want to avoid relying on their confirming nodes for integrity for contracts within an app can do so by having the app provider check all their authority usage on the app’s contracts. This comes at the cost of limiting the delegations they can create to the ones supported by the app.  The motivation for this requirement is to provide a party with the guarantee that their holdings can only move with the party’s signature independently of the behavior of the party’s confirming validator nodes.  More concretely, such parties can request (on an opt-in basis and per app) that the app provider only allows the party’s authority to be used in delegations verified by the app provider themselves. All other uses must be covered by a signature of the user’s party. |
| V6 | **Data recovery from apps:** provide a built-in recovery path for a user to use just their party’s key to recover the ACS for all apps they used. |

## Migration

| Nr. | Requirement |
| --- | --- |
| M1 | **Low-effort migration of MainNet apps:** there must be a migration strategy for all apps that are live or being built on MainNet and that strategy must require only minor modifications to their code and operations to execute. |
| M2 | **Opt-in migration:** apps are not forced to migrate and can continue with the status quo. |
| M3 | **Incremental migration:** the migration must be incremental so that app providers, app users, wallet providers, and validator operators can migrate on their own timescale. |
| M4 | **Scalable migration:** the compute and traffic cost for migrating an app should be independent of the size of its ACS. |

## Out of Scope

These requirements have been discussed in the context of changing how vetting works, but were moved out of scope for extra focus. We expect that they can be built on top of the solution to the above requirements:

- no observer vetting checks: solving for the above requirements likely requires shipping .dars automatically and protecting transaction validation using Daml gas. These tools could also be used to get rid of the requirement for a transaction node’s informees to have vetted the node’s package. We push this out of scope, as it comes with its own challenges that would distract from the focus of this design (e.g., observer spam).

# Status Quo

> **Status: not written**.

TODO

# Design

> **Status: sketch**: direction only; expect it to change.

## High-Level Overview

The key idea is to annotate every contract with an optional app provider party. That party identifies the app, and its state is exactly the set of all contracts that are annotated with the app’s provider party. The party is optional to enable a smooth migration.

Example: all contracts of a token standard registry are already associated with the admin party managing that registry via the admin party field in their [interface views](https://github.com/canton-network/splice/tree/main/token-standard). We expect this admin party to also be used as the app provider of the templates implementing the registry. Note that the DA Registry offers token standard registries as a service, and thus its Daml packages will be used by multiple apps from different admin parties.

### App Provider Declaration and Access

A new keyword appProvider is introduced that works analogously to signatory and observer, but is optional. The function appProvider : HasAppProvider t => t -> Optional Party can be used to access this metadata.

### Package Vetting

The app provider party publishes (i.e., whitelists) all Daml packages that can be used to act on the app’s contracts. Users whitelist apps whose contracts they want their party to be involved in. They also specify whether they are willing to auto-upgrade, or whether they explicitly want to accept or deny the packages proposed by the app provider party.

#### Daml Package Distribution

App providers publish their required packages in a common location (e.g., a global package registry or the topology state) and nodes that require them download them automatically. Validator nodes run Daml code with memory and compute limits (aka Daml Gas) to protect them from unbounded resource consumption when preparing or validating an app’s transactions.

#### App Composition and Vetting State Isolation

TODO

### Confirmation Policy

The confirming nodes of the app provider party validate every transaction affecting the app. They can thus serve as an authoritative source of an app’s state. The confirming nodes of a user’s party continue to check transactions as done currently. They thus also maintain an authoritative copy of the user party’s state and history, which matters in case of a dispute.

To reflect the fact that the app provider sees all contracts, they are automatically made an observer of their contracts. They are intentionally not made a signatory, as that would imply that every contract carries their authority, which would be wrong and would make it impossible to use common patterns such as a propose-and-accept initiated by a user.

### App Authority Isolation

The authority flow between apps is limited such that an app provider cannot abuse auto-upgrading to act in the name of their users on other apps. Concretely, cross-app calls are only allowed if one of the following three conditions holds for every party p whose authority is flowing across apps:

- The party p has signed the transaction themselves.
- The party p has declared that they trust the app provider to only whitelist packages that use p’s authority as intended.
- The party p opted out of auto-upgrades for the calling app.

The first condition models a user approving the one-time use of their authority for the specific set of cross-app calls that happen in a transaction they sign. The second condition models the common case of the app provider organization using multiple operational parties to implement their application. The third-condition models the case of users managing the review and acceptance of upgrades themselves, which we expect only sophisticated (enterprise) users with well-established audit processes to do.

Cross-app calls are always validated by the confirming validators of the parties whose authority flows across the call, which is important to avoid trusting the app provider for the validity of these calls. The callee app does not validate incoming cross-app calls by default. Users must thus trust their confirming validator nodes to validate cross-app calls.

#### App Verified Delegation Usage

A party p that wants to avoid this trust assumption can request an app to reject transactions that would only be validated by p’s confirming validator nodes. Concretely, they can set the app-verified-delegation-usage flag on their app install, which has two effects:

- The executing participant node makes signature inclusion proof visible to all cross-app calls that carry p’s authority and call into that app.
- The app’s confirming validator nodes reject the use of p’s authority on incoming cross-app calls that are not justified by a signature inclusion proof.

Example: we expect parties used to hold large amounts of funds to request app verified delegations from all registries in which they hold funds. Their funds can thus only move with a signature of their party. Such parties can still engage in Allocation-based workflows, as their delegation structure allows the registries to validate their usage. Such parties can no longer use merge delegations or direct transfer delegations, unless registries provide built-in versions. Blanket, power-of-attorney style, delegations are still possible by sharing (limited) access to the party’s signing keys.

#### Implications for Daml Modelling

TODO:

### Migration

TODO:

## Detailed Sketch

Adjust ledger model:

- label all contracts with an optional app provider party
- extend that notion to actions based on the provider of the contract of the action
- introduce relation trustsApp(p, provider) to denote that party p trusts the app of provider  to not abuse p’s authority
  - the trust means that p is OK with any Daml package deployed by provider
  - default:
    - for existing parties: trustsApp(p, None) is true
  - this is off by default, but it is used by the organization behind an app to whitelist that app’s code for their operational parties (e.g., main operator party, blacklisting party, etc.)
- guarantee app authority isolation by adding an additional validity constraint called “well-composed”
  - an action a is well-composed iff for every exercise subaction exe c cs and every child ch \in cs one of the following holds
    - appProvider(ch) = appProvider(c)

Native app definition

- ledger model:
  - label all contracts with an optional app provider party
- annotate contract instances with their app provider party
  - require that party to be a signatory by default
    - this is a design choice
      - pros:
        - app provider sees and validates all transactions on their app's contracts
      - cons:
        - restricts workflows
          - offer from a user to the provider can only be created via an existing contract with provider as the signatory

User driven app installs

- topology state stores app installs
  - keyed by provider and user party
- .dars ship on-ledger
  - Options:
    - topology state
      - paid by traffic ⇒ there’s a cost to ship lots of dar
    - highly available package registry
- validator nodes download .dars automatically
  - their compute resources are protected by Daml Gas

Parties control vetting state + auto-upgrade

- app installs store
  - whether the party accepts auto-upgrades
  - if no auto-upgrade, vetting state of the party for this app

App driven upgrades

- topology state stores app manifest with target vetting state
  - comparison of app installs to target vetting state used to drive upgrade process

App verified delegations

- opt-in stored in app install
  - if set for party p, then the app disallows cross-app calls using p’s authority in transactions without an inclusion proof into p’s signature

Data recovery from apps

- app manifest publishes recovery endpoints
- Canton includes protocol to prove key ownership and request ACS snapshot from all app providers as of onboarding timestamp
  - note: might want to consider an alternative ACS commitment partitioning, so that commitments within one app provider can break w/o breaking the commitments within other app providers
    - should be doable by indexing stakeholder sets by app provider
    - ⇒ one can trust an app provider wrt their ACS snapshot, as it can only break the commitments for their app

App authority isolation:

- adjust ledger model so that actions carry an app label
  - None for contracts not annotated with an app provider
  - Some provider for the app contracts
- cross-app transactions are the ones where app label changes
  - disallow cross-app transactions whose callee’s required authorizers are not contained within {provider} u rootNode.requiredAuthorizers
  - ⇒ can be checked by confirming nodes of  the required authorizers

App vetting state isolation

- topology state structured as app manifests and app installs already defines the vetting state indexed by app provider
  - use that state in TAPS and vetting validation
  - for TAPS it likely pays to make the algorithm node-local by widening the allowed choice calls as proposed in [Better mixed-version support for SCU](mixed-version-scu.md)

Apps control their Daml API surface:

- add public and private access modifiers for choices and templates
  - only allow cross-app calls for public callees
  - only allow public root transaction nodes unless authorized by the app provider

Apps control their Ledger API surface:

- mark public choices and contracts in Ledger API responses
- transaction filters only show public choices and contracts by default

Low effort migration + Opt-In Migration:

- vetting state for provider = None continues to be determined as-is
  - using the state of the hosting nodes
  - ⇒ apps do not have to migrate provided their user-base is OK with that
- app provider annotation can be provided via SCU
  - only allowed to migrate from None to Some provider
  - checked against both the vetting state for None and Some provider
- apps need to rework
  - workflows that use contracts on which the app provider is no signatory
  - workflows that rely on full-authority delegations by the user for actions on another app
    - e.g., auto-merging in wallets, or calling transfer or allocation factories in the name of the user

Incremental migration:

- user switches to controlling their own vetting state via flag in PartyToParticipant mapping
  - if they still use apps with provider = None, then they need to whitelist the packages for that app and all its upgrades
- apps switch to controlling their own vetting state via flag in app manifest
  - without that flag the vetting state used for determining their transactions is based on provider = None
  - TODO: this requires more thinking… I believe we need a flag for apps, so they only switch when enough users migrated, but it probably has to look differently

Scalable migration

- only use vetting state changes, do not require rewriting the ACS
- probably requires leaving packages vetted for provider = None, but marked to solely be used to determine the app provider of an existing contract

TODO:

- consider interaction with interfaces and contract keys in all points above
- consider whether and how to emulate these new forms of delegation using Daml contracts

## Rationale

- why forbid fetch and key lookups in cross-app calls: would remove the protection of whitelisting activeness checks; and most reads are anyways done via _PublicFetch style contracts

## Alternatives Considered

- identifying apps by package-name
- using namespaces to identify apps
- opting out of auto-upgrade and still requiring app verified delegations
- no separate option to disable signature inclusion proofs for more privacy: simplicity and secure defaults
- why not provide signature inclusion proofs by default for all cross-app calls that carry the signer’s authority?
