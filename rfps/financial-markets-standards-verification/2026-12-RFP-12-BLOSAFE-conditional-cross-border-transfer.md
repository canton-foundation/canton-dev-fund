## Development Fund Proposal

| Field | Value |
| :---- | :---- |
| Organization | BLOSAFE |
| Author / Primary Contact | Kay Mun, Founder and CSO |
| Status | Submitted |
| Created | 2026-12-29 |
| Proposal Type | RFP-aligned |
| RFP / Roadmap Area | RFP 12, RWA Standards, area 2: Daml and Institutional RWA Workflow Standards |
| SIG Alignment | Regulatory Compliance |
| Champion | Needs Champion |
| Total Funding Request | Up to 2,200,000 CC (1,000,000 CC + 200,000 CC audit + adoption) |
| Project Duration | 6 months development, then an adoption window of up to 12 months |
| Label | regulatory-compliance |

## Abstract

When two regulated providers in different countries move a token, each must check its counterparty and its own country's rules before the transfer. The CIP-0056 token standard moves the asset but has no shared place for those checks, so each pair of providers has to build its own.

We propose an open-source Daml workflow in which a transfer settles only if both providers have approved it and both countries' rule sets pass, in the same transaction as the token movement. Country rules are replaceable packages behind one interface. A working LocalNet prototype exists. The grant would turn it into a reviewed, documented package that other providers can adopt.

## Objective

**Who has the problem.** Custodians, exchanges and payment providers that must exchange originator and beneficiary information and apply local rules before releasing a cross-border transfer.

**Evidence.**
- FATF Recommendation 16 applies to virtual asset transfers, and national implementations differ in threshold and scope.
- Korea is changing its rules now. The Financial Services Commission has [announced](https://www.korea.kr/news/policyNewsView.do?newsId=148969860) that the KRW 1,000,000 travel rule threshold will be removed. A rule that changes on a date should be a versioned input, not application code.
- BLOSAFE is a registered virtual asset provider in Korea for custody and transfer and meets this problem directly.
- We have not yet collected written demand from other providers. Milestone 1 therefore includes a published requirements review, and up to 1,000,000 CC of the request is paid only when other organizations adopt the work.

**In scope**
- A rule interface, a transfer workflow, two example rule packages, a conformance test kit and an integration guide
- Neutral JSON and CSV export of completed and closed transfers
- Support for CIP-0056 V1 allocations, and an assessed path to V2 (CIP-0112)

**Out of scope**
- Legal advice or a guarantee that any rule package satisfies a regulator
- Transport of personal data between providers. This stays off-ledger, over whichever travel rule service they use
- Identity or KYC credentials
- BLOSAFE's custody product and its patented methods

## Implementation Mechanics

The workflow has four steps, all signed on ledger:

1. **Corridor.** Two providers agree on countries, permitted instruments and the exact rule contracts that apply. Rules are fixed by contract ID, so neither side can substitute a weaker package with the same name.
2. **Request and approval.** The originating provider submits a request. The beneficiary provider confirms the counterparty and approves or rejects it.
3. **Assessment.** Both countries' rules return satisfied, not satisfied or indeterminate. Missing facts, stale valuations and expired rules are indeterminate and block settlement.
4. **Settlement.** The rules are evaluated again, the CIP-0056 allocation is compared with the approved terms, the instrument admin's signature is checked, and the transfer executes. Any failure rolls back everything.

Personal data is not stored on ledger. Contracts hold random UUID references, purpose codes and each provider's signed statements. The ledger records who made a statement; it cannot prove that the statement is true.

**Current state.** The [prototype](https://github.com/mkgkamz-art/canton-cross-border-transfer) is public under Apache-2.0. It was built with Daml SDK 3.7.7 and uses synthetic data. It has 35 Daml Script tests covering completion, rejection, expiry, unauthorised access, forged tokens and records, and visibility, plus 8 end-to-end tests against a local Canton node. It has not been run on DevNet, TestNet or MainNet, and it has had no external audit.

## Architectural Alignment

- Uses the CIP-0056 `Allocation`, `AllocationRequest` and `AllocationFactory` interfaces, so it works with existing tokens and wallets without changing them.
- Uses Canton sub-transaction privacy. The instrument admin sees the two providers and the amount, but not customer references, purpose or assessment results.
- Requires no change to Splice, the Canton protocol or validator configuration.

**Relation to other work**

| Work | Difference |
| :---- | :---- |
| Token Standard V2 (approved) | Defines asset movement. We define the conditions checked before it, and plan to support it. |
| Private Eligibility Credentials (#969) and Canton Network Credential Standard (#1337) | They establish facts about a party. Our rules could consume such credentials as inputs. |
| Treasury Policy Module (#1117) | Controls spending inside one organization. We coordinate two providers under two sets of national rules. |

## Backward Compatibility

No backward compatibility impact. The packages are new and optional.

## Milestones and Deliverables

### Milestone 1: Public specification and release candidate

- **Delivery:** month 3
- **Funding:** 500,000 CC
- Apache-2.0 repository with the Daml packages, tests and documentation
- Interface specification and a published requirements review with feedback from the Regulatory Compliance SIG and at least two providers other than BLOSAFE
- Threat model and a measured traffic cost per transfer on a public Canton network

### Milestone 2: Conformance kit and security review

- **Delivery:** month 6
- **Funding:** 500,000 CC, plus up to 200,000 CC for the audit
- Conformance tests that any country rule package or CIP-0056 token can run
- A second country rule package based on a real jurisdiction, with its public sources listed
- Independent review of the Daml packages, with the report and the fixes published
- Written assessment of V2 support, with an implementation if V2 interfaces are stable on MainNet

### Milestone 3: Adoption

- **Delivery:** up to 12 months after Milestone 2 is accepted
- **Funding:** 100,000 CC for each external organization that adopts the packages, up to 10 organizations
- Integration guide, example connector and direct integration support

## Acceptance Criteria

- **Milestone 1:** a third party can build the repository and pass all tests from the public instructions. Review feedback and its resolution are public.
- **Milestone 2:** no unresolved high or critical finding in the independent review. The conformance kit passes for both rule packages and rejects a deliberately faulty one.
- **Milestone 3:** an organization counts once it has completed a production transfer on MainNet using the packages, and has confirmed this in a public repository or on this pull request. It gives reviewers the ledger update ID. BLOSAFE and its affiliates do not count.

## Funding

**Total Funding Request:** up to 2,200,000 CC

| Milestone | Payment | Covers |
| :---- | :---- | :---- |
| Milestone 1 | 500,000 CC | Specification, hardening, documentation, requirements review |
| Milestone 2 | 700,000 CC | 500,000 CC for the conformance kit and second rule package, and up to 200,000 CC for the independent audit |
| Milestone 3 | 1,000,000 CC | Maximum: 100,000 CC per external organization, up to 10 |

Audit funding is separate from development. It is paid at cost against a quote approved by the committee, and any unused part is not claimed. If no organization adopts the packages, nothing is paid for Milestone 3. BLOSAFE pays its own validator, traffic and legal costs.

**Volatility stipulation.** The grant is denominated in fixed Canton Coin and will require a re-evaluation at the 9-month mark. If the committee requests scope changes that extend the timeline, the remaining milestones must be renegotiated to account for significant USD/CC price volatility.

## Maintenance

BLOSAFE will maintain the packages for 12 months after Milestone 2 at no extra cost: compatibility with supported Splice releases, security fixes and issue triage. Country rule packages belong to their publishers. If BLOSAFE stops maintaining the repository, it will offer it to the Foundation or another maintainer.

## Team

BLOSAFE operates ROBIT Enterprise Custody, in production since June 2025, with policy-based approvals, segregated client wallets and travel rule controls. It is registered with the Korea Financial Intelligence Unit for custody and transfer, and holds ISMS certification. BLOSAFE is new to Canton: this prototype is its first Daml project, which is why an independent review is part of Milestone 2.

## Risks

| Risk | Response |
| :---- | :---- |
| Providers settle outside the workflow | The workflow governs only transfers that use it. The guide states this limit clearly. |
| Rules are wrong or out of date | Packages carry a version, validity dates and sources. Expired packages block settlement. Users need their own legal review. |
| Traffic cost is too high for small transfers | Cost is measured and published in Milestone 1, before further funding is released. |
| Facts change between approval and settlement | Rules are evaluated again at settlement, but provider statements are not refreshed. Milestone 1 will specify re-confirmation. |

## License and Patents

Software is released under Apache-2.0 and documentation under CC0-1.0. BLOSAFE holds Korean patents 10-2998714 and 10-3038251, respectively on risk-based dynamic transaction approval and on relocation of MPC key shares. The deliverables contain no risk scoring, dynamic approval routing or key share management, and need none of these to work.
