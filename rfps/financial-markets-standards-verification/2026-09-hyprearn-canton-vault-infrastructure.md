# HyprEarn governance and strategy management for Mystic vaults

**Organization:** Namas Labs Private Ltd (HyprEarn) \
**Author / Primary Contact:** Abhay ([github.com/abhayait](https://github.com/abhayait)), Rohit ([github.com/web3cook](https://github.com/web3cook)) \
**Status:** Submitted \
**Created:** 2026-09-16 \
**Updated:** 2026-12-01 \
**Proposal Type:** RFP-aligned \
**RFP / Roadmap Area:** RFP 13, Payments and DeFi, under Financial Markets, Standards & Verification ([2026-2028 roadmap](https://github.com/canton-foundation/canton-dev-fund/blob/main/2026-2028-strategic-roadmap.md))

**Champion:** Luke Farrell, Cashen (@cashenLuke) \
**Total Funding Request:** 3,000,000 CC \
**Project Duration:** 4 to 5 months build, plus 6 months adoption window \
**Label:** defi-liquidity

## Abstract

Mystic Finance is developing Canton’s tokenized vault standard. It gives wallets and custodians a common interface for deposits, vault shares and redemptions, including requests that settle over time. For a team launching a lending, trading or CC-locking vault, the next question is how to govern the capital once it enters the vault. [Mystic’s approved proposal](https://github.com/canton-foundation/canton-dev-fund/pull/863)

HyprEarn is building two reusable modules on top of Mystic’s standard. **Governance** will let each vault operator appoint a curator, set investment limits and require independent approval for changes that expand authority over depositor assets. This allows institutions to specify more fine grained control for all the operators involved in vault execution. The **Strategy Manager** will use those permissions to allocate capital, reconcile the value of open positions and return underlying assets to custody when redemptions fall due. This allows for integration of multiple strategies in a single vault. Mystic’s contracts will continue to issue shares, publish the vault’s conversion rate and settle depositor requests.

The grant will deliver open-source Daml interfaces, operator tooling and a conformance suite for teams adopting these modules. The first integrations will cover Cashen’s CC-locking strategy and HyprEarn’s delta-neutral funding-rate strategy. Each team will retain ownership of its strategy while using the same governance, valuation and liquidity controls.

## Objective

| RFP objective | Deliverable and evidence |
|---|---|
| Reusable open-source tooling | MIT-licensed Daml extension, integration interfaces, generated bindings, reference automation and conformance tests that run from a clean checkout. |
| Standards and composability | Implement the extension against pinned Mystic packages. Publish compatibility results and contribute a narrowly defined upstream change wherever a required control cannot be enforced on the canonical path. |
| Settlement and liquidity | Trace a strategy transfer from custody to its approved destination and a withdrawal from a Mystic request through confirmed reserve receipt to settlement. |
| Real economic activity | Demonstrate a MainNet vault sourcing at least one partner application’s Featured App locking requirement, with its share token tradeable on a Canton DEX. |
| Ecosystem adoption | Six independently operated vaults run by teams other than HyprEarn and at least one third-party Strategy Integration Module. |

## Specification

### 1. Objective and scope of the extension

A team adopting Mystic’s standard should be able to delegate investment decisions while retaining control of its assets. A strategy provider should be able to integrate once through a published Daml interface. Depositors should continue to use the wallet and share interfaces defined by Mystic.

| Vault operation | Mystic’s standard | HyprEarn’s extension |
|---|---|---|
| Entry and ownership | Accept the underlying, issue shares and expose the vault’s terms to wallets. | Apply investment policy to capital held in custody after deposit. Strategy registration and allocation take place independently of the depositor’s transaction. |
| Administration | Define the registrar and custodian authorities for vault operations. | Govern who may exercise those powers, which changes need approval and when an approved change can take effect. |
| Investment | Use Canton token holdings and settlement interfaces for the underlying. | Authorize a Curator to allocate within a mandate and a Keeper to execute an approved instruction. Record the position and the vault’s right to withdraw. |
| Pricing | Define conversion arithmetic, pricing periods and the oracle input used to open a period. | Reconcile reserves, strategy assets, liabilities and outstanding claims. Supply an independently approved valuation to Mystic’s pricing process. |
| Redemption | Record requests, bind escrow, apply period pricing and settle or reclaim outstanding shares. | Read demand from Mystic’s queue, unwind eligible positions and confirm receipt of underlying before it is allotted for payout. |

### 2. Implementation mechanics

Depositors use Mystic’s vault for deposits, shares and redemptions. HyprEarn adds two modules behind that interface. Governance sets the rules for investing vault assets. The Strategy Manager applies those rules when allocating capital and supplying an audited price to Mystic.

```mermaid
flowchart TB
    subgraph HE["HyprEarn"]
        G["Governance"] -->|Sets roles and limits| M["Strategy Manager"]
    end
    W["Depositor wallet"] -->|Deposits and redemptions| V["Mystic vault and redemption queue"]
    M -->|Publishes audited price| V
    M -->|Allocates or unwinds capital| S["Approved strategy"]
```

**When a redemption needs liquidity**, the Strategy Manager reads demand from Mystic’s queue. A Keeper carries out the authorized unwind, the underlying returns to the custodian, and Mystic’s executors settle the request from the available reserve.

#### 2.1 Governance and authority over a Mystic vault

A vault operator will configure who can propose, approve and activate changes. A Curator may propose a strategy, its permitted venue and its allocation cap. Independent Approvers must reach quorum before the timelock starts. When the delay has elapsed, an Activator can put the approved terms into effect. Routine allocations can then proceed within those terms. Changes that also require custody authority, such as changing the vault’s price limits, require the Custodian’s explicit consent.

The Governance module will apply approved administrative changes through Mystic’s own choices. This Daml excerpt shows how activation selects the approved action and verifies the target vault before calling Mystic. The quorum, timelock and custody checks precede this dispatch.

```daml
case (action, target) of
  (SetPaused pause, VaultTarget cid) -> do
    requireVault registrar vaultId cid
    vaultResult =<< exercise cid Mystic.ReferenceVault_SetPaused with pause
  (SetPriceLimits limits, VaultTarget cid) -> do
    requireVault registrar vaultId cid
    vaultResult =<< exercise cid Mystic.ReferenceVault_SetPriceLimits with limits
```

Those rules depend on how the registrar is hosted. A registrar with unrestricted submission rights could exercise the same Mystic choices directly. Each deployment will specify the parties that can submit or confirm registrar actions, the confirmation threshold and the package versions they may activate. The grant’s acceptance criteria cover those permissions as well as the on-ledger approval process.

#### 2.2 Strategy registration, allocation and return

Once a strategy is approved, the Strategy Manager will record its instrument, venue, transfer factory, allocation cap and valuation terms. The Curator can reserve part of that capacity for a named Keeper. The instruction binds the amount, destination and expiry to custody authority. The Keeper can submit the authorized movement under its own identity.

The allocation choice below reserves capacity and creates the instruction in one transaction. This prevents two outstanding instructions from using the same capacity.

```daml
assertMsg "amount must be positive" (amount > 0.0)
assertMsg "strategy cap exceeded" (allocated + amount <= terms.cap)
next <- create this with allocated = allocated + amount
instruction <- create AllocationInstruction with
  policyCid; registrar; custodian; vaultId; curator; keeper; terms; amount; validUntil
pure (next, instruction)
```

A partner’s Strategy Integration Module will implement two choices. `Venue_Open` records the position against the approved terms when funds reach the venue. `Position_Exit` returns underlying holdings to the custodian. For a Canton-native position, the Strategy Manager can verify the holdings returned before releasing capacity for another allocation.

```daml
returned <- exercise positionCid Position_Exit with factory = terms.transferFactory; holdingCids; extraArgs
received <- sum <$> forA returned (\cid -> do
  h <- view <$> fetch cid
  pure (if h.account == basicAccount custodian && h.instrumentId == terms.instrument then h.amount else 0.0))
assertMsg "principal did not return to the custodian" (received >= pv.principal)
next <- create this with allocated = max 0.0 (allocated - pv.principal)
pure (next, returned)
```

For an external venue, a transfer out of custody and a credit to the venue account are separate events. The integration must reconcile the outgoing transfer with an attributable receipt, the amount credited and any fees. Pending transfers stay out of the spendable reserve. An uncertain outcome requires reconciliation before another transfer can be submitted. Each partner will specify the evidence of its position and the authority needed to withdraw.

#### 2.3 Valuation and publication into Mystic’s next period

For an oracle-priced vault, the Strategy Manager will supply an audited price to Mystic. Each strategy’s Reporter submits assets, liabilities, observation time and supporting evidence. An independent Attestor verifies the report. At the period boundary, the Auditor reconciles the accepted position values with custodian reserves, outstanding protocol claims and Mystic’s share supply. This accounts for each movement once, including shares awaiting redemption that remain outstanding until burned.

The audit approval will identify the vault, the closed period, the exact set of Mystic flow records, the price and its validity window. A Keeper can publish only while the approval and its underlying evidence are current. After verifying those inputs, the Strategy Manager will pass the price to Mystic through its oracle attestation and open the next period with the approved flows.

```daml
attestationCid <- create Mystic.RateAttestation with
  oracle
  vaultRegistrar = registrar
  vaultId
  pricePerShare = approval.pricePerShare
  effectiveAt = approval.effectiveAt
  attestationId = "checkpoint-" <> show approval.sequence
exercise closedCid Mystic.ClosedPeriod_Open with
  flowCids
  evidence = Mystic.Attestation attestationCid
  validUntil = approval.validUntil
```

The Auditor needs independently accessible custody and venue records to detect an omitted position or liability. A stale report or disputed loss must prevent affected settlements from using an invalid price while allowing evidence collection and authorized recovery to continue. The integration will verify these controls on Mystic’s pricing and settlement paths, including the registrar’s and oracle’s signing permissions.

Accrued vault fees enter the reconciliation once as claims against the base asset. Performance fees apply to eligible gains above the high-water mark. The high-water-mark convention and rules for releasing retained fees must be settled before that fee mode is enabled.

#### 2.4 Funding withdrawals through Mystic’s redemption queue

A strategy’s valuation can contribute to the vault’s share price while its underlying remains locked or invested. For queued redemptions, the Strategy Manager will determine how much of the eligible demand can be paid from reserves and how much must be withdrawn from strategies. Mystic will apply its redemption rules once the returned assets are available in custody.

A vault configured for instant redemptions uses Mystic’s withdraw or redeem path against spendable holdings. A vault configured for queued redemptions exposes `VaultAsyncRedeem` and reports zero instant redemption capacity. HyprEarn’s settlement service will use the following sequence for a queued withdrawal. [Mystic asynchronous redemption interface](https://github.com/mystic-finance/canton-vault-standard-v1/blob/ecf7a92f8b4afaf6a00d1d9c846065874bb366f0/api/canton-vault-async-redeem-v1/daml/Canton/Vault/AsyncRedeem/V1.daml)

1. The holder submits `Vault_RequestRedeem` with the shares, receiver and optional minimum underlying. The wallet arranges the holder’s escrow and receiver’s payout authorization, and executors bind the allocations before the request period ends. Mystic holds the request identity and escrow terms.
2. The Keeper reads eligible demand, subtracts spendable reserves and requests the shortfall from registered strategies under the approved unwind policy. It reconciles returned underlying to custody and rechecks demand if a request expires during the unwind.
3. The registrar allots available liquidity by request period and authorized executors fulfil requests through Mystic. The first partial fill moves shares to Mystic’s redemption account, burns the filled portion and records the remainder. Outstanding shares remain in supply. Mystic determines each fill’s rate, pro-rata minimum and deadline, and provides the owner’s reclaim path.
4. The service and Auditor reconcile allotments, payouts, burned shares and the outstanding balance against Mystic’s records. Acceptance includes repeated arrivals of liquidity, older eligible periods, equal fill fractions within a period and an explicit outcome for ineligible requests. A third-party liquidity provider is optional and would need to fund this same settlement path while preserving custody, minimum outputs and disclosure rules. [Mystic queue implementation](https://github.com/mystic-finance/canton-vault-standard-v1/blob/ecf7a92f8b4afaf6a00d1d9c846065874bb366f0/reference/daml/Canton/Vault/Reference/QueuedRedeem.daml)

#### 2.5 Team-managed integrations

**Cashen CC locking.** Cashen owns, operates and licenses its locking mechanism and concrete Strategy Integration Module. Its integration will identify who holds the locked principal, the beneficiary of the return, what evidence establishes the position and when CC actually becomes withdrawable. TestNet acceptance requires agreement with Cashen on those mechanics and a trace from unlock through receipt in the custodian reserve. A slow or partial release must remain visible to the process funding queued requests.

**HyprEarn delta-neutral funding-rate strategy.** HyprEarn owns, operates and licenses the concrete integration and works with Canborsa on its markets. The integration will record market and instrument limits, leverage and notional, whether the hedge legs use identical or correlated instruments, and how balances and liabilities are attributed to the vault. Canton-native positions can supply contract evidence. External venues require authenticated account evidence and reconciliation through deployment, valuation and unwind. Both teams retain control of their strategy implementations. The grant ships a synthetic strategy against the same public interfaces for adopters to test.

#### 2.6 Wallets, packages and reference automation

Instant operations use Mystic’s vault choice and token transfer path. Queued entry and exit use Mystic’s request and funding process with token-standard allocations. The deployer serves the vault view and the disclosed contract needed for the wallet to submit. The DevNet demonstration must exercise deposit and redemption with the unmodified Splice Portfolio example, its Wallet Gateway and CIP-0103 signing, identifying the selected vault mode, registry and runtime configuration. This remains a compatibility test. [Mystic implementation](https://github.com/mystic-finance/canton-vault-standard-v1/blob/ecf7a92f8b4afaf6a00d1d9c846065874bb366f0/README.md)

We will publish separately versioned public interface and core DARs, TypeScript bindings for the delivered role APIs, and a synthetic strategy. Ordinary wallet flows use Mystic’s APIs. Extension wallet metadata and any liquidity-provider API are conditional on a use case that needs them. Each participant must vet the packages needed to interpret its transactions. Acceptance will inspect the actual depositor transaction dependencies and the disclosures seen by the wallet, Keeper and Auditor.

The MIT TypeScript service will discover permitted work through the Ledger API and participant query store (PQS), track each movement or request, and reconcile its outcome before retrying. Bounded retries, participant command deduplication and consuming workflow records together support recovery after contention, failover or restart. External calls need their own receipt and idempotency checks. Ledger-time tolerances must protect grant expiry, approvals, evidence freshness and the queue deadline. Services receive the acting and read rights required for their assigned work.

### 3. Architectural alignment and compatibility

The extension uses Canton’s party authorization, selective disclosure and package vetting, CIP-0056 holdings and transfer interfaces, and CIP-0112 allocation workflows. Mystic remains the canonical implementation for wallets and share accounting. The grant advances RFP 13 and addresses secure Daml patterns and segregation of duties under RFPs 22 and 26. We request Security Subcommittee review of custody, registrar and pricing authority.

Adoption is opt-in. For each target network we will pin Mystic, the token registry, wallet and HyprEarn packages together and publish the conformance results. A mismatch in share issuance authority, full pause, allocation deadlines or independently approved pricing will be recorded against the specific canonical choice. Where the standard needs to change, we will work with Mystic on the smallest compatible change and demonstrate it on the adopted canonical revision. Independently hosted custody and third-party signing profiles require their own compatibility evidence.

---

## Partners and Users

This layer is not being specified in isolation. Three partners work with us on the standard it builds on, the features it exposes and its route to adoption, and two protocols are already committed to building on top of it. Between them they cover both sides of the test that matters for shared infrastructure: something has to depend on the interface below us, and something has to be built on the interface above us.

These are working relationships agreed between the teams rather than executed contracts. The closest technical collaboration is with Mystic Finance and Cashen, with whom we will implement the architecture directly.

### Partners

**[Mystic Finance](https://mysticfinance.xyz/)** is the team behind [PR #863](https://github.com/canton-foundation/canton-dev-fund/pull/863), the curated lending and tokenized vault standard, and operates curated vaults in which third-party curators allocate single-asset deposits across isolated markets under predefined risk parameters.

*How we collaborate:* the deliverable is strictly an extension of their standard rather than a competing vault. Share accounting, deposit and redeem entry points and CIP-0056 share-token issuance remain in PR #863. With Mystic we integrate governed strategy operation and audited valuation with the vault’s existing pricing and settlement paths. We contribute conformance tests, verify how strategy liquidity reaches Mystic’s redemption queue, and raise upstream changes where canonical behavior requires them. We expect to be the standard's first named external consumer.

**[Noves](https://noves.fi/)** is a digital-asset data platform that classifies and reconciles on-chain and private transaction data into audit-ready form for institutions, with coverage across more than 120 chains including Canton.

*How we collaborate:* data partner on Canton and a route to ecosystem adoption. Noves already supports Canton and indexes chain data as part of its general coverage, which is the precondition for what we want from the partnership: every valuation submission, mandate exercise and queue settlement in this layer is recorded on-ledger by construction, and turning that record into position, performance and reconciliation reporting is what makes a vault built on this layer legible to institutional depositors. The layer produces the auditable history; the data partnership is what makes it consumable.

**[Avicenne Studio](https://www.avicenne.studio/)** is a Web3 development studio based in Paris and Dubai that takes products from specification and design through full-stack delivery, with prior work including Usual and Linea Hub.

*How we collaborate:* partner on feature finalisation and ecosystem adoption. They work with us on specifying the extension interfaces and on the integration path other teams follow when adopting a single component, which is the deliverable Milestone 1 is judged on and the precondition for the third-party adoption Milestone 4 requires.

### Protocols building on the layer

**[Cashen](https://www.cashen.cc/)** is an institutional marketplace on Canton for CC locking, matching Featured Apps and Super Validators with Canton Coin suppliers who earn a fixed yield while retaining custody and taking no principal credit risk.

*How we integrate:* Cashen builds, owns, operates and licenses the CC-locking mechanism and its concrete Strategy Integration Module. The module maps position, liquidity, valuation and unwind evidence into the public extension interfaces and is connected and tested against the grant-funded layer without becoming an open-source grant deliverable. The proposal states the intended pooled-capital and depositor-return outcome without pre-empting the accounting or protocol rules implemented and maintained by Cashen.

**[Tempora Labs](https://temporalabs.com/)** builds autonomous agentic infrastructure for portfolio management, where agents rebalance and manage allocations from natural-language intents within user-defined risk parameters, with an audit trail behind every action.

*How we integrate:* Tempora enables agentic management of vaults built on this layer. An autonomous agent receives a narrow operator grant under the same mandate model as a human manager, with lower allocation, frequency and economic limits and no custody of vault assets. What the agent may do is bounded by typed contracts rather than by the agent's own judgement or the correctness of its prompt.

**[Canborsa](https://app.canborsa.com/)** is the first perpetual DEX native to Canton: a non-custodial venue for perpetual contracts on crypto, including Canton Coin, and on tokenized real-world assets such as equities, commodities and indices, with Canton Coin usable directly as margin collateral.

*How we integrate:* HyprEarn owns, operates, maintains and licenses the delta-neutral funding-rate strategy and its concrete Strategy Integration Module, and works with Canborsa to run the strategy against its markets. The module constrains permitted markets, instruments, directions, leverage and notional and records whether the long and short legs reference the identical instrument or merely correlated instruments. When a venue exposes position contracts on Canton, the integration uses those contracts as evidence; when a venue or account is external, assets move directly from the custody party to an allowlisted destination and the resulting position is confirmed through authenticated reports. The open-source Daml deliverable is the common control, reporting and recovery layer, not the concrete strategy module or a claim that external execution occurs on-ledger.

### HyprEarn's current operations

HyprEarn (a product of dapplooker) currently has 4,000+ signed-up users and approximately USD 1 million in deposits in its delta-neutral vaults across multiple perpetual DEXes ([live vaults](https://app.HyprEarn.com/delta-neutral-vaults)).

---

## Milestones and Deliverables

### Milestone 0: Proposal acceptance and mobilisation

- **Estimated Delivery:** On execution of the grant agreement
- **Focus:** Mobilisation. This milestone releases the initial tranche to secure the audit engagement with QuillAudits and other auditors and to begin integration work with Mystic Finance and Cashen, so that Milestone 1 starts with the audit slot and partner interfaces committed.
- **Deliverables / Value Metrics:** Grant agreement executed; audit engagement letter signed with QuillAudits; integration kick-off with Mystic Finance and Cashen confirmed on the PR.

### Milestone 1: Safety layer core

- **Estimated Delivery:** 1.5 months from approval
- **Focus:** Demonstrate the full path from policy approval to deployment, audited price publication and funding a Mystic redemption on DevNet with a synthetic strategy.
- **Deliverables / Value Metrics:** Publish the design and threat model, MIT-licensed core and public API packages, generated TypeScript bindings, synthetic strategy, conformance tests, reference automation and integration guide. Supply clean-checkout setup instructions, a package and environment manifest, and results for the wallet, authority, accounting and liquidity tests below.
- **Ecosystem value:** A vault builder can run the same scenario with independent parties and see which contracts, permissions and evidence its own strategy must supply.

### Milestone 2: Team-managed strategy integrations and audit

- **Estimated Delivery:** 1 to 2 months from Milestone 1, on close of the audit engagement
- **Focus:** Integrate Cashen’s CC-locking strategy and HyprEarn’s delta-neutral funding-rate strategy on TestNet. Have the shared extension and its integration boundaries independently reviewed and remediate findings.
- **Deliverables / Value Metrics:** Demonstrate both integrations against a pinned canonical Mystic implementation. Publish the deployment manifest, workflow evidence and audit report with remediation. Each strategy team retains its source and operating tooling. If a required control needs an upstream change, demonstrate the working behavior on the adopted canonical revision.
- **Auditors:** [QuillAudits](https://www.quillaudits.com/) engaged; additional quotes in progress
- **Ecosystem value:** Adopters can inspect how the same extension handles two strategies with different custody, evidence and withdrawal requirements.

### Milestone 3: MainNet reference deployment

- **Estimated Delivery:** 2 months from Milestone 2, on partner onboarding
- **Focus:** Reference PR #863 vault live on MainNet using the Cashen Strategy Integration, demonstrating the lifecycle from authorised deployment through valuation and an exit against a position with non-zero unwind time.
- **Deliverables / Value Metrics:** Vault live with real capital; **at least one partner application's Featured App locking requirement sourced through the pooled vault**; **at least one vault-related asset (the vault share token) tradeable on a Canton DEX**; public dashboard of vault state, valuation history and pause events.

### Milestone 4: Ecosystem adoption

- **Estimated Delivery:** 6 months from Milestone 3
- **Focus:** Onboarding other teams onto the framework; Strategy Integration Module authoring documentation and support; contributing components upstream where the ecosystem standard is the better home.
- **Deliverables / Value Metrics:** **6 independently-operated vaults, run by teams other than HyprEarn, using at least one component of this layer**, and **at least one Strategy Integration Module authored by a third party** against the extension interfaces. Cashen and Tempora Labs are committed candidates for the first two; the remaining four are to be sourced from teams building on the PR #863 standard and from Featured Apps with CIP-0116 locking obligations. Payment for this milestone is per verified adopting team, so an unfilled slot costs the Fund nothing.

---

## Acceptance Criteria

The Tech & Ops Committee can verify each milestone using the evidence below. For technical demonstrations, publish the tested package IDs, network, party and hosting arrangement, transaction or test references, outcomes and outstanding limitations.

**M0: Mobilisation.** Execute the grant agreement, sign the QuillAudits engagement letter and confirm the Mystic Finance and Cashen integration kick-off on the PR.

**M1: DevNet core.** Publish the artifacts above and a reproducible report covering these cases.

| Test | Evidence for acceptance |
|---|---|
| Governance and custody | Activate an approved change after quorum and timelock. Refuse self-approval, early activation, stale or revoked authority, and a custody-sensitive change without the required custodian consent. Demonstrate separate governance and custody parties. For the declared hosting profile, show what happens on a direct registrar submission and an unapproved package activation, and identify which constraints depend on operational trust. |
| Allocations and returns | Execute an approved transfer as Keeper, refuse an over-cap allocation or mismatched destination, and show that an expired instruction cannot deploy. Trace reserved and pending amounts through confirmation, failure or recovery without double counting or restoring fictitious cash. Demonstrate an authorized unwind while new exposure is disabled. |
| Valuation, disputes and publication | Reconcile the reserve, strategy assets, liabilities, claims and complete flow set against supply, including remaining escrowed shares. Demonstrate a successful audited period opening. Refuse stale or duplicate evidence, a changed checkpoint and substituted flows. Show how a verified material change is approved, how a dispute restricts affected priced actions, and what evidence allows them to resume. |
| Wallet and registry compatibility | Deposit and redeem through the unmodified Splice Portfolio example with normal runtime configuration. Record which operations use transfers and which use allocations. Check slippage, previews and rounding on enabled instant operations, zero outputs, disclosure and participant package dependencies. Verify that standard wallet code requires no strategy-specific imports. |
| Queue settlement and recovery | Fund and bind a Mystic request, return liquidity, confirm reserve receipt and settle through the canonical queue. Test a large request over multiple periods, same-period proportional fills, older eligible periods, minimum payout, rejection, expiry and reclaim. Show that an unwind which finishes after reclaim leaves the receipt correctly accounted for. |
| Automation | Restart after an uncertain submission and retry a contended task from current ledger state. Show one movement, report or settlement for one completed obligation. Repeat at a ledger-time boundary and after authority expires. Record the recovery procedure for an external operation whose outcome is unknown. |

**M2: TestNet integrations and audit.** For Cashen, demonstrate the agreed holding and locking arrangement, the evidence used to value the position, and the actual path back to spendable underlying. For the delta-neutral strategy, show a bounded direct deployment, hedge composition, authenticated position and liability reporting, and reconciled unwind or recovery. Verify authority, pricing and settlement on the canonical implementation for each applicable flow. Publish the audit report, remediation and retest evidence.

**M3: MainNet reference deployment.** Verify a live vault with real capital using the Cashen integration, at least one partner application’s Featured App locking requirement sourced through the vault, the share token tradeable on a Canton DEX and the public dashboard. Trace at least one long-unwind redemption from the holder’s Mystic request through strategy release, receipt by the custodian and final payout.

**M4: Ecosystem adoption.** Verify six independently operated vaults run by teams other than HyprEarn using the layer and at least one third-party-authored Strategy Integration Module. Payment follows the per-team schedule below.

---

## Funding

**Total Funding Request:** **3,000,000 CC**

### Payment Breakdown by Milestone
- Milestone 0 (Proposal acceptance and mobilisation): **300,000 CC** upon grant agreement execution, covering the audit engagement deposit with QuillAudits and partner integration kick-off
- Milestone 1 (Safety layer core): **600,000 CC** upon committee acceptance
- Milestone 2 (Reference strategies and audit): **600,000 CC** upon committee acceptance
- Milestone 3 (MainNet reference deployment): **600,000 CC** upon committee acceptance
- Milestone 4 (Ecosystem adoption): **900,000 CC** 150,000 for each vault deployment for different teams, capped at 6 teams.

Adoption-directed work (Milestone 4 in full, plus the integration-support and documentation components of Milestones 1 and 3) accounts for approximately **30%** of the total which will be used for ecosystem adoption and partnership.

### Volatility Stipulation

The project duration exceeds 6 months. The grant is denominated in fixed Canton Coin and will require a re-evaluation at the 6-month mark, per Development Fund policy.

---

## Maintenance & Ownership

Namas Labs Private Ltd will publish and maintain the governance and strategy-management contracts, the public integration APIs and generated bindings, reference automation, conformance suite and synthetic strategy under MIT. Maintenance covers bug fixes, dependency updates and compatibility with Mystic and the Canton token standards for at least **12 months after Milestone 2 acceptance**, funded from protocol operations with no additional maintenance grant.

Mystic maintains the upstream vault, pricing and queue packages under its Apache-2.0 licence. Cashen and HyprEarn each own, operate and license their concrete strategy and Strategy Integration Module. Distributed third-party DARs retain their original licences and notices in `THIRD_PARTY_NOTICES`. The excluded AGPL-3.0 `canton-token-template` is outside the distribution.

The architecture targets Canton 3.5.x, protocol 35 and Daml-LF 2.3. Each release will identify the actual SDK, LF target, token registry, upstream package IDs and target network compatibility. Non-breaking releases must pass Daml smart-contract upgrade checks against the preceding public DAR. Breaking changes require a major package version and a documented migration.

---

## Co-Marketing

Each partner named in §Partners and Users has agreed to support co-marketing of this work. Upon each milestone release, Namas Labs Private Ltd will collaborate with the Foundation, and with those partners where relevant, on:
- Joint announcement of each component release
- A technical deep-dive on safe vault design for Canton, covering valuation manipulation resistance, bounded manager authority, and redemption under long unwind periods
- Developer-facing material on implementing a typed Strategy Integration Module against the extension interfaces
- Upon MainNet launch, business development toward Featured App operators with CIP-0116 locking obligations

---

## Motivation and rationale

A team operating a vault needs to answer two different questions about a withdrawal. What does the holder own at the published rate? How much underlying can the custodian pay today? The distinction matters for a CC-locking strategy whose capital can come back over time, and for a trading strategy whose venue balance needs independent reconciliation. Mystic answers the first question and provides the queue and settlement rules. HyprEarn equips operators to verify the strategy’s contribution to that rate and to source the underlying for the second.

Cashen and HyprEarn can use the same Strategy Manager because each strategy defines its own evidence, custody terms and withdrawal mechanics through the integration interface. A new venue can implement the typed position interface, run the synthetic conformance cases, and test its actual registry’s transfer and return behavior. Private strategy logic can remain with its operator while adopters and auditors can inspect the common controls. M4 measures that reuse through independently operated vaults.

Coordination with Mystic belongs at the points where its canonical choices must enforce a property, such as registrar authority, stale-rate restrictions or settlement under a partial fill. The review of PR #863 explicitly identified HyprEarn as a downstream extension. Our M2 acceptance test follows that relationship through to a working integration on TestNet. [Mystic’s proposal and review](https://github.com/canton-foundation/canton-dev-fund/pull/863)
