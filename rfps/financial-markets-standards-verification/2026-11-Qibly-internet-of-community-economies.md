# Qibly × Canton: Building the Internet of Community Economies

**Interconnected communities. Privacy-preserving commerce. Programmable shared prosperity.**

| Field | Details |
| --- | --- |
| Applicant | Sudox Labs LLC (Qibly) |
| Author / primary contact | Langston Hues — [@hues4x](https://github.com/hues4x) |
| Status | Submitted for consideration |
| Champion | Needs Champion |
| Proposal classification | RFP-aligned proposal |
| RFP / roadmap area | #13 — Payments and DeFi; Financial Markets, Standards & Verification |
| Suggested review area | dApp Integration; input from relevant financial workflow and token standards specialists |
| Funding requested | 350,000 CC (approximately US$25,000 at the planning rate; actual value varies) |
| Duration | 90 days from agreed commencement |
| Proposed license | Apache-2.0 for new grant-funded code and documentation, subject to third-party licenses |
| Website | https://qibly.xyz |
| Existing product repository | https://github.com/hues4x/qibly |

## 1. Vision and objective

The internet connected people. Social media connected communities. Qibly aims to connect community economies.

Communities already generate economic value through relationships, trust, education, events and commerce. Yet the organizations that create these opportunities often depend on donations, sponsorships or the personal resources of their founders. Existing commerce platforms generally treat communities as audiences rather than direct economic beneficiaries.

Qibly is building The Community Economy: a platform where independent communities can organize, learn, trade and collaborate while retaining a configurable share of the economic activity they enable. Our long-term vision is an interconnected network of financially sustainable communities, each with its own identity, economic relationships and treasury.

Canton offers a compelling opportunity to test how privacy-aware financial infrastructure can support this vision. We propose an open-source community-commerce reference implementation that composes existing Canton payment, wallet and settlement tools with explicit community revenue-sharing policies. The grant will demonstrate how independent communities can trade with one another and share value without surrendering their autonomy or requiring a new speculative token.

The 90-day objective is a reproducible, test-environment implementation, not a claim that a global network of community economies already exists or that production financial deployment is ready.

## 2. What this looks like in practice

Consider two independent communities: an education network and an entrepreneur network. The entrepreneur network publishes a workshop that the education network chooses to make discoverable to its members. A member purchases access through a compatible checkout. The merchant receives the agreed proceeds; the originating community and, where explicitly agreed, the referring community receive their agreed contributions; and the application receives its disclosed service fee.

For a 100-unit payment, an illustrative allocation might be 90 to the merchant, 3 to the originating community, 2 to the referring community and 5 to the platform. These figures are examples, not mandatory fees. All parties must agree to the applicable policies before settlement. No referral contribution is collected by default or without authorization.

A community could use its received assets to support education, local initiatives or other member-approved purposes under its own governance arrangements. Qibly does not create wealth by issuing tokens: contributions derive from actual economic activity. Community treasury balances are not custodial Qibly user balances.

The same reusable pattern could serve creator networks, professional associations, marketplaces, educational platforms, diaspora communities and other membership-based applications on Canton.

## 3. Ecosystem need and differentiation

Canton already has substantial investment in financial infrastructure. The objective here is to demonstrate a distinct application-level workflow using that infrastructure, not to rebuild wallet connectivity, token standards, payment requests or settlement engines.

The specific hypothesis to validate is that independent community operators and application developers need reusable, auditable rules for cross-community revenue attribution, consent and allocation. The public reference will model the relationship between an order, its originating community, any authorized referring community, the merchant and the application provider; it will compose approved allocation rules with existing settlement components.

| Existing initiative | Proposed relationship |
| --- | --- |
| [Payvol / Cayvox](https://cayvox.com/) | Evaluate existing payment requests, routing and reconciliation components; reuse compatible interfaces rather than creating another general payment SDK. |
| [PartyLayer](https://github.com/PartyLayer/PartyLayer) | Evaluate existing wallet connectivity and signing workflows; no new wallet product. |
| [OpenZeppelin Canton settlement](https://docs.openzeppelin.com/canton/settlement) | Evaluate existing atomic settlement and Token Standard V2 interfaces; reuse where appropriate. The documented implementation is experimental and not production-audited. |
| [Canton Payment Streams](https://github.com/canton-foundation/canton-dev-fund/pull/94) | Assess recurring-payment compatibility as future work; no duplicate streaming implementation in this grant. |

We have not established compatibility, formal partnerships or independent developer demand with these teams. Before accepting an award, we will seek SIG feedback and evidence of external interest. Milestone 1 will publish a capability comparison and obtain reviewer agreement on the remaining gap. If an existing tool already provides a proposed capability, we will reuse it or narrow the deliverable with reviewers rather than fund duplicate code.

## 4. Technical scope and architectural alignment

The project comprises three public, independently usable components and a reference demonstration:

- **Community commerce policy model:** Daml reference workflows and a TypeScript policy helper for identifying eligible orders, originating communities, optional referring communities, recipients and agreed allocations. Policies are versioned; a buyer authorizes a specific allocation and total. Changes require renewed authorization. Amounts use exact arithmetic and deterministic rounding; allocations must conserve the payment total.
- **Cross-community settlement composition:** Integrate supported Canton token, wallet and settlement interfaces, evaluating CIP-0056, the applicable CIP-0112 revision, existing OpenZeppelin primitives and compatible payment tooling. Demonstrate a multi-recipient transfer that commits all approved legs or none. Reject unsupported or non-atomic paths; no custom ledger, token, bridge or settlement engine.
- **Privacy-aware attribution and reconciliation:** Provide authorized views of contributions, receipts and reconciliation records, including documented visibility rules for buyers, merchants, community administrators and the application. Community identifiers and sensitive order data are minimized. No claim of universal anonymity or blanket privacy from transaction participants.
- **Two reference experiences:** A standalone sample that demonstrates commerce between two independently configured communities without a Qibly account; and a focused Qibly adapter demonstrating the same pattern within an existing community marketplace or course checkout.

Example flow:

```text
Community A publishes an offer / Community B elects to discover it
        ↓
Buyer selects offer → agreed, versioned allocation policy
        ↓
Existing Canton wallet / authorization interface
        ↓
Supported Canton settlement primitive (atomic transfer legs)
        ↓
Merchant + authorized community beneficiaries + platform
        ↓
Role-scoped receipts and reconciliation
```

The implementation will start in a reproducible local Canton environment and demonstrate in a shared development/test environment if access and supported registry interfaces permit. Daml versions, package IDs, registry choices and wallet interfaces will be pinned and documented at the design milestone. Qibly will not hold customer signing keys or intermediate customer funds in this reference flow. Any future production deployment would require separate review and appropriate regulated service providers where necessary.

Out of scope: general marketplace development, paid consumer acquisition, proprietary product expansion, a custom wallet, token issuance, lending, liquidity mining, live cross-border payment services, and a production audit or guarantee of production readiness.

## 5. Deliverables, milestones and acceptance criteria

| Milestone | Schedule | Funding (CC) | Verifiable acceptance criteria |
| --- | --- | ---: | --- |
| M1 — Validate the use case and architecture | Days 1–14 | 70,000 | Publish existing-tool comparison, policy and privacy design, dependency/version matrix, local setup, and a minimal settlement feasibility demonstration. Document at least two external developer feedback conversations and reviewer agreement on non-duplicative scope. |
| M2 — Community policy and settlement composition | Days 15–45 | 105,000 | Publish Daml/TypeScript source and automated tests for same-community and cross-community allocation, consent, invalid shares, rounding, unauthorized action, insufficient funds, expired/replayed orders, failed settlement and rollback. Show value conservation and no partial transfer on failure. |
| M3 — Interconnected community reference experiences | Days 46–70 | 105,000 | Publish standalone two-community demo, Qibly reference adapter, integration guide and test fixtures. Demonstrate at least 100 successful test settlements including at least 25 cross-community orders, with reconciliation evidence. Document supported dependencies and failure handling. |
| M4 — Validation, security and public release | Days 71–90 | 70,000 | Public tagged release, CI results, threat model, party-visibility matrix, security review and remediation report (not an independent audit), reproducible quickstart and maintenance plan. Target three community pilot groups, 30 volunteer testers and at least one independent developer reproducing the example with documented feedback. |
| **Total** | **90 days** | **350,000** | |

The 100 settlements are test transactions and may include automated runs; they are not paid purchases or evidence of live demand. The pilot and independent developer targets are proposed, not secured commitments. We will seek confirmation before finalizing the award. Any necessary changes to acceptance criteria or scope require reviewer agreement. Payments are requested after each accepted milestone, consistent with Development Fund rules.

## 6. Budget

| Workstream | CC |
| --- | ---: |
| Ecosystem validation, dependency evaluation and design | 50,000 |
| Community policy workflows and settlement composition | 120,000 |
| Standalone reference demo and Qibly adapter | 85,000 |
| Automated tests, privacy and security review | 55,000 |
| Documentation, technical validation and release | 40,000 |
| **Total** | **350,000** |

The budget funds engineering and public ecosystem deliverables, not general operating costs or paid marketing. The first milestone is intentionally short to reduce the initial financing burden. The scope and available engineering resources will be confirmed before commencement; the CC-denominated award is subject to price volatility.

## 7. Adoption and distribution

Qibly has a functioning early-stage application built with React, TypeScript, Vite, Supabase and PostgreSQL. It has approximately 30 active early-stage users and is pre-revenue. The founding team's community-building experience provides an identified initial use case for this technical work.

Our broader existing ecosystem of 30,000+ people is a prospective migration audience. Bali Quick Talk, with over one million social media followers, and approximately ten other community and creator networks represent prospective distribution relationships, with potential reach into the millions. These are not current Qibly user counts, confirmed pilot commitments or existing Canton users. We do not project their conversion into transaction volume for the purposes of this grant.

The initial adoption plan is to recruit three consenting community groups from existing relationships, seek feedback from the relevant Canton SIG and maintainers, and invite at least one unaffiliated developer to reproduce the public example. Publish an anonymized pilot report that distinguishes automated tests, human-led test activity and independent developer reuse.

For Canton, success means an additional documented financial workflow, evidence that existing Canton tooling can support it, and an independently reusable reference for community-oriented applications. Production adoption and transaction revenue are longer-term goals, dependent on legal, technical and commercial readiness.

## 8. Team and execution

- **Langston Hues — Founder and Product Lead:** project coordination, community relationships, product architecture, pilot management and reporting. Founder of Muslims in Bali and software developer.
- **Zulqarnain — Full-Stack Developer:** application integration, policy helpers, backend and reconciliation workflows, automated testing.
- **Stephen Onoja — Full-Stack & Web3 Developer:** Daml/Canton onboarding, settlement composition, wallet integration and blockchain security testing.

Qibly operates through an established US business entity with banking and conventional payment processing. We have not yet deployed on Canton. The first milestone includes Canton-specific engineering onboarding and technical feasibility review. Team capacity and Daml responsibilities will be confirmed before accepting an award.

## 9. Open-source commitments and sustainability

All newly funded reusable policies, adapters, standalone demo code, relevant reference integration code, tests and documentation will be published in a public repository under Apache-2.0 where compatible with upstream licenses. Existing third-party code retains its respective license. Unrelated proprietary Qibly features are outside the grant.

We propose at least six months of maintenance after delivery, including issue triage, reproducibility fixes and compatibility updates where feasible. Qibly's commercial model provides a reason to maintain the integration: platform fees on eligible commerce, marketplace listing fees and optional premium features. Communities configure their own treasury contributions on eligible in-platform transactions, irrespective of supported payment method; direct in-person cash exchanges are not processed and do not generate a sale-based contribution. Applicable listing fees may still contribute. There is no requirement for a native Qibly token or prepaid custodial balance.

The public reference can be used independently of Qibly's commercial product and without a Qibly subscription.

## 10. Legal, security and funding boundaries

- Test-only scope: users in Indonesia will participate only using test assets without monetary value. Future production payments would be limited to legally permitted jurisdictions after legal, security and operational review. This proposal does not authorize crypto payments in Indonesia.
- Explicit authorization: no undisclosed beneficiary, retroactive policy change or transfer without required authority. Privacy and failure paths will be tested and limitations documented.
- Dependencies: use supported versions where possible; if experimental interfaces or test access prevent a planned workflow, agree a revised design with reviewers rather than represent a simulation as working production settlement.
- Other grants: Qibly is separately exploring Palladium Labs funding for provider-specific settlement integration and a controlled pilot, as well as other ecosystem grants. This Foundation request concerns provider-neutral, Canton-specific public community commerce workflows and cross-community attribution. Potential overlap in prior draft scopes will be disclosed to both funders before accepting awards. Shared engineering and pilot costs will be allocated once only, with separate records and revised budgets where necessary. No duplicate reimbursement.

## 11. Request to the Canton ecosystem

We welcome technical feedback and help identifying a Tech & Ops Champion. In particular, we would value guidance from teams building payment requests, wallet connections, token standards and settlement components on whether this community revenue-attribution workflow fills a genuine gap.

Canton has invested in the infrastructure that enables institutions and applications to exchange value. Qibly wants to help demonstrate how that infrastructure can also connect independent communities and turn everyday economic participation into collective prosperity.

**Qibly — The Community Economy. Build better, together.**

## References and project links

- [Canton Development Fund and submission guidance](https://github.com/canton-foundation/canton-dev-fund)
- [2026–2028 roadmap and RFP #13](https://github.com/canton-foundation/canton-dev-fund/blob/main/2026-2028-strategic-roadmap.md)
- [Canton token standards / CIPs](https://github.com/canton-foundation/cips)
- [OpenZeppelin Canton settlement](https://docs.openzeppelin.com/canton/settlement)
- [Cayvox](https://cayvox.com/) and [PartyLayer](https://github.com/PartyLayer/PartyLayer)
- [Canton Payment Streams proposal](https://github.com/canton-foundation/canton-dev-fund/pull/94)
- [Qibly website](https://qibly.xyz) · [GitHub](https://github.com/hues4x/qibly) · [Project overview](https://www.qibly.xyz/docs/qibly-overview.pdf) · [X](https://x.com/qiblyxyz)
