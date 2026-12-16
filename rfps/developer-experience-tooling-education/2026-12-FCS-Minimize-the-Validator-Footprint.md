## Development Fund Proposal

## Minimize the Validator Footprint: Tokenomics Admin and Portfolio Self-Featuring

| Field | Value |
| :---- | :---- |
| Authors | Wayne Collier, Itai Segall, Moritz Kiefer (Digital Asset); Lucas Naundorf, Tim Pelzer, Lyutskan Lyutskanov, Puneet Singh Bharti (FCS) |
| Org | Digital Asset (DA) and Finoa Consensus Services (FCS) |
| Proposal Type | RFP-aligned |
| RFP | RFP 14, Wallet and dApp Integration tooling |
| Champion | Wayne Collier (Digital Asset), to be confirmed before submission |
| Status | Draft |
| Created | 2026-12-16 |
| Total Funding Request | 2,500,000 CC |
| Project Duration | 10 weeks |
| Label | wallet-apps |
| Implements | [Splice issue \#7473](https://github.com/canton-network/splice/issues/7473) |

This joint grant implements the Validator footprint reduction scope of [Splice issue \#7473](https://github.com/canton-network/splice/issues/7473) over 10 weeks. Delivery is tracked in milestones M1 and M2.

## Abstract

Digital Asset and FCS request 2,500,000 Canton Coin (CC) over 10 weeks under RFP 14 to minimize the Validator footprint under [Splice issue \#7473](https://github.com/canton-network/splice/issues/7473).

This work strips the Portfolio-covered sections from the bundled Splice Wallet UI, trims and rebrands the remaining UI as Tokenomics Admin on the Canton Validator node, and uses the open-source Portfolio dApp as the bundled end-user wallet, including self-featuring. Further development work on Development Fund management and beneficiary delegations dApps with external-wallet signing is expected under a separate Development Fund proposal.

* Tokenomics Admin. The existing Splice Wallet UI (apps/wallet/frontend) will be focused on the workflows that remain on the validator: subscriptions, MintingDelegation (accept, reject, and cancel as the delegate), self-onboard to the validator, and Development Fund until a follow-on grant moves it to a standalone dApp.  
* History and status. Portfolio shows transaction history and transfer-offer status from the ledger record, rather than from a copy stored by the wallet. Buying traffic is a traffic purchase through a token standard transfer.  
* Tests. Integration and cluster tests run against the ledger and Portfolio for the journeys those applications own.  
* Portfolio self-featuring. A DevNet self-feature control in Portfolio, using the wallet SDK through Wallet Gateway.

## Collaboration model

Digital Asset leads

* Project management  
* Preliminary technical direction and architecture, and approval of the technical design document  
* Milestone definition for this grant  
* UI and UX design reviews  
* Joint proposal and maintainer coordination  
* Weekly or twice-weekly progress standups  
* Release management and release integration with Splice  
* Test design and build and test management

FCS leads

* Draft of the technical design document  
* Development and refinement of the code  
* Frontend and backend implementation  
* UI and UX design  
* Automated test implementation and migration to Digital Asset’s test design  
* Implementation documentation and defect remediation through milestone acceptance

## Specification

### 1\. Objective

Minimize the Validator footprint by removing Portfolio-covered sections from the Splice Wallet UI, delivering Tokenomics Admin for the remaining validator workflows, and enabling self-featuring in Portfolio as the end-user wallet. Transaction history, transfer-offer status, and buy-traffic are served from the ledger and token-standard flows. The release timing is planned and agreed upon with Splice maintainers at M1.

### 2\. Implementation Mechanics

**Repositories**

| Repo | Role in \#7473 |
| :---- | :---- |
| canton-network/splice | Trim and rebrand the bundled Wallet UI as Tokenomics Admin. Remove Portfolio-covered Wallet UI, backend and tests. Retire the transaction-history txLog path and remove legacy transfer-offer and buy-traffic Wallet HTTP as sequenced in M2. |
| canton-network/wallet | Portfolio self-featuring. |

Portfolio and Wallet Gateway already ship in the validator bundle. This grant adds Portfolio self-featuring and removes duplicate Wallet surfaces once the replacements are accepted.

**Function placement**

| Capability | Today | Target | Removal |
| :---- | :---- | :---- | :---- |
| Transaction history | Wallet Transactions page; Portfolio ledger history | Portfolio | Milestone 2 |
| Transfers and allocations | Wallet pages; Portfolio | Portfolio | Milestone 2 |
| Pre Approval | Wallet header; Portfolio Settings | Portfolio Settings | Milestone 2 |
| Transfer-offer API (wallet-external) | Wallet external API and transaction log | Remove wallet HTTP. Portfolio and token-standard flows already support the journeys. | Milestone 2 |
| Buy member traffic | Wallet external API and transaction log | Remove wallet HTTP. Traffic purchase is already supported by token-standard transfer (Splice PR \#8012). | Milestone 2 |
| Subscriptions, MintingDelegation (accept, reject, and cancel as the delegate), self-onboard | Wallet | Tokenomics Admin | Milestone 2 |
| Development Fund (allocate, list, coupon history) | Wallet | Retained in Tokenomics Admin until a follow-on dApp grant | Follow-on grant |
| Self-featuring | Wallet header | Portfolio, then remove the Wallet control | Milestone 2 |

Application boundaries

| Application | Responsibilities | Integration |
| :---- | :---- | :---- |
| Portfolio UI | End-user wallet and self-featuring | Gateway (CIP-103) and wallet-sdk |
| Tokenomics Admin | Subscriptions, MintingDelegation (accept, reject, and cancel as the delegate), self-onboard, and Development Fund (until follow-on dApp) | Trim and rebrand apps/wallet/frontend |

**Wallet transaction log retirement**

Validators no longer run transaction-history log ingestion or serve POST /v0/wallet/transactions, and legacy transfer-offer and buy-traffic Wallet HTTP are removed. Development Fund coupon history remains on the existing store until a follow-on grant moves Development Fund to a standalone dApp, after which the remaining wallet transaction log store and parser are removed.

Milestone 2 retires transaction-history paths first, then removes Portfolio-covered Wallet UI and legacy transfer-offer and buy-traffic Wallet HTTP, in the release order recorded in the M1 technical design. Validators stop writing transaction-history (txh) entries and remove POST /v0/wallet/transactions; end users read history from the ledger in Portfolio. TxLog integration tests that only cover transaction history and the related sections in wallet store tests are removed. The wallet txLog store and parser remain for transfer-offer, buy-traffic, and Development Fund.

**Migration of the existing test cases**

Milestone 1 delivers the keep / move / remove matrix and the test-impact inventory.   
Milestone 2 migrates retained tests to shared ledger helpers, or to Portfolio via Gateway.

**Requirements**

| Nr. | Requirement |
| :---- | :---- |
| R1 | Portfolio remains the end-user wallet after the Portfolio-covered Splice Wallet UI sections are removed |
| R2 | After transaction-history retirement in Milestone 2, nothing in the default bundle depends on wallet transaction-history log storage (txh) or POST /v0/wallet/transactions. Operational wallet txLog rows for transfer-offer, buy-traffic, and Development Fund (until a separate Development Fund proposal) may remain until those consumers are removed |
| R3 | By Milestone 2 acceptance, validator operators manage subscriptions, MintingDelegation (accept, reject, and cancel as the delegate), and participant self-onboard in Tokenomics Admin (with Development Fund retained until a follow-on dApp grant) |
| R4 | Portfolio self-featuring before the Wallet self-grant control is removed |
| R5 | Tests migrated off Wallet HTTP that is removed or replaced |
| R6 | Replacements ship before the corresponding UI or HTTP is removed |
| R7 | No new custody, signing or payment infrastructure. No Daml model changes for \#7473 |

**Out of scope**

* Development Fund management and beneficiary delegations dApps with external-wallet signing (separate Development Fund proposal)  
* Removal of Development Fund coupon history from wallet txLog and final drop of user\_wallet\_txlog\_store, after Development Fund moves to that separate proposal  
* Daml model changes  
* Portfolio features other than self-featuring  
* Third-party security audit  
* Long-term maintenance after Milestone 2  
* \#7473 work outside this phase

### 3\. Architectural Alignment

The Portfolio UI, funded by the Open Source Reference Wallet grant, is the primary end-user wallet. Portfolio uses the Wallet Gateway for signing and wallet-sdk for ledger-backed reads, including self-featuring. Tokenomics Admin stays on validator authentication and the Wallet HTTP it still needs, the same model as today’s operator screens in apps/wallet/frontend. Ledger history depth follows participant pruning.

### 4\. Backward Compatibility

UI routes are replaced, and the old ones are removed in Milestone 2 release order (per the M1 technical design). Every UI function stays available through another app or route before the old route is removed. Ledger contracts are unchanged.

| UI function | Available in | When |
| :---- | :---- | :---- |
| Transaction history | Portfolio | Milestone 2 |
| Transfers, allocations, pre approval | Portfolio | Milestone 2 |
| Subscriptions, MintingDelegation (accept, reject, and cancel as the delegate), self-onboard, Development Fund | Tokenomics Admin | Milestone 2 |
| Self-featuring | Portfolio | Milestone 2 |

## 

## Milestones and Deliverables

### Milestone 1: Design

* Weeks: 1 \- 2  
* Summary: Agree the technical design document: what moves from Wallet to Portfolio, what stays in Tokenomics Admin, and what is removed; how tests will be updated; UI and UX for Tokenomics Admin and Portfolio self-featuring; the order in which the wallet transaction log paths are retired; and Milestone 2 release sequencing (calendar detail stays in the design, not in this grant).  
* FCS: Draft the technical design document with Digital Asset, containing:  
  * Keep / move / remove matrix for each Wallet screen and API, with target Milestone 2 release slice.  
  * Test-impact inventory for integration and cluster tests that use Wallet HTTP or the transaction log.  
  * Wallet transaction log retirement plan (transaction-history retirement, then transfer-offer and buy-traffic Wallet HTTP; Development Fund rows until the separate Development Fund proposal).  
  * UI and UX designs for Tokenomics Admin and Portfolio self-featuring, consistent with shipped Wallet and Portfolio styling.  
* Digital Asset:  
  * Review and approve the technical design document.  
  * Coordinate release timing with Splice maintainers.

Committee acceptance (M1): Digital Asset has approved the technical design document, including the wallet transaction log retirement plan, the keep / move / remove matrix, the test-impact inventory and the UI and UX designs for Tokenomics Admin and Portfolio self-featuring.

### Milestone 2: Implementation and release

* Weeks: 3 \- 10  
* Summary: Deliver the Validator footprint reduction in Milestone 2, sequenced as in the approved M1 technical design: retire the Transactions page and transaction-history txLog path; migrate integration and cluster tests; remove Portfolio-covered Wallet UI and legacy transfer-offer and buy-traffic Wallet HTTP; trim and rebrand Tokenomics Admin; ship Portfolio self-featuring and complete release documentation.  
* FCS:  
  * Remove the Wallet Transactions page, txh ingestion and POST /v0/wallet/transactions; remove WalletTxLog integration tests; rewrite UserWalletStoreTest history sections.  
  * Shared ledger test utilities; migrate retained tests off WalletTestUtil HTTP; delete tests that only cover removed behaviour.  
  * Remove the Transfer, Allocations and Pre-approve Wallet UI and the HTTP that only those screens use; remove legacy transfer-offer and buy-traffic Wallet HTTP; update release notes and OpenAPI with supported alternatives.  
  * Default route to the Tokenomics Admin home; retain subscriptions, MintingDelegation (accept, reject, and cancel as the delegate), self-onboard, and Development Fund; operator documentation.  
  * Portfolio self-featuring using the wallet SDK through Wallet Gateway; publish the Portfolio image and chart; remove the Wallet self-grant control and remaining Wallet UI per the keep / move / remove matrix; user and deployment documentation.  
* Digital Asset:  
  * Build and test management, test design review, release management, release testing, release notes and migration guidance with Splice maintainers.

Committee acceptance (M2): The Wallet Transactions page and transaction-history log path are removed; nothing in the shipped bundle depends on the old transaction-history record. Integration and cluster tests on main pass without removed Wallet HTTP or storage. Transfer, allocation and preapproval journeys are documented on Portfolio; legacy transfer-offer and buy-traffic Wallet HTTP are removed with documented alternatives. Tokenomics Admin is the default admin entry and covers subscriptions, MintingDelegation (accept, reject, and cancel as the delegate), self-onboard, and Development Fund end to end. Portfolio self-featuring is released and pinned in Splice; the Wallet self-grant control is removed. Automated tests pass and operator documentation matches the shipped layout.

## Acceptance Criteria

* Design agreement: The technical design document is approved, including the wallet transaction log retirement plan and the release versions.

* Portfolio continuity: Portfolio is the documented wallet for transfers, allocations, holdings, history, preapprovals, and self-featuring.

* Transaction history removed: The Transactions page and the old history endpoint are removed. Nothing still depends on the old transaction-history record.

* Transfer-offer and buy-traffic Wallet HTTP removed: Legacy wallet-external routes are removed. Release notes and OpenAPI name the supported Portfolio and token-standard alternatives.

* Tokenomics Admin and Portfolio self-featuring: Tokenomics Admin runs subscriptions, MintingDelegation (accept, reject, and cancel as the delegate), self-onboard, and Development Fund (until the follow-on dApp grant). Portfolio self-featuring is released and the Wallet self-grant control is removed.

* Quality and documentation: Automated tests are updated and passing. Operator documentation matches what shipped.

## Funding

Total Funding Request: 2,500,000 CC

The request uses 4,895 CC per senior contributor-hour across 510.7 hours (FCS 306.4, Digital Asset 204.3) over 10 weeks. Minting is 1,500,000 CC to FCS and 1,000,000 CC to Digital Asset.

The CC per hour rate uses a reference value of USD 0.076605 per CC (CoinGecko spot, 24 November 2026). That reference is the cost basis at submission. It is not a fixed USD entitlement.

### Payment Breakdown by Milestone

| Milestone | Weeks | FCS Hours | DA Hours | FCS (CC) | DA (CC) | Total (CC) |
| :---- | :---- | ----: | ----: | ----: | ----: | ----: |
| M1 Design | 1 \- 2 | 22.2 | 5.8 | 108,680 | 28,600 | 137,280 |
| M2 Implementation and release | 3 \- 10 | 284.2 | 198.5 | 1,391,320 | 971,400 | 2,362,720 |
| **Total** |  | **306.4** | **204.3** | **1,500,000** | **1,000,000** | **2,500,000** |

Payment modalities: Minting rights go directly to Digital Asset and FCS as in the table. Each milestone is paid on Committee acceptance.

### Volatility Stipulation

This grant is denominated in fixed Canton Coin. If the timeline extends beyond 10 weeks because the Committee changes the scope, the remaining milestone is renegotiated for a significant move in the USD/CC price.

## Motivation

Portfolio already covers the main end-user wallet journeys. Shipping the default Splice Wallet UI beside it increases the Validator footprint with duplicate screens, /v0/wallet/\* endpoints, persistence including txLog, and a large integration surface through WalletTestUtil.

The Transactions page and transaction-history logging are costly in maintenance. Minimizing the Validator footprint by stripping Portfolio-covered sections from the Splice Wallet UI and retiring transaction-history storage removes duplicate surfaces once the replacements are live.

RFP 14 asks for better signing flows, reusable wallet components and application-to-wallet interactions. This is provided by Portfolio in the validator bundle, with Tokenomics Admin for retained validator workflows and ledger-backed history.

## Rationale

Portfolio and Wallet Gateway already ship in the validator bundle. This grant trims and rebrands the bundled Wallet UI as Tokenomics Admin.

| Approach | Reason declined |
| :---- | :---- |
| Keep the default Splice Wallet UI | Duplicate UI, backend and tests |
| Put all retained functions into Portfolio | Mixes operator administration with the end-user wallet |
| Remove the whole wallet txLog store in the first Milestone 2 release | Breaks transfer-offer, buy-traffic, and Development Fund coupon history before those consumers are removed |
| Rewrite each test without shared utilities | Duplicates ledger setup |

## Licensing

All code from this proposal is released in the open-source canton-network/splice and canton-network/wallet repositories under the Apache 2.0 licence.

