## Development Fund Proposal: Token Package Discovery, Package Lists in CIP #168

| Field | Value |
| --- | --- |
| Organization | PixelPlex Inc. |
| Author / Primary Contact | Eugene Birski (e.birsky@pixelplex.io); author Uladzislaŭ Dzemidovich |
| Status | Draft |
| Champion | Needs Champion |
| Proposal Type | Individual initiative |
| RFP / Roadmap Area | N/A |
| Label | dar-app-management |
| Dev Fund PR | [#1116](https://github.com/canton-foundation/canton-dev-fund/pull/1116) |
| CIP Reference | [Package Lists and Audit Attestations for Daml Applications, CIP PR #168](https://github.com/canton-foundation/cips/pull/168), section Package Lists; formerly [Token Package Discovery, CIP PR #305](https://github.com/canton-foundation/cips/pull/305) |
| Related Dev Fund | [App Metadata & Deployment Standardization, Dev Fund #606](https://github.com/canton-foundation/canton-dev-fund/pull/606) |
| Total Funding Request | 2,196,000 CC |
| Project Duration | 9 months |
| Created | 2026-10-14 |

---

## Abstract

Integrators of CIP-0056 and CIP-0112 tokens get packages and upgrade announcements by direct message from each issuer. With the package lists of CIP #168, the admin of a token publishes the package ids the token needs and where to download the `.dar` files, and a registry implementation used by many tokens publishes its packages once. This grant funds the package list part of CIP #168 through review, a publisher tool, a client library, and a conformance checker, so that integrators install and upgrade tokens from the published lists.

---

## Motivation

PixelPlex integrates CIP-0056 and CIP-0112 tokens in CC View and Console Wallet. For each token and each upgrade, the `.dar` files arrive from the issuer in direct messages, and the package ids are checked by hand. Every wallet, exchange, custody backend, and explorer that integrates these tokens repeats the same work. Token issuers carry the same cost from their side, as noted in a [comment on CIP PR #277](https://github.com/canton-foundation/cips/pull/277#issuecomment-6919593270). Many tokens run on the same registry implementation, so each of its releases has to reach every integrator through every issuer that uses it.

Network participants on both sides support the work. BitSafe, which issues CBTC and other assets on a shared registry, supported it in the [cip-discuss thread](https://lists.sync.global/g/cip-discuss/topic/cip_proposal_token_package/122515527), and its feedback led to package providers. otcDigital, which builds a marketplace for tokenised assets and settlement, supported it in the [same thread](https://lists.sync.global/g/cip-discuss/message/945) as an integrator that has to follow the packages of many issuers. They are the first candidates for Milestone 3, BitSafe as an issuer and package provider and otcDigital as an integrator. PixelPlex adds support to CC View, its Canton explorer and indexer, and to Console Wallet outside this grant, and these do not count towards Milestone 3. A [Daml Package Registry (Dev Fund #533)](https://github.com/canton-foundation/canton-dev-fund/pull/533) of Obsidian Systems can serve the `.dar` files of a list.

---

## Related Work

### From CIP #305 to CIP #168

This proposal was first written for a separate CIP, [Token Package Discovery (CIP PR #305)](https://github.com/canton-foundation/cips/pull/305), which published token packages as claims in the Canton Credential Registry. After review with Digital Asset, the package list format of #305 moved into CIP #168, which already covers how node operators decide which packages to vet, so that packages have one standard instead of two. #305 is superseded. In #168 the lists cover any Daml app, and for a token the app instance party is the instrument admin and the subject is the instrument id. The lists are now files in the publisher's Git repository, found through one claim `cip-xxxx/package-list`, instead of numbered claim parts.

### Dev Fund #606

[Dev Fund #606](https://github.com/canton-foundation/canton-dev-fund/pull/606) funds the schema and audit attestations of CIP #168, Daml-LF inspection, and the node operator tooling that plans and applies uploads and vetting. It was approved before the merge and has no budget for package lists, so this proposal funds them with its own milestones and budget, as agreed with the Canton Foundation. The #606 operator tooling reads the lists through the client library of this grant, and no deliverable of this grant duplicates a #606 milestone.

---

## Specification

### 1. Objective

Remove per-integration `.dar` exchange between token issuers or app providers and integrators.

### 2. Implementation Mechanics

The Package Lists section of [CIP #168](https://github.com/canton-foundation/cips/pull/168) specifies the claim, the list file, package providers, announced changes, and how a client reads a list. The grant delivers:

| Component | Description | Technology |
| --- | --- | --- |
| Specification | The package list part of CIP #168, its JSON Schemas and examples, taken through review until the CIP editors confirm that CIP #168 is ready for the Super Validator vote | Markdown, JSON Schema |
| Publisher tool | Builds a package list file from a set of `.dar` files for an app instance party or a package provider, with subjects such as instrument ids and a reference to a package provider. Validates it against the schema, commits it to the publisher's repository, announces changes as lists with `valid_from`, removes lists once they are superseded, and publishes or updates the `cip-xxxx/package-list` claim through the Credential Registry Publication API, with support for external signing | TypeScript |
| Client library | Looks up the claim with BFT reads, or takes the location from configuration where no registry runs. Fetches the branch, checks that it descends from the commit read before, picks the effective list for a subject and time, follows a reference to a package provider, downloads the `.dar` files from the OCI repository or URL template, recomputes the package ids, and reports announced changes. Language-neutral test vectors cover overlapping and future lists, cancelled announcements, subject fallback, provider references, rewritten branch history, and `.dar` files that lack the package they were fetched for | TypeScript, JSON |
| Conformance checker | Checks that the claim and list file of a publisher match their schemas, that its branch history was not rewritten, that a referenced provider's list exists, that no package name comes from both the publisher's and the provider's list, and that every listed package is served from the `dar_source` in a `.dar` that contains it | TypeScript, runnable in CI |
| Documentation | Guides for token issuers, package providers, and integrators, with DevNet examples | Markdown |

### 3. Architectural Alignment

- **[Canton Network Credentials CIP](https://github.com/canton-foundation/cips/pull/204).** A package list is found through one self-published credential, looked up with BFT reads.
- **CIP-0056 and CIP-0112.** A token on either version is found by its `instrumentAdmin` and `InstrumentId.id`, which every holding carries.

### 4. Backward Compatibility

*No backward compatibility impact.*

---

## Milestones and Deliverables

| Milestone | Committed date | Deliverables | Acceptance |
| --- | --- | --- | --- |
| M1: CIP #168 Finalisation | Within 1 month of approval | The package list format of CIP #305 merged into CIP #168 as files in Git behind one credential claim, with JSON Schemas, examples, and tests. Reviewer comments on the package list part resolved or answered, and the CIP editors' confirmation that CIP #168 is ready for the Super Validator vote. | The merged package list part of CIP #168 and the CIP editors' confirmation are linked in the milestone report. |
| M2: Specification and Tooling | Within 4 months after M1 | Publisher tool, client library, and conformance checker released under Apache-2.0. A DevNet demonstration in which a token issuer publishes the package list of an instrument that refers to a package provider, a separate client node installs and checks it, and the client then moves to a change announced with `valid_from` at its time. | A Committee reviewer reproduces the DevNet demonstration from the published instructions without PixelPlex assistance. |
| M3: MainNet Adoption and Support | Within 4 months after M2, subject to the availability of the Canton Credential Registry on MainNet | At least 2 independent token issuers or package providers publish package lists on MainNet, listed in the milestone report by publisher party and, for tokens, by `(instrumentAdmin, instrumentId)`. At least 2 independent integrators, other than those publishers, confirm in writing that they install those packages from the published lists. Until the milestone closes, PixelPlex triages issues within 5 business days, fixes issues the adopters find, and keeps the tools compatible with new Canton and Splice releases. | A public conformance-checker run passes for each listed publisher, and the public issue tracker shows every issue triaged within 5 business days. A publisher or integrator counts as independent when PixelPlex neither owns it nor builds its integration, and one that also counts for Milestone 3 of #606 counts here for its package list only. |

---

## Acceptance Criteria

The Tech & Ops Committee will evaluate completion based on:

- Deliverables completed as specified for each milestone
- Demonstrated functionality or operational readiness
- Documentation and knowledge transfer provided
- Alignment with stated value metrics

---

## Funding

### Payment Breakdown by Milestone

| Milestone | Amount (CC) | Duration | Paid upon |
| --- | --- | --- | --- |
| M1: CIP #168 Finalisation | 270,000 | 1 month | Committee acceptance of M1 |
| M2: Specification and Tooling | 1,221,000 | 4 months | Committee acceptance of M2 |
| M3: MainNet Adoption and Support | 705,000 | 4 months | Committee acceptance of M3 |
| **Total** | **2,196,000** | **9 months** | |

The amounts include the package list part of CIP #168 and its review, specification coordination, software engineering, automated testing, documentation, and integration support and maintenance during adoption.

### Volatility Stipulation

The project runs longer than 6 months. The grant is denominated in fixed Canton Coin and will require a re-evaluation at the 6-month mark.

---

## Maintenance

After Milestone 3, PixelPlex keeps maintaining the publisher tool, client library, and conformance checker while CC View and Console Wallet use them. The code is public, so another maintainer can take over.

---

## Co-Marketing

- A technical post at Milestone 2 explaining package lists and the client flow for integrator engineers.
- A joint announcement with the Foundation at Milestone 3, naming the adopters who agree to be named.

---

## Rationale

The design of package lists is explained in the Rationale of CIP #168. A separate grant leaves the scope and milestones of #606 unchanged, and lets the Committee judge the package list work on its own adoption.

---

## Constraints, Limitations and Out of Scope

- **Dependency on the Credentials CIP.** Milestone 3 needs the Canton Credential Registry on MainNet. If the registry is not on MainNet within 6 months after Milestone 2, the Committee may accept Milestone 3 on TestNet. Milestone 2 does not wait for the registry, since a client can take the location of a list from its configuration, but the DevNet demonstration uses the registry if it runs there by then. The deliverables depend on these parts of the Credentials CIP: self-published credentials, the Credential Lookup API with `effectiveOnly`, BFT reads, last-write-wins ordering, and `CredentialFactory_UpdateCredentials`. PixelPlex updates the tools for a change to any of them before Milestone 2 closes. Other changes to the Credentials CIP do not affect this grant.
- **DAR distribution.** Digital Asset presented its view on DAR distribution to the Tech & Ops Committee on 2026-11-25. In CIP #168, only `dar_source` depends on how `.dar` files are distributed. PixelPlex will join any resulting special interest group.
- **CIP editors.** Milestone 1 depends on the CIP editors confirming that CIP #168 is ready for the Super Validator vote, which PixelPlex does not control.
- **Out of scope.** Public data about token supply, holders, and transfers is covered by the separate [Token Registry Public Reads CIP (CIP PR #313)](https://github.com/canton-foundation/cips/pull/313).
