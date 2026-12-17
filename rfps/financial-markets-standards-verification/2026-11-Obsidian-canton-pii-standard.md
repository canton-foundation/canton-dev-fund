# Canton Encrypted Data Standard

## Development Fund Proposal

**Organization:** Obsidian Systems  
**Author / Primary Contact:** Ryan Trinkle, Obsidian Systems, ryan.trinkle@obsidian.systems  
**Status:** Submitted  
**Created:** 2026-11-30  
**Proposal Type:** RFP-aligned  
**RFP / Roadmap Area:** RFP #12.2 Daml and Institutional RWA Workflow Standards (primary). RFP #12.1 Identity, Credentials and KYC Standards for RWA Workflows (secondary).  
**Champion:** Needs Champion  
**Total Funding Request:** 12,000,000 CC  
**Project Duration:** 8-month build. Gates pay when reached.  
**Label:** regulatory-compliance  
**Implements:** Phase 1 of a two-proposal sequence. CIP drafted in M2a, voted in M3.

---

## Abstract

A major driver of Canton Network adoption by large institutions is the desire to have a single system-of-record that spans multiple entities, without needing any entity to give up its autonomy or independent auditability. This drives substantial cost savings in the back office and in information technology. However, currently, workflows that include regulated Personally Identifiable Information (PII) must store that information on separate, certified systems, with separate controls. In these cases, while Canton can serve as the single system-of-record for certain information, its deployment necessitates a second system and a costly integration between the two; moreover, PII systems are typically not designed for trustless multi-enterprise use, so they  do not straightforwardly ride along with a Canton deployment. The cost of dealing with this second system greatly undermines the cost savings and amplifies the risk of adopting Canton for workflows that include PII. Obsidian has received feedback that this is one of the major blockers to Canton deployment at several major financial institutions.

This proposal funds the creation of a Canton Encrypted Data Standard: an open specification, a Daml library, and a reference implementation Key Node that can be conveniently deployed in parallel to a Participant Node. These combine to allow an institution to treat the combined Participant Node and Key Node system as a single system-of-record for Daml smart contracts that include both PII and non-PII data, while complying with the institution's PII handling requirements. The standard covers any contract data encrypted beyond the validators and decrypted by each organization's Key Node. PII is the motivating case. Personal data stays in the contract as ciphertext; keys stay with each organization; erasure is an on-ledger protocol with attestations from every stakeholder. Each validator attests on the ledger once it prunes the ciphertext. Developers declare which data is encrypted as part of their Daml code, and the Key Node ensures that it is handled appropriately.

Beyond the creation of the artifacts listed above, this proposal's incentives key off of critical adoption milestones: approval of the standard, auditing and certification of the code, and real-world production use.

The request is 12,000,000 CC: 5,250,000 CC for the artifact milestones over an 8-month build, 600,000 CC for maintenance, and up to 6,150,000 CC paid at gates M3, M4 and M5, targeted within 26 months of start. A Phase 2 proposal (ZK selective disclosure, credential-schema integration, and a network attestation program) follows approval of the standard.

## Motivation

The 2026 to 2028 Roadmap targets cash, fixed income and equities. Each workflow carries personal data such as beneficiary names, accreditation, KYC status, residency and authority to act. Each adopting institution builds its own PII handling today. That work repeats at every adopter, keeps data in silos and limits composability.

**No shared answer to erasure.** No Canton mechanism lets an organization demand and verify a counterparty's pruning, key destruction or copy management. Each issuer's counsel builds a GDPR Article 17 answer from zero.

**A second system of record.** The usual workaround is an off-ledger vault with on-ledger tokens. It brings back reconciliation, availability gaps and non-atomic writes. Two applications cannot share a beneficiary record.

**Hosted validators see plaintext.** RFP #1 asks for frictionless party hosting. A hosted Participant Node holds every stakeholder contract in plaintext. The hosting provider becomes a processor of the tenant's customer data.

**Regulatory guidance has hardened.** The EDPB adopted the final Guidelines 02/2025 on blockchain on 7 July 2026. They treat encrypted and hashed data as personal data and prefer permissioned architectures. Canton fits that guidance once the ecosystem documents one pattern for every application.

**Ecosystem share.** Any application that names a natural person as a counterparty, beneficiary, investor or signatory is in scope.

## RFP Alignment

| **RFP item** | **Phase 1 response** |
| :---- | :---- |
| 12.1 "provider-neutral standards" that "allow a credential issued or verified by one provider to be recognized by other Canton applications" | A KeyGrant lets a second application read a credential without collecting it again. A KeyGrant is a Daml contract. Through it, the issuer gives one other organization the key to a credential's PII fields. |
| 12.1 Canton's privacy model and open standards | The package, Key Node and suite are Apache-2.0 with no hosted service. Phase 2 adds ZK selective disclosure on the same key model. |
| 12.2 Asset metadata, integration mappings and conformance tests | CIP-0056 and CIP-0112 registry and holding views carry PII beneficiary, holder and signatory fields with no token-interface change. The key-management backends are the integration mappings. The suite is the conformance test. |

## Specification

### Objective

Any two organizations on the Canton ledger can exchange a Daml contract holding encrypted data under one documented pattern. It covers confidentiality, erasure, pruning attestation, residency and hosted-operator exposure. The developer declares encrypted field types and changes no other application code.

### Implementation Mechanics

| **Requirement** | **Phase 1 treatment** |
| :---- | :---- |
| Field-level encryption, ledger as system of record | An Encrypted data type, parameterized on the type of the encrypted data, stores ciphertext and its wrapped data key. A data key is an AES-256 key that encrypts one value. A subject key, one per controller and data subject, wraps the data key. Wrapping means the subject key encrypts the data key. |
| Keys stay with the owner and its jurisdiction | Each organization's Key Node runs in its own trust domain and wraps subject keys in its own key-management system. The Participant Node and PQS hold no plaintext of encrypted fields. |
| Cross-organization reads | A KeyGrant shares one subject key with one recipient. |
| Residue unrecoverable before pruning | A prekey is a one-time public key. The Key Node deletes its private half after use. Each Key Node publishes prekeys in batches. The sender's Key Node wraps the subject key to a recipient prekey. The recipient's Key Node unwraps it. The grant on the ledger cannot be reopened. |
| Erasure with evidence from every stakeholder | An erasure contract on the ledger asks each grantee to erase. Each grantee's Key Node destroys its keys and records an acknowledgment. A legal hold such as AML record retention defers destruction with an on-ledger reason code. |
| Pruning attested by each validator | After erasure, the controller archives the contracts and requests their pruning. Each stakeholder's Key Node reads its Participant Node's latest pruned offset through the Ledger API. Once that offset passes the archival, the Key Node records a pruning attestation on the ledger. This works for any archived contract. |
| Equality without plaintext | An EncryptedEq data type analogous to the Encrypted data type stores an HMAC for one controller, field and purpose. Two contracts match equal values without revealing them. Sanctions-matching and deduplication hashes cannot be joined with each other. Low-entropy fields such as birth dates are excluded because a key holder could hash every candidate. |
| Post-quantum safety | Hybrid X25519 and ML-KEM wrap keys. AES-256-GCM encrypts data. |
| No developer overhead | A post-processor over dpm codegen gives TypeScript and Java Plain or Redacted types. Off-ledger application components read plaintext through the Key Node's Ledger API endpoint when policy permits. |

### Legal Defensibility

The EDPB accepts encryption under a destroyable off-chain key or a keyed hash with an off-chain secret. It does so where on-chain storage is unavoidable and justified. Three Canton properties make this position stronger than on a public chain.

- **Bounded retention.** Key destruction erases the data at once. Participant pruning later removes the ciphertext. Each validator attests its pruning on the ledger.
- **Bounded replication.** Stakeholders are the data's controllers or processors. Synchronizer operators, hosting providers and backups hold ciphertext without keys. The CJEU held in EDPS v SRB (C-413/23 P, 2025) that such data may not be personal for that recipient.
- **Enforced necessity.** A commitment data type records a salted hash on the ledger. The DPIA template requires a reason for each PII field.

### Existing Work and Ecosystem Contributions

| **Work** | **Relationship** |
| :---- | :---- |
| Canton Network Credentials Standard draft ([CIP PR #204](https://github.com/canton-foundation/cips/pull/204)) | Credential schemas stay with the Identity & Metadata SIG. This standard holds and erases their personal-data fields. |
| RFP #1 party hosting | This standard adds application-layer erasure to that RFP's protocol-level data removal. |
| Veilio Governed Off-Ledger Data Exchange ([PR #853](https://github.com/canton-foundation/canton-dev-fund/pull/853)) | Access Passport governs evidence kept off the ledger. This standard covers data inside contracts. |

### Architectural Alignment

The Key Node runs as a separate process beside the Participant Node. A hosted tenant runs its own Key Node as an external party. The hosting provider holds no tenant keys. The Encrypted type in the DAR is the whole interface between the application and the Key Node. Canton and other Digital Asset components need no change. This standard adds ciphertext at rest to the hosted validator security work of RFP #23.

### Backward Compatibility and SCU Compatibility

Templates and applications without encrypted fields are untouched and need no Key Node. The package follows the Smart Contract Upgrade (SCU) discipline of Splice packages. An encrypted field added to an existing template must be Optional. SCU cannot move plaintext already on the ledger into an Encrypted type. Each record carries its wire-format version. A library upgrade can change key wrapping without re-encrypting contracts. The Key Node reads every version it has written.

## Rationale

The standard reuses each institution's key-management system, the Participant Node and dpm codegen output.

- **Vault with on-ledger tokens.** Institutions run it today. It keeps the second system of record with no shared erasure.
- **Encryption in the Canton protocol.** It would cover every application. It needs a protocol change.
- **Zero-knowledge proofs alone.** They disclose nothing. Payments and registries need the data itself.

## Milestones and Deliverables

Months count from grant approval. Each submission links its repositories, test results and recordings.

### M1: Specification, Threat Model and Legal Analysis (Month 3)

- **Focus:** Fix the wire format, the key hierarchy, and the grant, erasure and pruning attestation protocols.
- **Deliverables:** A draft specification for SIG review. It defines the record format and each Implementation Mechanics item. A threat model for hosted operators, backups, synchronizer metadata, key compromise and harvest-now-decrypt-later attacks. An external counsel memo and DPIA template.
- **Acceptance criteria:** Obsidian sends the specification to the Identity & Metadata, Regulatory Compliance and Security SIGs. It addresses or documents their written feedback received within 30 days. Obsidian requests review from three RWA application teams, two unaffiliated, and publishes the responses. The counsel memo is public.

### M2a: Daml Library, Conformance Suite and CIP Draft (Month 5)

- **Focus:** Give applications the types and implementers a test suite.
- **Deliverables:** A Daml package in the DPM registry with the Encrypted, EncryptedEq and commitment data types and the grant, prekey, erasure and pruning attestation templates. A codegen post-processor for TypeScript and Java. A conformance suite for the wire format, grants, erasure, pruning attestations and holds. A CIP draft on cip-discuss.
- **Acceptance criteria:** A CIP-0056 and CIP-0112 registry with PII beneficiary fields passes the token-standard test suite unchanged. Obsidian publishes a recorded suite run on a clean environment built from its documentation.

### M2b: Key Node (Month 8)

- **Focus:** Run the standard beside a Participant Node.
- **Deliverables:** A Key Node with a Ledger API proxy, DAR-driven field discovery, hybrid envelopes, pruning attestation and a legal-hold hook. Backends for PKCS#11, KMIP, AWS KMS, GCP KMS and Vault Transit, plus an OpenBao adapter. Helm charts, an operator runbook and a recorded workshop for Super Validators, Featured Apps and hosting providers.
- **Acceptance criteria:** An Obsidian RWA application carries PII fields on DevNet. Erasure runs between two TestNet validators with an on-ledger acknowledgment of erasure. Both validators then prune the erased contracts and record pruning attestations. An active-contract read at the archival offset fails as pruned. A recorded attempt to reopen the grant fails. Obsidian's TestNet validator hosts a tenant's party. The tenant runs its own Key Node and key-management system and can be an Obsidian test organization. A dump of the validator's Participant Node and PQS shows PII fields as ciphertext . Added submission and read latency is under 5 ms p50 against the same DevNet load without a Key Node. Obsidian publishes the measurement.

### M3: Standard Approved (gate, target Month 11)

- **Focus:** The specification becomes a Canton standard.
- **Deliverables:** The CIP revised through cip-discuss, with endorsements from the three M1 SIGs recorded.
- **Acceptance criteria:** Super Validators approve the CIP by vote. Specification v1.0 enters the CIPs repository.

### M4: Code Audited and Certified (gate, target Month 11)

- **Focus:** Give adopters' vendor-risk and security functions an independent result.
- **Deliverables:** An independent firm audits the package and Key Node on the RFP #21 scope. It also reviews the key hierarchy and prekey scheme. Obsidian submits the report to the Foundation's Security Subcommittee.
- **Acceptance criteria:** Obsidian remediates all high and critical findings. The firm re-tests and closes them. The report and certification letter are public.

### M5: Production Use (gate, within 18 months of M2b acceptance)

- **Focus:** Institutions outside Obsidian run the standard in MainNet production.
- **Deliverables:** Onboarding and DPIA support for adopters. A production runbook and key-material incident process.
- **Acceptance criteria:** A qualifying adopter is outside Obsidian and its affiliates. It runs encrypted fields in MainNet production through a Key Node that passes the M2a suite. It exercises erasure once with an on-ledger acknowledgment. A regulated institution also shows its data-protection function accepted the DPIA. A hosted-validator tenant qualifies through its own Key Node. Each claim carries MainNet transaction IDs or a recorded demonstration, plus the adopter's written confirmation.

## Funding

**Total Funding Request:** 12,000,000 CC

| **Milestone** | **Amount (CC)** |
| :---- | :---- |
| M1 Specification | 1,550,000 |
| M2a Library, suite and CIP draft | 1,300,000 |
| M2b Key Node | 2,400,000 |
| M3 Standard approved | 250,000 |
| M4 Code audited | 1,100,000 |
| M5 Production use | 1,200,000 per adopter, up to 4,800,000 |
| Maintenance | 150,000 per quarter, 600,000 |
| Total | 12,000,000 |

M5 (40 percent) pays per adopter, as in the approved BitSafe Decentralization Manager ([PR #298](https://github.com/canton-foundation/canton-dev-fund/pull/298)). Up to 400,000 CC of M1 pays external counsel. Up to 800,000 CC of M4 pays the audit firm. The Tech & Ops Committee accepts each milestone before payment.

**Volatility Stipulation:** The grant is denominated in fixed Canton Coin and will require a re-evaluation at the 9-month mark.

## Maintenance

Obsidian maintains the specification, package, Key Node and suite for 12 months after M2b acceptance. This covers defect fixes, security patches and new Canton and Splice releases. Obsidian accepts changes by pull request. Each quarterly payment follows a published changelog listing organizations that started or stopped onboarding. Stewardship then moves to Phase 2 or a maintainer the Foundation names.

## Constraints, Limitations and Out of Scope

Further codegen languages and key-management interfaces move to Phase 2. Connectors to one institution's systems and migration of plaintext PII already on the ledger are outside this grant. Agreement on what an identity fact means is outside this standard. Pruning attestations cover the Participant Node. PQS, backup and synchronizer pruning are outside this grant. Super Validators, the audit firm and adopters set the M3, M4 and M5 dates. A change to the Ledger API, dpm codegen output or SCU rules triggers a re-scope.

## Co-Marketing

Obsidian and the Foundation announce milestone M2b and CIP approval together. Obsidian publishes a technical blog post and the workshop recording.
