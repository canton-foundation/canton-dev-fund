# Canton Network Credentials Standard: finalise the CIP and implement the Canton Credential Registry

| Field | Value |
| :---- | :---- |
| Organization | PixelPlex |
| Author / Primary Contact | Eugene Birski, PixelPlex, e.birsky@pixelplex.io |
| Status | Draft |
| Created | 2026-11-18 |
| Proposal Type | RFP-aligned (includes the acceptance of, and implements, the [Canton Network Credentials Standard](https://github.com/canton-foundation/cips/pull/204)) |
| RFP / Roadmap Area | 10, Federated Canton Name Service (Governance, Identity & Network Coordination) |
| Champion | [wayne.collier@digitalasset.com](mailto:wayne.collier@digitalasset.com)  |
| Total Funding Request | 3,720,099 CC in total 3,082,749 CC to PixelPlex  637,350 CC to Digital Asset |
| Project Duration | 10 months from the later of CIP acceptance and grant approval |
| Maximum Amount | N/A |
| Maximum Duration | N/A |
| Label | TBD |

## Abstract

The [Canton Network Credentials Standard](https://github.com/canton-foundation/cips/pull/204) defines a standard way to publish and read public credentials about parties. Its main use case is service discovery: today every wallet and app keeps its own list of token registries, whereas under the standard a party publishes the URLs of its services and any wallet finds them the same way. The standard also underpins what is built on top of it, such as verified party metadata and party profiles. The standard requires the Canton Credential Registry in Splice, operated by the SVs: Daml records and a factory, SV configuration, a Scan store and APIs, and BFT reads through the Scan proxy. 

The standard also serves as the foundation for future standards for party profiles and other metadata, Canton name registries, and imports of externally issued credentials. 

This proposal funds the delivery of these Splice changes and PixelPlex's adoption work: registry discovery in the Wallet SDK, indexing in CC View and the first token registries on MainNet.

## Specification

### 1\. Objective

Deliver the Canton Credential Registry in Splice as specified in the CIP, so that any party can publish its service URLs as a public credential and any wallet or app can find them through Scan, starting with CIP-0056 token registries.

### 2\. Implementation Mechanics

PixelPlex delivers the work in four milestones.

1. Milestone 1 prepares a Canton Improvement Proposal (CIP), implements reference Daml interfaces and OpenAPI definitions, and incorporates feedback from Splice maintainers and the broader community.   
2. Milestone 2 implements the Canton Credential Registry in Splice as specified in the CIP and the [design document](https://docs.google.com/document/d/1F6kbUPBi53pF4DrNOBqj10wd0ALg-lQLyZ9hhT_6Yqg/edit?usp=sharing).  
3. Milestone 3 builds and applies the standard to build example applications in CC View and Console Wallet, following the pattern outlined in this [prototype](https://claude.ai/artifact/R95xpB3i2xNorPQ7stKiyr), which shows the proposed standard in use.  
4. Milestone 4 extends adoption beyond PixelPlex: other token registries publish their URLs on MainNet with PixelPlex's help.

Digital Asset supports each milestone as the Splice maintainer. It reviews the CIP, the registry architecture and the component designs, defines the cross-Scan, upgrade and Wallet SDK compatibility tests, integrates the contributions as they land, and coordinates the DevNet deployment, the TestNet and Splice releases, the Wallet SDK release and MainNet readiness.

### 3\. Architectural Alignment

The CIP text follows the patterns of the Token Standard (CIP-0056): Daml interfaces, a factory, and off-ledger HTTP APIs served by Scan.

The Daml code adds the registry to splice-amulet and its parameters to AmuletConfig, so the SVs change the free period and the fee by vote.

The Scan changes add a separate store for the registry, so existing Scan data is not affected, and BFT reads go through the Scan proxy.

C7 has reviewed the Daml interfaces for 7Trust and [confirmed](https://lists.sync.global/g/cip-discuss/message/931) that they meet its needs.

### 4\. Backward Compatibility

The work only adds new functionality and changes no existing API.

## Milestones and Deliverables

Milestones that deliver code are complete when the relevant code is merged into Splice main, or the repository named in the table, by the stated deadline. Milestones that rely on adoption will be complete when the specified acceptance criteria have been met. Deadlines run from the later of CIP acceptance and grant approval. If the SVs reject the CIP, milestones 2 to 4 lapse. If acceptance is delayed or the scope changes substantially, PixelPlex submits an amendment.

| Deliverables | Acceptance | Deadline |
| :---- | :---- | :---- |
| **Milestone 1: CIP Accepted** |  |  |
| 1\. Final CIP text 2\. Reference Daml interfaces and OpenAPI definitions 3\. Maintainer and community feedback addressed | The SVs accept the CIP, and it is merged into canton-foundation/cips | SV vote |
| **Milestone 2: Canton Credential Registry in Splice** |  |  |
| 1\. Daml credential records and the credential factory, including the CC burn for leases beyond the 90-day free period (1 USD per year by default, see Extended Expiration Durations in the CIP) 2\. Support for SV configuration of the free period and the fee 3\. Scan store and credential query APIs 4\. BFT reads through the Scan proxy 5\. Expiry automation: a new DsoRules choice and an SV app trigger 6\. The DSOs credential with the Canton Coin registry URLs 7\. Tests and documentation (incl. updating the [CIP-56 section on registry discovery](https://github.com/canton-foundation/cips/blob/main/cip-0056/cip-0056.md#off-ledger-api-discovery-and-access)) | Code merged into Splice main. A published load test at 10M active records and 1 update per second, with real record payloads and a cold cache, reports p99 latency for every query endpoint | \+4 months |
| **Milestone 3: Wallet SDK and CC View** |  |  |
| 1\. Runtime registry discovery in the Canton Wallet SDK 2\. Registry indexing in CC View 3\. Discovery of token registries demonstrated in Console Wallet | A released Wallet SDK version resolves registry URLs through the registry, and CC View shows the registry | \+7 months |
| **Milestone 4: Registry Adoption** |  |  |
| 1\. Onboarding guide for token registries in docs.canton.network 2\. Support for registries publishing their URLs | Three token registries, other than Canton Coin and operated independently of PixelPlex, publish their URLs on MainNet, visible through the SV-operated Scan API,  on CC View, and on one additional explorer.  | \+10 months |

## Acceptance Criteria

The Tech and Ops Committee evaluates each milestone against the Acceptance column of the milestone table. Documentation is published with each milestone.

## Funding

| Milestone | PixelPlex (CC) | Digital Asset (CC) | Total (CC) | Paid upon |
| :---- | :---- | :---- | :---- | :---- |
| 1\. CIP Accepted | 672,018 | 34,668 | 706,686 | The SVs accept the CIP |
| 2\. Canton Credential Registry in Splice | 1,765,380 | 441,345 | 2,206,726 | The code is included in a Splice release |
| 3\. Wallet SDK and CC View | 485,346 | 121,337 | 606,683 | A Wallet SDK release resolves registry URLs, and CC View shows the registry |
| 4\. Registry Adoption | 160,004 | 40,001 | 200,005 | The third independent token registry publishes its URLs on MainNet |
| Total | 3,082,749 | 637,350 | 3,720,099 |  |

The amounts are based on 2,312 hours of PixelPlex work at USD 100 per hour: 400 hours completed between 28 September and 26 November 2026, which are part of milestone 1, and 1,912 remaining hours. The proposed Digital Asset allocation equals 25% of the remaining PixelPlex fees (USD 191,200). Each USD amount is converted at the CoinGecko daily close for 1 December 2026 (UTC), 1 CC \= USD 0.074998, and each amount is rounded independently to the nearest CC.  
Minting rights for each milestone are emitted to PixelPlex and to Digital Asset in the amounts in the table.

**Volatility stipulation:** the project runs for longer than 6 months. The grant is denominated in fixed Canton Coin and is re-evaluated at the 6-month mark.

## Maintenance

The code ships with Splice releases and follows the Splice maintenance process. PixelPlex fixes defects in the delivered code for 6 months after milestone 2 and keeps the CC View integration running for 12 months after milestone 3\.

## Co-marketing

PixelPlex announces each milestone on cip-discuss and coordinates announcements with the Foundation.

## Motivation

CIP-0056 specifies registry lookup, but it was never implemented, so every new token needs a wallet update. Roadmap area 10 asks for infrastructure that helps users and applications "discover and verify parties, applications, credentials, and asset registries". Credential issuers need the same base.

## Rationale

The alternatives are per-wallet lists, which do not scale, and JSON in a paid CNS entry, which has no schema and has never been used for registry lookup. The Rationale section of the CIP covers the design choices.

## Constraints, Limitations and Out of Scope

1. Splice release timing follows the Splice release process. MainNet timing depends on SV votes on the CIP, the Daml packages and the DSO configuration.  
2. Milestone 3 depends on the Wallet SDK maintainers reviewing and releasing the change.  
3. The registry runs on one synchronizer. Multi-synchronizer support is left to a future CIP.  
4. Private credentials are out of scope, as are standards built on top of this one, such as party profiles.