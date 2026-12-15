# Design: Better mixed-version support for SCU

> **Preview of work in progress. Very likely to change.**
> This is a challenging design topic that we have not settled.
> We share this preview for people thinking about the same problems, and to help the ecosystem align.
> Context and how to comment: [README](README.md).
>
> Author: @meiersi-da. Last updated: 2026-12-10.
> This file mirrors a working copy that is edited elsewhere; references to non-public issue trackers are omitted.

# Motivation

> **Status: draft**: complete enough to review; comments wanted.

Experience with Splice and the DA registry shows that roll-outs of new .dar versions take months, as users and their validator nodes adopt them gradually over time. Users seem to be OK with accepting a rolling version support window of about three months, but sometimes decide to hold on to an old version because they depend on deprecated functionality.

Experience with Splice and DA registry also shows that Canton’s current (v3.8 and lower) behavior wrt Topology-Aware Package Selection (TAPS) and package-vetting validation can lead to surprising transaction submission failures. For example:

* **Delegation + static linking breaks unrelated choices:** adding and setting a new config flag in `DsoRules` breaks an unrelated delegated choice `DsoRules_Amulet_Expire`, on `Amulet` owned by users that do not vet a `splice-amulet` version whose linking `splice-dso-governance` version does not support the new config field, as
  * DsoRules cannot be downgraded due to the new optional field, which in turn forces the `Amulet_Expire` choice to be executed with the newer statically linked `splice-amulet` version, as the `Amulet` owner does not vet that one.
* **Settlement failures across unrelated admins:** a trading venue failed to settle a V1 allocation of one token against a V2 allocation of another, as TAPS insists on using a single version for the DA registry .dars, but the first token's registrar only supported .dars that do not yet support TSv2.

Many more failures came up while TAPS matured on Splice and the DA Registry. They fall into five classes, P1–P5, which the [Status Quo section](#status-quo) explains with mechanisms and evidence:

- **P1 Lowest common version.** TAPS makes the assumption that a transaction uses one version per package name. One party that lags behind pulls every node of that package down to its version, even nodes it never sees. Sometimes no common version exists at all.
- **P2 Static linking pins callee versions.** The version chosen for a calling package fixes the versions of all its non-interface callees. So a DSO governance upgrade forces users onto a new amulet version.
- **P3 No downgrade path.** Contracts that set new optional fields cannot be downgraded. Workflows whose later steps have more informees than their earlier ones then break: an allocation created on v1.15 cannot be settled on v1.14. P1 and P2 then mean that no valid transaction exists, rather than that TAPS picks an older version.
- **P4 Version known only after interpretation.** Before an app uses a new choice or field, it has to predict which version TAPS will pick, and it often doesn't even know which package names are involved. Wrong guesses show up as interpretation errors. Daml code has no way to check whether a choice exists.
- **P5 Lagging parties block others.** Every informee must vet the version used. So one counterparty that stops upgrading, or unvets, blocks DSO automation such as expiry.

Splice and the DA Registry work around these by splitting batches by vetting state, pinning versions, keeping auto-ignore lists of parties, asking users to keep old versions vetted, and holding features back until their versions are mandatory. Each workaround costs engineering time, and the held-back features stay off for months.

This design aims to

1. **make it to write Daml code with good mixed-version support** by
   1. increasing the flexibility of building transactions from different version of the same package
   2. adjusting TAPS to make use of that flexibility to successfully submit as many commands as possible
2. **while maintaining a simple enough model to reason** about the set of all transactions that could be submitted.

Keeping reasoning simple is important to avoid new security vulnerabilities and bugs resulting from cross-versions interactions.

# Requirements

> **Status: draft**: complete enough to review; comments wanted.

## Mixed-version flexibility

| Nr. | Requirement |
| :---- | :---- |
| RF1 | **Independent subtrees:** the version used for a node is constrained only by the vetting state of that node's witnesses. Parties that see disjoint subtrees do not constrain the versions of these subtrees (P1). |
| RF2 | **Callee freedom:** a choice exercised from Daml code can run any version of the callee that the exercise node's witnesses have vetted, not only the statically linked one (P2). |
| RF3 | **Feature detection in Daml:** Daml code can check whether a choice can be exercised on a contract under the current vetting state, and fall back to other code if not (P4). |

## Safety

| Nr. | Requirement |
| :---- | :---- |
| RS1 | **No silent data loss:** a conversion never drops a field set to `Some` where the receiver's copy can replace the original: contract payloads and choice arguments. Choice results may drop fields the caller does not know. |
| RS2 | **Deterministic reinterpretation:** validators reproduce every package resolution from the transaction itself, consistently between views and their subviews. |

## Compatibility

| Nr. | Requirement |
| :---- | :---- |
| RC1 | **Validity:** transactions that are valid today stay valid. Existing packages need no change. |
| RC2 | **Submission:** submissions with pinned versions produce the same transactions as today. Submissions that work with TAPS today continue to work, provided the app code uses a new feature only once the relevant parties support it. |
| RC3 | **Synchronizer routing:** selection picks the synchronizer too, and respects the vetting state of that synchronizer. |
| RC4 | **Explicit control:** apps can still restrict the versions used per package name, e.g. for staged roll-outs and tests. |

## Operability

| Nr. | Requirement |
| :---- | :---- |
| RO1 | **Actionable errors:** a failed selection names the node, its witnesses, the package name, and the versions vetted by the witnesses. |
| RO2 | **Compute cost:** a submission is interpreted once per candidate synchronizer that selection tries. If the participant's preferred synchronizer works, that is one interpretation, against two for today's TAPS passes 1 and 2. |

## Out of scope

Lifting the vetting requirement for witnesses that are not informees ([alternative](#vetting-by-informees-only)).

# Status Quo

> **Status: draft**: complete enough to review; comments wanted.

## Mechanisms involved (Canton ≤ 3.8)

### Package resolution in the engine

- Dynamic resolution from package name to package id happens only for root commands that use the package-name reference format and for exercise or fetch by interface. All other references inside a choice body are **statically linked**: `splice-dso-governance` calls the `splice-amulet` version it was compiled against.
- Resolution uses a **single package preference map**: one package id per package name for the whole transaction.
- Input contracts are up- or downcast to the target template version. A downcast fails if a field that is missing in the target version is `Some` (`TranslationFailed`), or if signatories, observers or key differ (`ValidationFailed`). Since 3.4, input contracts no longer need their creation package to be vetted.

### Vetting checks at submission and confirmation

Every party of the transaction must have vetted, on all its hosting participants, the packages of all nodes it witnesses, i.e. the template's package and, for an interface exercise, the interface's (`Blinding.partyPackages`, used by `ModelConformanceChecker.checkTxPackageVetting`, by routing and by TAPS). In 3.4, the check also covered all transitive dependencies. Since then it covers only the package ids of the nodes, and relies on the package store being closed under dependencies for the rest.

Validators resolve package names again when they reinterpret a view, from the view's package preference. It holds one package id per package name (`ConflictingPackagePreferenceError` in `TransactionTreeFactory`) and must cover that of its subviews, or consensus breaks.

### Topology-aware package selection (TAPS)

`TopologyAwareCommandExecutor` computes the package preference map heuristically:

- *Pass 1*: considers only the first `actAs` party and the root package names, and picks the highest version that party has vetted.
- *Pass 2..n* (default maximum: 3): takes the party → package-name requirements from the draft transaction. For each package name it picks the highest version vetted by every party that requires that name in the draft transaction, including dependencies reached through static links, on the highest-ranked synchronizer.
- Requirements only grow from pass to pass. TAPS stops on successful routing, when no new requirements appear, or at the maximum number of passes. **Any interpretation failure aborts**: TAPS does not retry with older versions.
- `package_id_selection_preference` holds at most one package id per package name (`ValidateUpgradingPackageResolutions`) and is a **strict** restriction.
- The synchronizer's protocol version fixes the engine mode, and a command that needs keys or effectful rollbacks fails in a mode without them. TAPS uses one mode for all synchronizers.
- `GetPreferredPackages` evaluates (package name, parties) constraints, including dependencies, ahead of submission. Splice uses it in `PackageVersionSupport` to gate features and to pin strict preferences.

## Observed problems, by mechanism

### P1 Lowest common version

TAPS currently forces a transaction to use one version per package name. Every party that requires a package name anywhere in the transaction constrains its version. Parties that see disjoint subtrees therefore drag each other down, or leave no common version at all. Gaps in vetting make this worse.

- [splice#6372](https://github.com/canton-network/splice/issues/6372): party A vets amulet 0.1.18 and 0.1.20, party B vets 0.1.18 and 0.1.19. TAPS picks 0.1.18, although both A and B support the feature, which needs ≥ 0.1.19.
- [splice#4198](https://github.com/canton-network/splice/issues/4198), [splice#4251](https://github.com/canton-network/splice/issues/4251): featured-app markers and expiry triggers must split batches by vetting state. Same pattern in `ProvisionalFeaturedAppLockConversionTrigger`, and in `ProcessRewardsTrigger`, which conservatively requires the minimal supported amulet version.
- TAPS fixes for related cases: pass 2 failed on unrelated disjoint vetting; non-uniform vetting discarded valid selections; on MainNet, participants vet packages they don't use, and that blocked TAPS.

### P2 Static linking pins callee versions

Once TAPS has chosen the root choice's package, every non-interface callee runs at the statically linked version, and every informee of those nodes must have vetted it. With delegation (DSO-controlled choices on `DsoRules` that act on users' contracts), the governance version therefore dictates the amulet version that users must vet.

- Motivation example 1: setting a new `DsoRulesConfig` field breaks `DsoRules_Amulet_ExpireV2` for owners on older amulet versions (with P3).
- [splice#1336](https://github.com/canton-network/splice/issues/1336): `DsoRules_MergeValidatorLicense` was pinned to dso-governance 0.1.13, which links amulet 0.1.9, and the validator had not vetted 0.1.9. Fixed by constraining both packages in `GetPreferredPackages` ([splice#1341](https://github.com/canton-network/splice/pull/1341)).
- [`ExpiredAmuletTrigger`](https://github.com/canton-network/splice/blob/main/apps/sv/src/main/scala/org/lfdecentralizedtrust/splice/sv/automation/delegatebased/ExpiredAmuletTrigger.scala) and `ExpiredLockedAmuletTrigger` pin dso-governance and amulet explicitly, "as TAPS alone fails to find them when a stakeholder vets older versions than the DSO".
- [splice#2023](https://github.com/canton-network/splice/issues/2023), [splice#2020](https://github.com/canton-network/splice/pull/2020): `DsoRules_ClaimExpiredRewards` goes through `AmuletRules`. After an `AmuletRules` upgrade, rewards of nodes that have not upgraded can no longer be expired.
- [splice#901](https://github.com/canton-network/splice/issues/901): packages can statically link several versions of the same dependency, which breaks the implicit assumption of one package id per package name.

### P3 No downgrade path

Once a contract holds `Some` in a new field, older versions cannot use it, which turns P1 and P2 into "no valid transaction". Workflows create contracts with few informees and consume them later with more. So the creating transaction may run on a newer version than the consuming one can use.

- [splice#2023](https://github.com/canton-network/splice/issues/2023): "the more lenient downgrading restrictions in Canton 3.4 don't solve this as they still don't allow downgrades if a field was set to `Some`".
- [Registry 0.14 release notes](https://docs.digitalasset.com/registry/releases/release-notes/0.14#v2-allocations-and-cross-version-compatibility): 0.14.13 deliberately makes locked holdings of committed allocations non-downgradable, so "a committed allocation created using 0.14.13 with a locked holding cannot be settled on 0.14.4". Conversely, 0.14.4 sets a new field to `None` unless it is needed, to stay downgradable for users on 0.13.
- [splice#1037](https://github.com/canton-network/splice/issues/1037): TAPS created `ValidatorRight` at the newest version vetted by validator and user, which the DSO had not vetted. Reward minting broke until the DSO vetted that version. Splice now always includes the DSO in the version selection query (`getPreferredPackages`) when it creates the contract.

### P4 Version known only after interpretation

Whether a new choice, field or constructor can be used depends on the selected version. That version depends on the vetting state of all informees, which is known only after interpretation. Pass 1 sees only the submitter. A later pass may downgrade, and any interpretation failure aborts. So apps must predict the outcome, with `GetPreferredPackages` and strict preferences.

- [splice#900](https://github.com/canton-network/splice/issues/900): pass 1 used the new `SRARC_CreateExternalPartyAmuletRules`, pass 2 downgraded, and the submission failed with `INVALID_ARGUMENT`. This led to passing explicit preferences and making them strict.
- [splice#452](https://github.com/canton-network/splice/issues/452): version guards are easy to forget, and only tests against older vetted versions catch them.
- [splice#1336](https://github.com/canton-network/splice/issues/1336), [splice#6284](https://github.com/canton-network/splice/issues/6284): guards must query the right package with the right parties. Static links make that non-obvious.
- [splice#5743](https://github.com/canton-network/splice/issues/5743), [splice#6641](https://github.com/canton-network/splice/issues/6641): features such as early expiry wait until their versions are made mandatory by bumping minimum versions, which takes months.
- Vetting state leaks into Daml models and APIs: `RewardCouponV2.providerIsObserver` exists for this reason, choice contexts carry extra contracts for old versions ([splice#4950](https://github.com/canton-network/splice/issues/4950), [splice#3630](https://github.com/canton-network/splice/issues/3630)), and [splice#3896](https://github.com/canton-network/splice/issues/3896) keeps receivers off as observers so that their vetting state cannot block unlocking.

### P5 Lagging parties block others

Every informee's vetting state is a liveness dependency. Delegated automation over many users' contracts is blocked by any counterparty that has not upgraded, is no longer hosted, or has unvetted. [splice#773](https://github.com/canton-network/splice/issues/773) also notes the security angle: a party can block expiry by unvetting on purpose.

- [splice#773](https://github.com/canton-network/splice/issues/773), [splice#7906](https://github.com/canton-network/splice/issues/7906), [splice#5353](https://github.com/canton-network/splice/issues/5353): expiry triggers fail or loop forever on such contracts.
- [splice#6738](https://github.com/canton-network/splice/issues/6738), [splice#5725](https://github.com/canton-network/splice/issues/5725), [splice#5019](https://github.com/canton-network/splice/issues/5019): auto-ignore of parties and an unavailable-parties detector, which classifies `PackageSelectionFailed`, `TranslationFailed` and similar errors as vetting failures.
- [splice#6360](https://github.com/canton-network/splice/issues/6360): getting the supported version fails with `UNKNOWN_INFORMEES` for an unhosted party.
- [Registry 0.14 release notes](https://docs.digitalasset.com/registry/releases/release-notes/0.14#v2-allocations-and-cross-version-compatibility): users must "keep 0.14.4 vetted, so you can still settle with parties not yet on 0.14.13", until the registry announces a date to unvet it.

### Debuggability

TAPS failures are hard to attribute to a party or a package ([splice#517](https://github.com/canton-network/splice/issues/517)). For example, `PACKAGE_SELECTION_FAILED` reports that a party "has no vetted packages" for `utility-registry-app-v0` when the party vets 0.4.0 but 0.3.1 is needed. It also does not say which party is missing which package.

### Package preferences in Splice

Splice sets `package_id_selection_preference` at four submission sites:

- **Expiry triggers** ([`ExpiredAmuletTrigger`](https://github.com/canton-network/splice/blob/7ab2778d62cd58617cdb31f00d47907ad6261a47/apps/sv/src/main/scala/org/lfdecentralizedtrust/splice/sv/automation/delegatebased/ExpiredAmuletTrigger.scala#L67-L76), `ExpiredLockedAmuletTrigger`): pin dso-governance for the DSO and amulet for the stakeholders, as TAPS alone does not find these versions (P2, P4).
- **SV node config** ([`SynchronizerNodeConfigClient`](https://github.com/canton-network/splice/blob/7ab2778d62cd58617cdb31f00d47907ad6261a47/apps/sv/src/main/scala/org/lfdecentralizedtrust/splice/sv/onboarding/SynchronizerNodeConfigClient.scala#L92-L108), `SynchronizerNodeReconciler`): the feature check that decides whether to set a new argument field also returns the package ids, and the submission pins them. This ties the off-ledger decision to the version that runs.
- **`ValidatorRight` creation** ([`SpliceUtil`](https://github.com/canton-network/splice/blob/7ab2778d62cd58617cdb31f00d47907ad6261a47/apps/common/src/main/scala/org/lfdecentralizedtrust/splice/util/SpliceUtil.scala#L131-L140)): pins an amulet version that the DSO vets too. The DSO is no stakeholder, but witnesses the contract's later use, and Canton 3.3 could not use a contract whose creation package a witness had not vetted.

All other version guards only branch on the result of `GetPreferredPackages` and do not pin.

## Investigations: strict or lenient conversion

Dynamic resolution lets a caller meet a callee of another version, so values must convert between versions. We searched Splice at [`7ab2778d62`](https://github.com/canton-network/splice/tree/7ab2778d62cd58617cdb31f00d47907ad6261a47/daml) for what strict conversion (fail on a `Some` the target does not know) and lenient conversion (drop it) would do. Details are in the notes named below, next to this doc.

### Integrity hazards of version skew

A caller can rely on callee behaviour that another vetted callee version lacks (`dynamic-resolution-hazards.md`):

- **H1** a check moved between caller and callee, so one combination runs it nowhere.
- **H2** a new argument field that an older callee ignores.
- **H3** a new result value that an older callee never returns.

The search over the Splice 0.11.0 window (30 version pairs of 11 packages, `splice-hazard-search/findings.md`) found no H1 or H3 and three H2. All three are vote data passed as an argument to an older callee: over-issuance in `AmuletRules_MiningRound_StartIssuing`, voted config fields not stored by `AmuletRules_SetConfig`, and a featured app right created without its voted kind and weight. All three need lenient arguments for the hazard to occur.

### Choice arguments

Of 24 Splice version guards, 10 gate a new optional argument field. Dropping it at an older callee is benign in 4 (metadata, optimisations), loses a check in 2 and is unsafe in 4 (`lenient-args-evidence.md`). Extension channels built by hand, such as the token-standard `meta` and `context`, fail closed on keys they do not know.

### Choice results

15 optional fields were added to the results of choices called from Daml, and no variant constructor. Newer callees always set 11 of them, among them one on every `AmuletRules_Transfer` since amulet 0.1.9. No older caller reads any of them (`lenient-results-evidence.md`). Four choices return their whole payload, e.g. `OpenMiningRound_Fetch` and `AmuletRules_Fetch`. Other packages call them for reference data, and none recreates a contract from the result.

### Fetch and recreate

33 sites in 5 packages archive a contract and recreate it from the payload they read, e.g. the config changes of `DsoRules` and `AmuletRules` (`fetch-and-recreate-evidence.md`). A lenient `fetch` would drop fields there for good.

# Design

> **Status: sketch**: direction only; expect it to change.

## High-Level Overview

- **Guidelines** state how we recommend to write and upgrade Daml code so that roll-outs cause no failed transactions. It is these guidelines that the proposed changes enable.
- **Validity** becomes local: every node resolves its template by package name to a version its witnesses vet. Contract payloads and choice arguments convert strictly, choice results leniently.
- **Selection** picks the highest vetted version for each node in one pass during interpretation.
- **`canExercise`** lets Daml code fall back when a choice or argument is not usable yet.

## Guidelines for writing and upgrading Daml code

An app that follows them rolls out upgrades without failed transactions, given the changes below. They will become docs.

- **G1 Upgrade an app as a bundle.** The packages of an app that call each other by template are released together, each linking the versions of that release. A participant vets a release for all of the app's packages it vets at all. It needs only those whose nodes its parties witness: validators do not vet `splice-dso-governance` ([`PackageIdResolver.validatorPackages`](https://github.com/canton-network/splice/blob/7ab2778d62cd58617cdb31f00d47907ad6261a47/apps/common/src/main/scala/org/lfdecentralizedtrust/splice/environment/PackageIdResolver.scala#L138)).
  - Then the only skew inside an app is a newer caller with an older callee, as the callee's witnesses include the caller's.
- **G2 Call other apps through interfaces.** Their argument and result types are fixed, so both sides can upgrade independently.
- **G3 Use a new feature only once the relevant parties support it.** This is the app code's job, on-ledger and off-ledger. In particular, a new field of a payload or an argument stays `None` until every party that may witness a node using it vets a version that knows it, typically when the minimum version is raised.
  - Make `None` mean the agreed behaviour, so that nothing must be set to enable a feature: Splice config defaults match the CIP values (`fromOptional`).
  - Switch features on through an existing field: `amuletSwitchOverTimes` and `svOperationsSwitchOverTimes` are maps from a feature key to a time.
  - For an argument, `canExercise` allows setting the field earlier, with a fallback.
- **G4 A choice assumes any calling context, and keeps its meaning.** It checks its own inputs and authorization. Checks do not move between caller and callee from one version to the next (H1). A change of meaning gets a new choice.
- **G5 A caller handles results of older callees.** A new result field may be `None` (H3).
- **G6 Never recreate a contract from a choice result.** `fetch` it: results are lenient, and a choice that returns its payload may have dropped fields. This costs little: recreating a contract needs its signatories' authority, which also authorizes the `fetch`.
- **G7 Keep vetting windows overlapping.** Vet a new release before unvetting an old one, and unvet a version only when no counterparty and no active contract needs it.
- **G8 Unvet vulnerable versions.** Every vetted callee version is reachable from every caller version, so superseding a vulnerable version is not enough.

## Changes

### Validity: per-node resolution

What:

- Every `create`, `fetch`, `lookupByKey` and `exercise` by template in a choice body resolves its template by package name, separately for each node. Only pure code (functions, types) stays statically linked.
- A transaction is valid if every node's package is vetted by the node's witnesses and all conversions succeed. Nodes of the same package name may use different versions.
- The [vetting check](#vetting-checks-at-submission-and-confirmation) itself does not change.
- Validators resolve each node to the package id recorded in it, not through a package preference of the view.

Why:

- A node's version depends on its witnesses only, and neither on the caller's version (P2, RF2) nor on other subtrees (P1, RF1).
- All four actions, not only `exercise`: otherwise the stakeholders of a created or fetched contract keep constraining the calling package ([splice#6372](https://github.com/canton-network/splice/issues/6372)).
- Witnesses, not informees: every witness reinterprets the node ([alternative](#vetting-by-informees-only)).
- Checking the packages of nodes still suffices, as all remaining static dependencies are pure code.
- The recorded package id makes replay independent of the validator's view of the topology (RS2).

### Validity: conversion

What:

- Values convert between the caller's linked version and the resolved version.
- **Payloads are strict**, unchanged: a field unknown to the target must be `None`. This covers `create`, `fetch`, `lookupByKey` and the contract of an `exercise`.
- **Arguments are strict.**
- **Results are lenient:** fields unknown to the caller are dropped.
- A variant constructor unknown to the target fails in all three.

Why:

- The principle: conversion is lossless wherever the receiver's copy can replace the original (RS1).
- Payloads: code that reads a contract may archive and recreate it, and a dropped field would be lost for good ([fetch and recreate](#fetch-and-recreate)).
- Arguments: the callee's effects are all that becomes of the caller's intent ([lenient arguments](#lenient-argument-conversion)).
- Results: the original stays in the exercise node, and the caller can neither overwrite it nor rely on a field it does not know. A callee can thus be newer than its caller ([strict results](#strict-result-conversion)).
- The one hole is a choice that returns its payload. The result must not be taken for the original payload (G6).

### Selection

What:

- TAPS selects during interpretation, in one pass. For each node, root commands included, it picks the highest version that the node's witnesses vet, within the submitter's preferences.
- Candidates are tried highest first, with controllers and choice observers evaluated at each candidate.
- The selected version must define the choice, and the contract and the argument must convert to it. Otherwise the command fails. There is no backtracking across nodes.
- **Preferences:** `package_id_selection_preference` stays a strict restriction per package name, and may now list several versions of a name. It applies to every node, interface exercises included: each node gets the highest listed version that its witnesses vet.
- **Synchronizer:** the candidate synchronizers follow from the hosting of the first `actAs` party. Selection runs for each, in the engine mode of its protocol version, in the order of the participant's synchronizer preference with the synchronizer id as tie-breaker. The first success wins.

Why:

- One pass suffices: a node's witnesses are known when interpretation reaches it (RO2).
- No lower version does better than the selected one, as choices and fields are only ever added. A contract with a new field set is thus used at the highest version its witnesses allow (P3).
- Highest, not lowest: a fix takes effect as soon as all witnesses of a node vet it. The price is G3: newer code runs before every party below it has upgraded, so it must not use new features yet ([lowest version](#selecting-the-lowest-version)).
- No downgrade of a caller whose new field an older callee rejects: G3 makes that the app's job ([Limitations](#limitations)).
- Several versions per name let an app bound the versions without fixing one for all nodes, e.g. cap a package below the version whose new field a lagging party rejects ([preferences per witness set](#preferences-per-witness-set)).
- Preferences keep pinned submissions working (RC2, RC4). They couple subtrees again (RF1), but only for apps that pin, and [Splice's pins](#package-preferences-in-splice) are no longer needed (see the Requirements Analysis).
- One run per synchronizer: vetting state and engine mode differ between synchronizers (RC3).

### Feature detection: `canExercise`

What:

- `canExercise : (Template t, Choice t ch r) => ContractId t -> ch -> Update Bool` returns true iff selection finds a version for exercising `ch` with this argument on the contract.
- It leaves no node. The result is recorded on the enclosing exercise node and replayed, not recomputed.

Why:

- Daml code can fall back when a new choice or a new argument field is not usable yet (RF3, G3). The argument is part of the check, so a caller can retry without its new fields.
- True means the exercise resolves, not that its body succeeds.
- Recording keeps replay deterministic (RS2). False is thus a claim of the submitter, like its choice of versions. Authors must make the fallback branch safe for every party, also because a witness can force it by unvetting ([splice#773](https://github.com/canton-network/splice/issues/773)).
- Only `exercise` gets a check. A choice or an argument is used within the transaction, where a fallback can replace it. A new payload field outlives the transaction and meets other witnesses later, so a check at `create` proves little (G3). A failed `fetch` has no fallback.

## Implementation Plan

- **Increment 1: validity and selection.** Per-node resolution, conversion and selection. It delivers RF1 and RF2. Apps follow G3 as today: they wait until the minimum version is raised, or guard root commands off-ledger with `GetPreferredPackages`.
- **Increment 2: `canExercise` (RF3).** It lets Daml code use a new choice or argument field before every party supports it, with the fallback in the same transaction.
  - Without it, a nested call has no guard: an off-ledger guard needs the witnesses of that node, which the submitting app often does not know (P4). New features then wait for the minimum version.
  - It is separate because nothing in increment 1 depends on it, and it adds its own surface: a Daml primitive, a recorded result on exercise nodes, and the submitter's claim to analyse in Security.

## Limitations

- **A new feature is unusable until the relevant parties support it (G3).** Unlike today, selection does not run an older caller instead. For arguments, `canExercise` gives a fallback; for payloads there is none.
  - Released code that sets a new field at once must be fixed before it meets a lagging witness, e.g. wallet setting `TransferOutput.meta` (`lenient-args-evidence.md`). Today's TAPS may run the whole transaction on the older caller there (RC2).

- **G4–G6 are not enforced.** A moved check, a caller that relies on a new result field, or a contract recreated from a choice result goes unnoticed. Authors and reviewers must catch them.
- **P3 is not solved when the consuming node's own informees lag.** If an informee of the node that uses a contract vets no version to which the contract converts without loss, no valid transaction exists. Example: a committed allocation that was created on registry 0.14.13 with a locked holding, settled by a venue that vets only 0.14.4 ([Registry 0.14 release notes](https://docs.digitalasset.com/registry/releases/release-notes/0.14#v2-allocations-and-cross-version-compatibility)). This follows from RS1.
- **P5 is not solved for parties that vet no usable version.** Expiry of their contracts stays blocked. Lifting this requires dropping the vetting requirement for informees, which is out of scope. The alternative for expiry is to make it Canton-native: an expiry time on the contract that the protocol enforces without running the template's code.
- **Unvetting safeguards are unchanged.** Nothing prevents unvetting the last version that active contracts can use.

## Alternatives Considered

### Lenient argument conversion

Drop argument fields the callee does not know, even if `Some` (JSON-style).

- Rejected: the callee silently ignores input the caller relies on. The hazard search over the Splice 0.11.0 window found three integrity hazards, all from this (`splice-hazard-search/findings.md`): `AmuletRules_MiningRound_StartIssuing` loses the voted issuance overrides and over-issues, `AmuletRules_SetConfig` does not store newly voted config fields, `DsoRules_GrantFeaturedAppRight` loses the voted kind, ops parties and weight.
- Gain forgone: of 10 Splice version guards on a new argument field, dropping is benign in 4, all metadata or optimisations (`lenient-args-evidence.md`).
- Possible later: an opt-in per field, declared by the type's author.

### Strict result conversion

Fail if a result field unknown to the caller is `Some`, as for arguments and payloads.

- Gain: one conversion rule everywhere, and `fetch` is not special.
- Rejected: it breaks every caller that is older than its callee. With bundled releases that does not occur, as the callee's witnesses include the caller's. But callers outside the callee's bundle exist: wallet, wallet-payments, ANS and splitwell read reference data with `OpenMiningRound_Fetch` and `AmuletRules_Fetch`, which return the whole payload, and `AmuletRules_Transfer` sets a newer result field on every call since amulet 0.1.9 (`lenient-results-evidence.md`). Such a caller would fail as soon as its witnesses vet the newer callee, also where it works today through its static link.
- Dropping was benign in all 11 result fields that newer amulet versions set.

### Selecting the lowest version

Pick, for each node, the lowest vetted version that defines the choice and to which the contract and the argument convert.

- Gain: the callee's witnesses include the caller's, so a callee is never older than its caller. Arguments only upcast and results are lenient, so no conversion between them fails, and G3 is not needed for liveness. Newer code runs when the input demands it: a new choice, a new argument field, or a contract with a new field set.
- Rejected: a change of behaviour without such a demand, e.g. a bug fix, takes effect only when the old version is unvetted, not when all witnesses vet the new one. Using an upgraded workflow early would need a lower bound in the preferences.
- Possible later: selection is the submitter's concern only, so it can change without a protocol change.

### Preferences per witness set

Let the submitter give a preference per (witness set, package name), so that selection can produce every valid transaction.

- Rejected: it does not get there. Two nodes with the same witness set and package name may validly use different versions. That needs preferences per node, and node paths shift with the versions chosen above them.
- Apps could hardly use it: they often do not know the witnesses of nested nodes (P4).
- The practical case, steering around code that sets a new field too early, is covered by several versions per package name.
- Every valid transaction stays in scope for Security: a malicious submitter can produce it. Version-skew tests need a way to build specific combinations, which a test-only override per node serves better.
- Possible later: selection is the submitter's concern only.

### Vetting by informees only

Require a node's package to be vetted by its informees instead of its witnesses.

- Gain: the informees of a calling node would neither need to vet the packages used below it, nor constrain their versions. A venue's parties would not need every registry's implementation packages, and a lagging party high in the tree would not pull down its subtrees.
- It does not help P5, where the lagging party is an informee of the node itself.
- Out of scope: witnesses still reinterpret the node, so they would run code they have not vetted. That needs .dalfs shipped with the transaction and gas to bound their execution.

# Requirements Analysis

> **Status: sketch**: direction only; expect it to change.

| Nr. | How the design satisfies it |
| :---- | :---- |
| RF1 | **Satisfied.** Validity is per node, and selection uses the node's witnesses only. Exception: a preference applies to all nodes of its package name, by the app's choice (RC4). |
| RF2 | **Satisfied.** An `exercise` by template resolves per node. Strict arguments limit the callee to versions that know the fields the caller sets (G3). |
| RF3 | **Satisfied in increment 2** by `canExercise`. It tells whether the exercise resolves, not whether it succeeds. |
| RS1 | **Satisfied.** Payloads and arguments convert strictly. Residual: a caller that recreates a contract from a choice result (G6), which nothing enforces. |
| RS2 | **Satisfied.** Every node records its package id and every exercise node its `canExercise` results, so replay consults neither preferences nor vetting state for resolution. A view contains the nodes of its subviews, so they agree. |
| RC1 | **Satisfied.** In a transaction that is valid today, every callee runs at the version its caller links, so all conversions are identities, and the vetting check is unchanged. Resolution works on compiled packages as they are. |
| RC2 | **Partly.** Two deviations: |
| | Pinned: nodes of a pinned package name use the pinned id, as today. Nodes of other names that are reached by template now get the highest vetted version instead of the linked one. The transaction is the same only if the pins cover all names, or the linked versions are the highest vetted. |
| | With TAPS: holds for apps that follow G3. Released code that sets a new field at once fails against a lagging witness, where today's TAPS may run the whole transaction on an older version (Limitations). |
| RC3 | **Satisfied** for commands on one synchronizer: selection runs per candidate with its vetting state and engine mode. Not analysed: commands whose contracts sit on several synchronizers. |
| RC4 | **Satisfied.** Preferences keep today's meaning. None of [Splice's four pins](#package-preferences-in-splice) is needed any more: |
| | Expiry triggers: per-node selection finds the DSO's dso-governance version and each stakeholder's amulet version by itself. |
| | SV node config: selection picks the version that the feature check computed, and a strict argument fails instead of being dropped if they disagree. |
| | `ValidatorRight`: obsolete since 3.4, as a contract's creation package needs no vetting. What matters is which fields are set (G3). |
| | Pins that stay behave as today, including the coupling between subtrees. |
| RO1 | **Satisfiable.** Selection fails at one node, with the witnesses, the package name, their vetted versions and the failed check at hand. Error codes are still to be defined. |
| RO2 | **Satisfied.** One interpretation per candidate synchronizer. Added per node: a lookup of the versions its witnesses vet, and the controllers and choice observers of each rejected candidate. |
