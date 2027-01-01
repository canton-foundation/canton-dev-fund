# Canton Settlement Evidence Receipts (CSER) — offline, deterministic verification of Canton payment and settlement evidence

## Development Fund Proposal

| Field | Details |
|---|---|
| **Author** | SeungHyun Kim (김승현, GitHub [@minikwave](https://github.com/minikwave)), CEO |
| **Organization** | Blockwave Labs Co., Ltd., Seoul, Republic of Korea |
| **Primary Contact** | SeungHyun Kim — contact@blockwavelabs.io |
| **Proposal Type** | RFP-aligned proposal |
| **RFP** | RFP-13 — Payments and DeFi (Financial Markets, Standards & Verification) |
| **Roadmap Area** | Financial Markets, Standards & Verification |
| **SIG Alignment** | Financial Workflows & Composability (primary); Token Standards / Asset Standards; Canton APIs (Ledger API, SQL API, Admin API) |
| **Champion** | Needs Champion |
| **Total Funding Request** | 1,200,000 CC |
| **Project Duration** | 9 months (39 weeks) |
| **Maximum Amount** | N/A — RFP-13 states no maximum |
| **Maximum Duration** | N/A — RFP-13 states no maximum |
| **Status** | Submitted |
| **Created** | 2027-01-01 |
| **Label** | `financial-workflows-composability` |

*This proposal was prepared with AI assistance (research and drafting) and reviewed by the author, who is accountable for every element under the repository's `AI_POLICY.md`.*

---

## Abstract

Canton keeps transaction contents private to the parties involved. When a counterparty, auditor, or compliance team needs evidence that a payment or settlement happened, the material available today is a ledger update identifier and a transfer object copied out of a participant's view, checked online against a participant node, a proofing service, or a network explorer (Canton's Proof of Transfer guidance). That check depends on a live node and on whoever runs it, and participant nodes prune the data that the lookup depends on.

This proposal delivers the **Canton Settlement Evidence Receipts (CSER) v1**: an open specification, JSON Schemas, an offline and deterministic reference verifier with a command-line interface, a conformance corpus of test vectors, and a second implementation written independently from the specification. A CSER is a small canonical JSON document that carries the disclosed fields of one committed Canton update (update ID, synchronizer ID, record time, event identity, and the CIP-56 / CIP-112 transfer object or settlement legs) plus one or more attestation signatures. A verifier with no network access, no ledger node, and no clock recomputes the canonical digest and returns one of four explicit verdicts: `VERIFIED`, `FAILED`, `NOT_EVALUABLE`, or `UNSUPPORTED`, under a trust policy the relying party supplies. The output is public infrastructure any Canton payment, wallet, or settlement application can emit and any third party can check.

---

## Specification

### 1. Objective

**The problem.** A Canton transaction is visible only to its informees and witnesses, and each participant holds only its own projection. A participant node's Ledger API can return a transaction by its update ID, but ledger data is subject to pruning, and the official Proof of Transfer guidance tells wallets they must persist the UpdateID and the Transfer Object themselves because historical lookups stop working after pruning. What the guidance does not define is a portable artefact: there is no canonical byte form, no signature binding the evidence to an accountable issuer, no versioned profile, no offline verifier, and no test vectors. The relying party is left with an online lookup on somebody else's node, or with a screenshot, PDF, or bespoke JSON from whichever application produced it.

The gap is already named in Foundation priorities:

- **RFP-13 (Payments and DeFi)** asks for open tooling, reference implementations, and standards that make payment and settlement workflows "private, auditable, and interoperable", and reusable across many applications.
- **RFP-12.2** names post-trade processing and settlement standards, API-level compatibility, conformance tests, and reference implementations.
- **RFP-27** asks for reusable compliance evidence and audit trails that preserve Canton's privacy model.
- Canton's **Proof of Transfer** documentation defines a manual flow (UpdateID + Transfer Object presented to a proofing service or explorer) and a persistence duty on wallets. Wallets and exchanges implementing that guide, settlement applications, and the counterparties and auditors who receive the evidence are the users of this proposal.

**The objective.** Deliver one shared, versioned evidence format and one deterministic verification procedure for a single settled payment or settlement on Canton, with a public conformance corpus that lets any party check a receipt offline and lets any team implement the format independently.

**Intended outcome.** After the grant:

1. A wallet, validator operator, or settlement application can produce a CSER v1 for a token transfer or a DvP batch from the Ledger API data it already holds, without a protocol change or a new Daml package.
2. A counterparty, auditor, compliance team, or another application can verify that receipt on any machine with no network access, using a trust policy it controls, and get a verdict from the fixed four-value set with reason codes.
3. Two parties to the same settlement can both attest the same canonical payload (dual attestation), so a verifier can require both sides' signatures instead of trusting one.
4. An external team can implement or re-run the verifier from the published vectors alone.

### 2. Implementation Mechanics

#### 2.1 What a receipt is made from

A receipt is derived from one committed Canton ledger update as returned to a participant that hosts an informee, through the Ledger API v2 `UpdateService` (`GetUpdateById` / `GetUpdates`) or the equivalent JSON API endpoint `GET /v2/updates/update-by-id`. The fields the profile uses exist in the published v2 `Transaction` message and are already visible to the participant:

- `update_id`, `synchronizer_id`, `record_time`, `effective_at`;
- the transaction `events` (created, exercised, archived) for the event identity and ordering;
- `workflow_id` and `command_id` when present;
- `transaction_hash` when present — it is populated only for externally signed prepared transactions submitted through the interactive submission service (Canton 3.6+), so it is optional evidence, never a required field.

The participant-local `offset` is deliberately **not** part of a receipt: the Ledger API documentation states that an offset is meaningful only in the context of its original participant node and is not comparable across participants. `record_time`, by contrast, is the time the synchronizer recorded the transaction.

For token evidence, the profile reuses the Transfer Object fields defined by the Canton Proof of Transfer guidance and the Token Standard: `sender`, `receiver`, `amount`, `instrumentId` (`admin`, `id`), `requestedAt`, `executeBefore`, `inputHoldingCids`, `meta`. Amounts stay decimal strings exactly as the ledger returns them; they are never converted to floating point.

#### 2.2 The CSER v1 receipt

A receipt is a JSON object with six top-level members: `profile`, `evidenceKind`, `synchronizerId`, `update`, `evidence`, and `attestations`. (Illustrative values below are shortened.)

```json
{
  "profile": "cser/1",
  "evidenceKind": "token-transfer",
  "synchronizerId": "global-synchronizer::1220c4f3e8a1",
  "update": {
    "updateId": "1220f0a0c40b6c3e8b3c54c340a1c0cbe7b574a6d8e2bc9b7c0d5f1e2a3b4c5d",
    "recordTime": "2027-02-10T08:30:12.345Z",
    "effectiveAt": "2027-02-10T08:30:12.120Z",
    "workflowId": "settlement-2027-02-10-0001",
    "commandId": "cmd-0001"
  },
  "evidence": {
    "templateId": "Utility.Registry.V0.Rule.Transfer:TransferRule",
    "packageId": "a1b2c3d4",
    "contractId": "00e1f2a3b4c5",
    "choice": "TransferRule_DirectTransfer",
    "eventIndex": "0",
    "transfer": {
      "sender": "alice::1220b7c1",
      "receiver": "bob::1220d9e2",
      "amount": "2.0000000000",
      "instrumentId": { "admin": "registry::1220aa11", "id": "INST" },
      "requestedAt": "2027-02-10T08:29:44.100Z",
      "executeBefore": "2027-02-13T08:29:44.100Z",
      "inputHoldingCids": ["005152f0eae9"],
      "meta": { "values": {} }
    }
  },
  "attestations": [
    {
      "keyId": "bwl-canton-ops-2027-01",
      "alg": "Ed25519",
      "role": "sender-participant",
      "payloadDigest": "sha256:0f5c5e0e2d6a4b8c9d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c",
      "signature": "uL9Yq1vXb2mV4t7pR3nW8sK0cE5gH2jL7fN9dQ4xC6zA"
    }
  ]
}
```

`evidenceKind` selects the evidence body and its validation rules. Version 1 defines two kinds:

- **`token-transfer`** — one concluded transfer under CIP-56 / CIP-112 (direct, two-step accepted, or pre-approved), anchored on the exercised transfer-rule event and its Transfer Object; Canton Coin transfers use the same kind with the Canton Coin instrument.
- **`batch-settlement`** — a CIP-112 allocation-based batch or DvP settlement, expressed as `legs[]` (asset and payment legs) that share one `updateId` and `recordTime`. It is designed for dual attestation by the two sides' participants.

A receipt does not embed an arbitrary Daml payload. Each kind has a closed JSON Schema (JSON Schema 2020-12), so the set of disclosed fields is explicit and small.

#### 2.3 Canonical form and digest

Canonicalization is fixed, not implementation-defined:

- The payload (everything except `attestations`) is serialized with the JSON Canonicalization Scheme, RFC 8785, in UTF-8. Parsers reject duplicate object keys, NaN/Infinity, and floating-point numbers in numeric fields.
- Timestamps are RFC 3339 UTC strings with exactly millisecond precision. Digests are `sha256:` followed by 64 lowercase hex characters. Signatures are unpadded base64url.
- `payloadDigest` is `sha256:` + hex(SHA-256(RFC 8785(payload))).
- The message signed is the UTF-8 byte string `"cser/1\n"` followed by the canonical payload bytes. The prefix domain-separates the signature so it cannot be replayed as an attestation for another protocol.

Any two conforming implementations therefore produce the same bytes and the same digest for the same disclosed fields regardless of JSON key order in the input.

#### 2.4 Attestations and the trust policy

An attestation binds one key to one role over the payload:

- `alg`: `Ed25519` (RFC 8032) is mandatory in v1; `ECDSA-P256-SHA256` (RFC 6979 deterministic signing) and `ML-DSA-65` (FIPS 204, context string `cser/1`) are optional for policy-driven migration, including post-quantum readiness.
- `role`: the capacity in which the signer speaks. The profile defines a suggested vocabulary (`sender-participant`, `receiver-participant`, `registry-admin`, `settlement-operator`, `auditor`); a policy may define its own names.
- Attestation keys are organisational keys the relying party trusts. They are not required to be Canton protocol keys; an attestation may name the Canton party it speaks for in an optional field.

The **trust policy** is a second small JSON document supplied by the verifier, never fetched over the network. It lists anchors (`keyId`, `alg`, public key, roles, optional `synchronizerIds`, `notBefore`, `notAfter`, `revoked`), a requirement list such as `[{"role":"sender-participant","min":1},{"role":"receiver-participant","min":1}]`, and an optional explicit evaluation time `asOf`. Key validity is checked against the receipt's `recordTime` (the synchronizer's time), and against `asOf` only when the policy supplies it. The verifier never reads a system clock. A policy that requires two distinct keys over the same digest gives a **dual-attestation receipt**: both sides' participants signed the identical canonical payload.

#### 2.5 The verification procedure

`verify(receipt, trustPolicy)` is a pure function. Its stages are fixed, and the first failing stage decides the verdict:

| Stage | Check | Verdict on failure | Example reason codes |
|---|---|---|---|
| 1 | Strict JSON parse (UTF-8, no duplicate keys, no floats) | `FAILED` | `MALFORMED_JSON`, `DUPLICATE_KEY` |
| 2 | `profile` is `cser/1` and `evidenceKind` is known | `UNSUPPORTED` | `UNSUPPORTED_PROFILE`, `UNSUPPORTED_EVIDENCE_KIND` |
| 3 | Closed JSON Schema for the evidence kind | `FAILED` | `SCHEMA_VIOLATION` |
| 4 | Recompute `payloadDigest`; every attestation's digest matches | `FAILED` | `PAYLOAD_DIGEST_MISMATCH` |
| 5 | Internal consistency of the disclosed fields (for example amount is a positive canonical decimal, `requestedAt` is before `executeBefore`, anchor template and choice are allowed for the kind, event index is in range, `recordTime` and `effectiveAt` are well-formed) | `FAILED` | `FIELD_INCONSISTENT` |
| 6 | Every signature verifies under its anchor key and algorithm | `FAILED` | `SIGNATURE_INVALID` |
| 7 | Policy: anchors are known and allowed for the role and synchronizer, valid at `recordTime` (and `asOf` if given), and the requirement quorum is met by distinct keys | `NOT_EVALUABLE` | `KEY_UNKNOWN`, `ALGORITHM_NOT_ALLOWED`, `KEY_NOT_VALID_AT_RECORD_TIME`, `ROLE_NOT_TRUSTED`, `SYNCHRONIZER_NOT_TRUSTED`, `QUORUM_NOT_MET`, `POLICY_INVALID` |
| 8 | All checks passed | `VERIFIED` | — |

The four verdicts mean:

- **`VERIFIED`** — under the supplied policy, the disclosed fields are structurally valid and internally consistent, the digest matches, and the required quorum of trusted keys signed this exact payload for the required roles on this synchronizer.
- **`FAILED`** — the presented bytes definitively do not support the claim (malformed, tampered, inconsistent, or an invalid signature).
- **`NOT_EVALUABLE`** — the receipt is well-formed but the verifier has insufficient trusted inputs to decide (unknown key, key not valid, role or synchronizer not trusted, quorum unmet, invalid policy). This is deliberately distinct from `FAILED`, as in our existing verification work.
- **`UNSUPPORTED`** — the receipt declares a profile version or evidence kind this implementation does not support. (An algorithm the implementation configures but the policy does not allow is `NOT_EVALUABLE` with `ALGORITHM_NOT_ALLOWED`.)

Output is a small JSON object (`verdict`, `reasons` in the specification's fixed order, `profile`, `payloadDigest`) with no timestamps, paths, or locale-formatted text, so two runs and two implementations diff cleanly. The command-line interface maps the four verdicts to exit codes 0, 1, 2, and 3.

#### 2.6 Test vectors and the conformance corpus

`vectors/manifest.json` lists every vector with a stable id, a one-line intent, the input receipt and policy files, the SHA-256 of each input, and the exact expected result (`verdict`, ordered `reasons`, `payloadDigest`). The v1 corpus targets **at least 60 vectors** and covers:

- every verdict and every reason code at least once;
- both evidence kinds and all three signature algorithms;
- dual-attestation quorum: met, one signature missing, two signatures from the same key, a signature with an untrusted role, a key outside its validity window, a key scoped to another synchronizer;
- tampering: amount, receiver, instrument admin, instrument id, update ID, synchronizer ID, record time, event index, signature, and digest each altered;
- canonicalization edges: permuted JSON key order (must yield the same digest and verdict), duplicate keys, floats in an amount field, leading zeros, non-UTC timestamps, non-canonical base64url;
- versioning edges: unknown profile, unknown evidence kind, disallowed algorithm.

A single cross-implementation runner reads the manifest, executes one or more verifier commands, and compares verdict, reason codes, and digest exactly. It is the same tool an external implementer uses to check a port of the specification.

#### 2.7 Two implementations, an emitter, and two fixtures

- **Reference implementation (Node.js 20+, ESM):** package `cser-verify`, library and CLI, zero runtime dependencies beyond Node's built-in `node:crypto` (SHA-256, Ed25519, P-256). It imports no network module; a test asserts that verification performs no socket call. Published under Apache-2.0.
- **Second implementation (Python 3.11+):** written from the specification, not translated line by line from the Node code; standard library plus `cryptography` for signatures. Required to return identical verdicts, reason codes, and digests on the full manifest.
- **Reference emitter:** a small script that maps a JSON Ledger API `/v2/updates/update-by-id` response (plus the Transfer Object for a token transfer) into a CSER payload and leaves signing to the caller's key. It is sample code, not a hosted service, and holds no keys.
- **Fixtures generated on a local Canton network** set up with Canton's public `cn-quickstart` LocalNet: (a) a Canton Coin transfer receipt and (b) a CIP-112 two-leg DvP settlement receipt with two attestations. Test keys are throwaway fixtures. No TestNet or MainNet validator is required for the grant work.

### 3. Architectural Alignment

- **No protocol change.** The work reads only Ledger API v2 data a participant already has (`UpdateService.GetUpdateById` or the JSON API `GET /v2/updates/update-by-id`). It adds no Daml packages, no validator configuration, and no change to the Ledger API, the synchronizer, or the token standard.
- **Privacy by construction.** The receipt is built from the presenter's own projection and carries only fields the presenter selects. It does not read mediator metadata, does not assume any party metadata is publicly observable (the concern behind RFP-20), and adds no public aggregate (RFP-11's question). Verification is local and emits no telemetry.
- **Token Standard fit.** Evidence fields follow CIP-56 (Final) and CIP-112 (Approved), including the Transfer Object fields used by the Proof of Transfer guidance and the transfer-events-v2 package introduced with Token Standard V2. Batch settlement legs map to CIP-112 allocations.
- **Multi-synchronizer.** `synchronizerId` is bound into the payload and checked against the policy. Reassignment evidence is out of v1 scope; a receipt describes an update synchronized by exactly one synchronizer.
- **Finality.** Canton commits a transaction once the mediator verdict is delivered, with no forks, reorganizations, or rollbacks; `recordTime` is the synchronizer's record time. A receipt therefore pins one unambiguous update. Participant-local offsets are excluded.
- **Extends, does not replace.** The Proof of Transfer flow remains the way a wallet extracts the UpdateID and Transfer Object; CSER adds the canonical, signed, versioned envelope around that evidence and a verifier for it. Scan APIs and explorers remain useful for online lookups; a receipt is the portable artefact a relying party keeps and checks offline, including after pruning.
- **RFP mapping.** Primary: RFP-13. Secondary: RFP-12.2 (post-trade/settlement standards; conformance tests and reference implementations), RFP-27 (compliance evidence under the privacy model), RFP-11 (privacy-preserving verification), RFP-20 (no reliance on public metadata).

### 4. Backward Compatibility

*No backward compatibility impact.* The work is additive off-ledger tooling: it changes no Daml package, Ledger API, validator configuration, or network parameter. Existing UpdateID and Transfer Object payloads remain valid inputs. Receipts carry an explicit `profile` version; a future `cser/2` would be a separate profile, and an implementation that does not know a version returns `UNSUPPORTED` rather than guessing.

### 5. Trust Model, Limitations, and Out of Scope

A CSER is a signed statement, not a consensus proof:

- **What a `VERIFIED` verdict establishes.** The disclosed fields are structurally valid and internally consistent; the digest is unchanged; and the keys named in the verifier's policy signed this exact payload for the required roles on this synchronizer.
- **What it does not establish.** It is not a zero-knowledge proof, a TEE attestation, or an on-chain endorsement by the synchronizer or the mediator, which do not see private payloads and do not sign receipts. It does not prove that other transactions were omitted, does not independently re-execute Daml logic, and does not establish legal enforceability or regulatory compliance.
- **Where the trust sits.** In the attestation keys in the relying party's policy and in their custody. A single-attestation receipt is one organisation's statement. A dual-attestation receipt adds a second, independent participant's signature over the same canonical digest. Key rotation and revocation are expressed in the offline policy; key management and HSMs are outside this grant.
- **Privacy of the receipt itself.** Any field included is visible to every holder of the receipt. The presenter chooses the fields, and the schema keeps the disclosure small, but the format adds no anonymisation. Party IDs and amounts can be confidential data.
- **Pruning.** A persisted receipt survives ledger pruning because its evidence is in the document; it cannot recover evidence that was never included.
- **Out of v1 scope.** Protocol or Daml changes; ZK/TEE or aggregate public metrics; hosted explorers, indexers, or APIs; key management; accounting and tax policy; ISO 20022 certification; cross-synchronizer reassignment evidence; evidence for arbitrary non-token contracts; dispute resolution.

---

## Milestones and Deliverables

Dates are counted from grant approval (Week 0). Proposal date: 2027-01-01.

### Milestone 1: CSER v1 specification, schemas, and vector corpus

- **Committed Date:** Week 6 after grant approval
- **Focus:** Write and publish the version 1 specification, its JSON Schemas, the trust-policy format, the fixed decision table and reason codes, and the first vector corpus.
- **Deliverables / Value Metrics:**
  - Public specification text (CC0-1.0) covering the envelope, canonicalisation, signatures, trust policy, the four verdicts, and both evidence kinds.
  - JSON Schemas (Apache-2.0) for receipts and trust policies; a machine-readable reason-code list.
  - At least 60 test vectors with a SHA-256 manifest, every reason code covered.
  - Review by at least two people outside Blockwave Labs (SIG participants or maintainers), with every review comment dispositioned in a public issue log.
  - **Value:** an external engineer can read the specification and the vectors and tell us what is ambiguous without private help.

### Milestone 2: Reference verifier, CLI, and conformance runner

- **Committed Date:** Week 16 after grant approval
- **Focus:** Ship the Node.js reference implementation and the runner that lets anyone check an implementation against the vectors.
- **Deliverables / Value Metrics:**
  - `cser-verify` npm package and CLI (Node 20+, zero runtime dependencies, no network module), passing 100% of the manifest.
  - CLI exit codes and deterministic verdict JSON as specified.
  - Conformance runner that executes an implementation command over the manifest and reports mismatches.
  - Quickstart: install, run against the two sample receipts, and obtain `VERIFIED`; tamper a field and obtain `FAILED`; drop the anchor and obtain `NOT_EVALUABLE`.
  - **Value:** a developer can verify a receipt with one command on Linux or macOS, offline, with byte-identical verdict output across repeated runs.

### Milestone 3: Independent Python implementation and LocalNet fixtures

- **Committed Date:** Week 26 after grant approval
- **Focus:** Prove the specification is implementable from the text, and show the full path from a Canton ledger to a verified receipt.
- **Deliverables / Value Metrics:**
  - Python 3.11+ implementation written from the specification, passing 100% of the manifest with the same verdicts, reason codes, and digests as the Node implementation.
  - Two fixture receipts generated on a `cn-quickstart` LocalNet: a Canton Coin transfer and a CIP-112 two-leg DvP batch with dual attestation; both verify with both implementations.
  - Reference emitter script from the JSON Ledger API response to a payload; an integration note for wallet and participant operators.
  - **Value:** the specification is shown to be portable across languages, and a Canton team has a worked path from its own Ledger API data to a verified receipt.

### Milestone 4: v1.0.0 release, integration guides, and CIP draft

- **Committed Date:** Week 30 after grant approval
- **Focus:** Public release of the whole package and submission of the format to the Canton standards discussion.
- **Deliverables / Value Metrics:**
  - Tagged v1.0.0 release of specification, schemas, vectors, both implementations, and the conformance runner, at a public, stable URL.
  - Two integration guides: one for wallet / participant operators, one for settlement application developers.
  - A CIP draft for the CSER format submitted to the Canton CIP discussion process for community review (approval is outside the grantee's control and is not an acceptance condition).
  - At least one organisation outside Blockwave Labs has run the conformance runner and published its result.
  - **Value:** the standard is public and has been reproduced by someone other than its author.

### Milestone 5: External adoption

- **Committed Date:** Week 39 after grant approval
- **Focus:** Show that the format is used outside its author's organisation.
- **Deliverables / Value Metrics:**
  - At least two independent organisations outside Blockwave Labs have run the conformance suite against receipts derived from their own Canton data and posted their results in the public repository (issue, pull request, or comment).
  - At least one external Canton project (wallet, settlement application, or validator operator) emits or verifies a CSER receipt in a non-local Canton environment (TestNet or MainNet), with evidence linked from the repository.
  - A short adoption report listing what was learned and any changes made to the specification.
  - **Value:** real users outside the grantee rely on the format, and the format survives contact with production evidence.

---

## Acceptance Criteria

The Tech & Ops Committee will evaluate completion based on:

- Deliverables completed as specified for each milestone;
- Demonstrated functionality or operational readiness;
- Documentation and knowledge transfer provided;
- Alignment with stated value metrics.

Project-specific conditions:

- A milestone is accepted only on evidence that an external party can use the output. Repository existence alone is not acceptance. The committee or a delegate should be able to run the published conformance runner on the published vectors, or run `cser-verify` on a sample receipt with no network connection, and see the documented verdict.
- Determinism is testable: the same receipt and policy must produce byte-identical verdict JSON across two runs and across the Node and Python implementations.
- The four-value verdict set and its reason codes are fixed for `cser/1`. Adding a reason code or changing precedence is a specification change and must be recorded in the public changelog with a vector.
- Adoption claims (Milestones 4 and 5) require a public, linked artefact: a conformance result posted by the external organisation, a merged or open pull request referencing the receipt, or a public commit or issue showing the external project using CSER. Counts of adopters exclude Blockwave Labs and its affiliates.
- The specification and schemas must be openly licensed (specification text CC0-1.0, code and schemas Apache-2.0), with no dependency on a Blockwave Labs service or on the SoftLedger product.

---

## Funding

**Total Funding Request:** 1,200,000 CC

### Payment Breakdown by Milestone

- Milestone 1 — CSER v1 specification, schemas, and vector corpus: **250,000 CC** upon committee acceptance
- Milestone 2 — Reference verifier, CLI, and conformance runner: **350,000 CC** upon committee acceptance
- Milestone 3 — Independent Python implementation and LocalNet fixtures: **300,000 CC** upon committee acceptance
- Milestone 4 — v1.0.0 release, integration guides, and CIP draft: **100,000 CC** upon committee acceptance
- Milestone 5 — External adoption: **200,000 CC** upon verified adoption outcomes

The five amounts sum to the total request: 250,000 + 350,000 + 300,000 + 100,000 + 200,000 = 1,200,000 CC.

**Cost basis.** The request covers specification writing, the vector corpus, two implementations, fixture and guide work, and community review coordination. There is no hardware, cloud hosting, licence, or audit line item: the work runs locally, the reference package is dependency-free, and Blockwave Labs absorbs maintenance after the grant. 200,000 CC (one sixth of the request) is paid only if external adoption occurs.

### Volatility Stipulation

The project duration is 9 months, which is greater than 6 months. The grant is denominated in fixed Canton Coin and will require a re-evaluation at the 9-month mark. Should the timeline extend beyond 9 months because of Committee-requested scope changes, any remaining milestones will be renegotiated to account for significant USD/CC price volatility.

---

## Co-Marketing

Upon release, Blockwave Labs will collaborate with the Foundation on:

- Announcement coordination for the v1.0.0 release of CSER;
- A technical blog post or write-up explaining the format, the trust model, and how it relates to Proof of Transfer and the Token Standard;
- A case study with at least one external adopter once Milestone 5 outcomes exist, subject to the adopter's consent;
- Developer and ecosystem promotion: a post in the Canton forum's SIG area, a short demo at a relevant SIG session, and links from the public repositories and documentation;
- No Blockwave Labs branding will be placed on the format itself, and no announcement will imply Foundation endorsement of the company or its products.

---

## Motivation

**Who has the problem.** On Canton, the parties to a transaction, their back offices, auditors, and compliance teams are the people who need to prove a payment or settlement happened. Developers building settlement applications on CIP-56 / CIP-112 tokens must hand evidence to those people; wallets and exchanges following the Proof of Transfer guidance already extract an UpdateID and a Transfer Object for proofing. Today each of them produces a different extract, checked online against a live node or an explorer, and the check stops working when the node prunes the data.

**Why now.** The Foundation's own RFP-13 asks for reusable payment and settlement tooling that is private, auditable, and interoperable; RFP-12.2 asks for post-trade and settlement standards with conformance tests and reference implementations; RFP-27 asks for compliance evidence that preserves the privacy model. The Ledger API v2 already exposes the fields needed (update ID, synchronizer ID, record time, events), and CIP-112 has added the transfer-events and allocation building blocks for batch settlement. The raw material exists; the shared evidence layer and its test vectors do not.

**How many benefit.** Every Canton application that moves CIP-56 / CIP-112 tokens or Canton Coin can emit a receipt, and every counterparty, auditor, or wallet that receives one can verify it with the same tool. We do not claim a measured share of the ecosystem: there is no public count of settlement applications to divide by. The concrete leading indicator we commit to is in Milestone 5 — two external organisations running the conformance suite and one external project using CSER outside a local network.

**Adoption plan.** Publish the specification, schemas, vectors, and a one-command quickstart; provide an integration note for the JSON Ledger API endpoint wallet teams already use and for settlement application developers; post the release and a short demo in the Canton forum's SIG area and present it at a relevant SIG session; offer a CIP draft for community review; respond to implementer questions in the public issue tracker; and record every external conformance run on the public repository so adoption is visible without a private arrangement. The outputs are Apache-2.0 / CC0-1.0 and work without any Blockwave Labs service.

---

## Rationale

**Why this approach.**

- **Off-ledger profile, not a new Daml receipt contract.** An on-ledger receipt package would add ledger state and traffic cost to every settlement, require every application to depend on the package, and still leave the relying party with an online lookup. The evidence a counterparty or auditor needs is small, party-selected, and must outlive the participant's pruning window; a canonical JSON document with signatures is the right container.
- **Signed statements, not ZK or TEE.** Public verifiability work under RFP-11 addresses aggregate facts a market needs (for example a supply cap) without revealing positions. CSER answers a different question: did this specific settlement happen as described, and who says so? Zero-knowledge proofs and TEEs add cost and assumptions that a per-settlement receipt does not need. The two approaches are complementary.
- **Not an explorer lookup.** Scan APIs and block explorers answer "what does the network show right now". They are online, operator-run, and limited to what they can observe (for privacy-preserving assets, generally not the transaction content). A receipt is portable, survives pruning, carries the issuer's signature, and can be verified in an air-gapped audit process.
- **Not just "signed JSON" or JWS.** A plain signature over a JSON blob leaves canonicalisation, field set, amount format, time semantics, role, quorum, and failure behaviour undefined. CSER v1 fixes those in one profile, reuses RFC 8785 and established signature standards, and ships the vectors that make the fixed rules testable across languages.
- **Extend, don't replace.** The receipt wraps the Transfer Object and UpdateID that the Proof of Transfer guidance already produces, on top of Ledger API v2 fields that already exist. No existing component is modified; the format adds the missing layer.

**Why Blockwave Labs.** Blockwave Labs is a Seoul software company founded in 2020. Its public verification work is the direct precedent for this proposal:

- [`minikwave/softledger-verify`](https://github.com/minikwave/softledger-verify) v0.4.0 — Apache-2.0, Node 20+, zero dependencies, offline and deterministic. It contains sixteen verification modules (x402 settlement reference, recipient readiness, MPP binding, WIMSE attempt receipts and receiver verdict, the WIMSE handoff profile, W3C NOT_EVALUABLE verdicts, CFRG ML-DSA context vectors, a post-quantum transition guard, block snapshot, settlement asset officiality, cross-chain receipt, and others), 15 JSON vector files, JSON Schemas, and a test suite run with Node's built-in runner. Its pattern — pure functions, explicit `NOT_EVALUABLE`, no network, no clock, one vector file per rule — is the pattern CSER applies to Canton.
- [`minikwave/paychain-receipt-adapter`](https://github.com/minikwave/paychain-receipt-adapter) v0.2.0 — Apache-2.0. It maps ERC-20 transfer observations to `CrossChainReceiptV1` legs, attaches an optional anchor leg, binds x402, MPP, A2A, and UCP receipts into one canonical envelope, and delegates every verdict to the neutral core. It is the working example of a receipt envelope with a strict boundary between chain-specific glue and chain-neutral verification.

**Relationship to other proposals (not a duplicate).**

- **Ligero, RFP-11 (approved):** zero-knowledge proof of aggregate supply-cap compliance. It proves a network-level aggregate without revealing positions; CSER verifies one settlement's disclosed evidence and makes no aggregate claim.
- **Srikanth / BitDynamics, Token Standard V2 settlement pattern and reference DEX (approved):** Daml workflows for trading and settlement. CSER is the evidence format such workflows can emit; there is no workflow overlap.
- **Kaiko Data Standard (approved):** oracle data interfaces; unrelated.
- **FTP x402 integration (approved) and open PR #1379, conditional x402 payments (RFP-13):** payment-flow mechanisms. CSER is an evidence format any of them can use; it does not change how a payment is made.
- **Open PR #1376, the Canton Evidence Record (RFP-20, double jump.tokyo):** a period-level record of a participant's on-ledger activity for external audit. CSER is a per-settlement receipt with a fixed verification procedure and conformance vectors. An Evidence Record could carry CSER digests as line items; the two proposals have different units of evidence, different relying parties, and neither depends on the other.
- **OS Ledger, RFP-27 (merged):** operator accounting and close tooling; not an evidence-receipt format.
- We found no merged proposal or open pull request in the repository (searched 2027-01-01) that defines an offline verification procedure with test vectors for Canton settlement receipts.

**Sustainability and maintenance.** Blockwave Labs will maintain the specification, schemas, vectors, and both implementations for at least 24 months after Milestone 5 at no additional cost to the fund: bug fixes, compatibility with the Ledger API v2 surface used by the profile, dependency updates, new vectors from real receipts, and issue triage within five business days. Releases are versioned; any change to a `cser/1` rule is documented in the public changelog and paired with a vector. If the Foundation or a SIG prefers to steward the format, Blockwave Labs will transfer the specification and repositories to a neutral home on request. There is no server to operate and no proprietary dependency.

**Risks and dependencies.**

- *Trust and key custody:* the verifier's guarantee is only as strong as the keys in its policy. The mitigation is the explicit policy, offline revocation fields, and dual-attestation support; key management is out of scope and stated so above.
- *Adoption risk:* a standard no one uses is not valuable. Milestone 5 is paid only on external adoption, the integration cost is designed to be one Ledger API response plus a signing key, and the specification is reviewed by SIG participants early.
- *Platform drift:* Ledger API v2 field changes. The projection is pinned to the published v2 `Transaction` message and release notes record any compatibility update; the vector corpus protects against silent behaviour changes.
- *Pruning at the source:* receipt production must happen while the participant still holds the update. The emitter guide states this and follows the Proof of Transfer persistence advice.
- *Conflict of interest:* Blockwave Labs' commercial SoftLedger product may consume CSER, like any other application. The grant funds only the open specification, schemas, vectors, and implementations; nothing in the grant requires the SoftLedger product, and the licence permits any use including by competitors.
- *No network access needed:* all development and fixtures use a local Canton network (`cn-quickstart` LocalNet); the grant does not depend on TestNet or MainNet access. External adopters using TestNet or MainNet do so under their own access.

---
