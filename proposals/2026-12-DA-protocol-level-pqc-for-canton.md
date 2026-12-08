## Development Fund Proposal

| Field | Details |
|---|---|
| **Author** | Ratko Veprek, Sören Bleikertz, Digital Asset |
| **Organization** | Digital Asset |
| **RFP** | 23. Validator and Shared Infrastructure Security and Resilience|
| **Champion** | Digital Asset |
| **Total Funding Request** | 30,350,000 CC |
| **Project Duration** | Dec 26 to H2 2027 |
| **Status** | Proposal |
| **PR** |  |
| **Created** | 2026-12-07 |
| **Approved** | |

## Abstract

This proposal requests funding to introduce post-quantum cryptography (PQC) into the Canton protocol and related components with an initial roll-out on Dec 19th, 2026, and to complete the Canton Network migration by July 2027.

On December 2nd, 2026, the NSA and CISA urged an immediate transition to PQC algorithms. Canton's crypto abstraction layer allows new schemes to be added without redesigning the protocol, so the transition can start now.

The work adds NIST-standardized signature and encryption schemes (ML-DSA, SLH-DSA, ML-KEM, X-Wing), lets namespaces move to a PQC root key while keeping their identity, moves transport and authentication to TLS 1.3 and [PQC-ready JWT tokens](https://www.rfc-editor.org/info/rfc9964/), and delivers migration runbooks and a coordinated Mainnet synchronizer upgrade for all network participants. Two risks get priority: namespace root keys, which cannot be rolled today, and the confidentiality of encrypted data, which is exposed to store-now-decrypt-later attacks.

## Specification

### 1. Objective

Protect the Canton Network against quantum computing threats by introducing new NIST-approved post-quantum cryptographic algorithms required to reach CNSA 2.0 compliance levels. The introduction must be backward compatible in order to support a non-disruptive migration. Existing identities are preserved, even when a non-PQC key originally backed them.

### 2. Implementation Mechanics

The proposal is structured as milestones that follow the key inventory by risk:

* **Topology signing keys (critical):** Topology keys are seldom used, but act as trust anchors for the identity. Enabling SLH-DSA, along with a method to roll an identity key, will preserve identities while securing them with strong cryptographic primitives.
* **Long-term encryption keys (high):** While sequencers are pruned regularly, encrypted data is exposed to store-now-decrypt-later attacks. A hybrid (X-Wing) and a pure PQC algorithm (ML-KEM-1024) will allow node operators to remediate this risk.
* **Node signing keys (high):** Node keys may be rolled to PQC keys based on ML-DSA-65 / 87.
* **TLS (medium):** TLS moves to TLS 1.3 by default with restricted ciphers and key exchange groups. Ledger API settings may be overridden for backward compatibility.
* **JWT (medium):** JWT authentication moves to larger keys and to ML-DSA support (for identity providers with appropriate support). Token exchange will remediate the impact of larger signatures.

New schemes are asymmetric encryption with X-Wing and ML-KEM-1024, and signing with ML-DSA-87, ML-DSA-65, and SLH-DSA-SHA2-128s. SLH-DSA is introduced alongside ML-DSA because its security rests only on hash-function assumptions, which makes it a candidate for topology transactions despite the large signature sizes.

### 3. Timelines

* **Dec 19th, 2026:** Enable ML-DSA-65 for protocol signing on 0.10.6 / 3.7.7
* **May 8th, 2027 (0.14 Mainnet LSU):** New crypto schemes enabled on Mainnet.
* **July (0.16 Mainnet LSU):** All security milestones are fully covered.
* **H2 2027:** Performance improvements.

### 4. Key Inventory

| Key Category | Purpose | Lifetime | Risk | Remediation |
| :--- | :--- | :--- | :--- | :--- |
| **Namespace signing keys** | Authorize topology transactions. | Indefinite | **Critical:** Cannot be rolled and is used as a trust anchor. | **M2 & M4:** Delegate to PQC key and freeze original namespace. |
| **External party signing keys** | For efficiency, some parties use the same signing key for identity and authorization. | Indefinite | **Critical:** Namespace cannot be rolled and is used as a trust anchor. | **M2 & M4:** Delegate to PQC key and freeze original namespace. |
| **Long-term node signing keys** | Authenticates node messages. | Finite until rolled | **Medium:** Used within the validity period defined in the topology state. | **M2:** Roll to new PQC key once available. |
| **Session signing key** | Ephemeral protocol-message signing keys used alongside a long-term KMS key to reduce KMS signing latency. | Minutes | **Low:** Continuously recreated. | **M2:** None necessary. |
| **Long-term encryption keys** | Asymmetric keys used by participants for end-to-end encryption. | Finite until rolled | **High:** While the sequencers are continuously pruned, confidentiality is at risk from store-now-read-later attacks. | **M2:** Roll to new PQC key once available. |
| **Session encryption keys** | Ephemeral symmetric keys generated per recipient group to reduce asymmetric cryptography overhead. | Minutes | **Medium:** CNSA 2.0 requires moving AES from 128 bits to 256 bits. | **M2:** Will happen automatically. |
| **TLS keys - Ledger API** | Secures Ledger API gRPC and HTTP. | Finite until rolled | **Medium:** Requires rolling of certificates. | **M5:** Update your certificates and ensure that your application supports TLSv1.3. |
| **TLS keys - protocol** | Secures protocol gRPC services to provide confidentiality of metadata. | Finite until rolled | **Gsync:** No risk, as metadata is anyway made public by Scan.<br>**dSync:** Low, as key payload is encrypted. | **M5:** Update your certificates. |
| **JWT Auth tokens** | Authenticates JWT tokens. | Short-term tokens, with auth keys finite until rolled | **High:** Confidentiality, traffic consumption, and submission as internal parties. | **M6:** Use ES512 or ML-DSA keys. |
| **Daml Signature Validation Primitives** | Used to validate SECP256K1 signatures as part of Daml workflows. Used for cross-chain compatibility. | Unknown | **High:** These schemes are used for compatibility with other networks. | **M7:** Use ML-DSA-87. |

### Architectural Alignment

The changes extend Canton's existing crypto abstraction layer and rely only on NIST-approved procedures. No cryptographic code is invented. The protocol architecture stays as it is.

### Backward Compatibility

The supported crypto schemes are configured through static synchronizer parameters, which declare all schemes supported on a synchronizer. Nodes and apps may choose the appropriate key scheme based on their infrastructure setup and risk profile. New schemes will be introduced incrementally through the logical synchronizer upgrades (LSUs) in H1 2027.

Node operators and parties must re-sign their namespace delegations and update their used signing keys. Signing providers (wallets and custody services) must add support for the new schemes subsequently.

## Milestones and Deliverables

### M1: Early ML-DSA Rollout

* **Focus:** Make the existing ML-DSA implementation production-ready and activate it across the networks through configurable static synchronizer parameters, so that network users can start using PQC signatures.
* **Estimated Delivery:** Mainnet LSU Dec 19th with Splice 0.10.6, with subsequent documentation releases throughout Dec and Jan.
* **Deliverables:**
  * ML-DSA available beyond alpha: no experimental flag, configurable key generation, backward compatible.
  * SV app support for configuring static synchronizer parameters.
  * ML-DSA enabled on the continuous test environment (CILR), DevNet, TestNet, and Mainnet, with at least one SV running on ML-DSA in CILR and DevNet.
  * Nightly performance test with ML-DSA.
  * A developer guide for external parties and participants.

### M2: New Cryptographic Schemes

* **Focus:** Add the remaining externally facing PQC schemes and align defaults with CNSA 2.0.
* **Estimated Delivery:** Code-complete March 2027, Mainnet LSU either May or June.
* **Deliverables:**
  * Signing: SLH-DSA-SHA2-128s and ML-DSA-87.
  * Encryption: X-Wing and ML-KEM-1024 with AES-256-GCM.
  * RSA 3072 and 4096 for users who cannot use PQC schemes, with 3072 as the default.
  * Per-purpose default schemes in the crypto configuration, CNSA 2.0 defaults (such as EC-P384)
  * KMS Driver API guidelines for PQC support.
  * Symmetric encryption from AES-128 to AES-256.

### M3: Security Audit

* **Focus:** Verify the new cryptography before any Mainnet activation of the new protocol version.
* **Estimated Delivery:** Internal audit end of Feb 2027, external audit end of Mar 2027.
* **Deliverables:**
  * Internal audit of all new schemes.
  * External audit by audit firm with expert knowledge on cryptography and Canton, with the report and the resolution of all findings before the Mainnet upgrade.

### M4: Namespace Key Retirement

* **Focus:** Let a namespace move to a PQC key without changing its identity. This addresses the most critical risk, because namespace root keys cannot be rolled today.
* **Estimated Delivery:** Mar 31, 2027 (namespace key retirement); Support on Ledger API no later than July 27.
* **Deliverables:**
  * A backward-compatible topology mechanism that freezes a namespace after delegation to a PQC key and revokes the old key's authority.
  * Ledger API support to read, generate, and submit namespace topology changes for parties without admin access.
  * Protection against replay attacks on non-global synchronizers (dsyncs) for namespaces that moved to PQC keys.
  * A runbook for migrating while preserving identities.

### M5: Transport (TLS) Hardening

* **Focus:** Harden the transport layer used by the protocol and by all applications.
* **Estimated Delivery:** Throughout H1 2027.
* **Deliverables:**
  * TLS 1.3 by default on the Ledger API with optional fallback to TLS 1.2.
  * TLS 1.3 with restricted ciphers enforced at the node and protocol level (orderer API, sequencer API, admin API).
  * TypeScript and Java Bindings, PQS, Wallet Gateway, SV, and Validator App upgraded accordingly.

### M6: JWT Hardening

* **Focus:** Support PQC algorithms for JWT authentication.
* **Estimated Delivery:** Throughout H1 2027.
* **Deliverables:**
  * Support for ML-DSA-X for JWT authentication.
  * Add RFC8693 (OAuth 2.0 Token Exchange) to Ledger API for efficiency; provides short tokens in return for authenticated tokens and reduces overhead from larger PQC signatures and party-scoped tokens.

### M7: Daml DA.Crypto Extension with ML-DSA

* **Focus:** Extend the Daml library `DA.Crypto` with ML-DSA or equivalent primitives.
  Note that the exact implementation will be based on a consultation process.
* **Estimated Delivery:** Throughout H1 2027.
* **Deliverables:**
  * ML-DSA-87 or equivalent supported in Daml.

### M8: Ecosystem Products, Documentation and Runbooks

* **Focus:** Enable every participant group to migrate.
* **Estimated Delivery:** Throughout H1 2027.
* **Deliverables:**
  * Runbooks for super validators, validators, parties, wallet providers and exchanges, and app developers.
  * Documentation examples and key usage documentation updated to PQC defaults.

### M9: Performance Optimization

* **Focus:** Reduce the performance impact of the larger and more complex PQC signatures through signature reduction and better batching. Session signing and encryption keys already reduce the overhead of larger, more expensive PQC algorithms. The milestone delivers additional improvements to overcompensate for the impact.
* **Estimated Delivery:** H2 2027.
* **Deliverables:**
  * Replace multiple signatures per submission request with a single, Merkle tree-based signature on the submission request.
  * Reuse sequencer signatures across consecutive events.

## Funding

* **Total Funding Request:** 30,350,000 CC

### Payment Breakdown by Milestone

* **M1 (Early ML-DSA Rollout):** 2,900,000 CC upon final release and acceptance.
* **M2 (New Cryptographic Schemes):** 4,850,000 CC upon final release and acceptance.
* **M3 (Security Audit):** 1,950,000 CC upon final release and acceptance.
* **M4 (Namespace Key Retirement):** 4,450,000 CC upon final release and acceptance.
* **M5 (Transport (TLS) Hardening):** 1,800,000 CC upon final release and acceptance.
* **M6 (JWT Hardening):** 2,250,000 CC upon final release and acceptance.
* **M7 (Daml DA.Crypto Extension with ML-DSA):** 1,400,000 CC upon final release and acceptance.
* **M8 (Ecosystem Products, Documentation and Runbooks):** 1,800,000 CC upon final release and acceptance.
* **M9 (Performance Optimization):** 8,950,000 CC upon final release and acceptance.

### Timeline Risk Management

Milestones not delivered within 60 days of the estimated delivery date are subject to review and renegotiation by the Tech & Ops committee.

## Co-Marketing

Ensuring that Canton is resilient to recent threats to cryptographic algorithms is a key result. Demonstrating that the key primitives can be propagated throughout the system in a relatively short period will further strengthen the understanding of the ecosystem's maturity.

## Motivation

Users of the Canton Network need a credible, dated path to PQC. Canton was built to rely only on standard NIST-approved cryptographic methods with a pluggable crypto scheme, and to support rolling keys without downtime.

This project provides a straightforward path to introduce these new schemes throughout the protocol, giving users a variety of choices while allowing each operator and application to migrate at their own pace and retain their own choices.