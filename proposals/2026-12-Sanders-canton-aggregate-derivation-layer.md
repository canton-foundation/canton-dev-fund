## Development Fund Proposal

| Field | Details |
|---|---|
| **Author** | Leo Sanders (leohoudinisanders-byte) |
| **Organization** | Individual |
| **RFP** | RFP 11 — Public verifiability (Financial Markets, Standards & Verification) |
| **Related work** | Fairmint Canton Asset Data Feed (CADF, submitted, IntellectEU Champion) and Ligero ZK Supply Cap Prover (PR #517, approved). This proposal is the recomputation layer both depend on. See "Not a duplicate". |
| **Champion** | Needs Champion |
| **Total Funding Request** | 150,000 CC |
| **Project Duration** | 5 months |
| **Status** | Submitted — awaiting review |
| **PR** | [#1360](https://github.com/canton-foundation/canton-dev-fund/pull/1360) |
| **Created** | 2026-12-09 |

---

## Abstract

RFP 11 is funding two things: proofs that a bound holds (Ligero) and a format for issuers to declare their own numbers (Fairmint CADF). Neither makes a published number *checkable by someone who does not trust the publisher*. A Merkle anchor proves a claim was made and not altered. It does not prove the claim is true, because the issuer chose what to put in it.

This proposal funds the missing third piece, and only that piece: a **Derivation Record**, a machine-replayable description of how an aggregate was computed, plus an open-source verifier that independently recomputes a published metric from publicly observable data and returns `MATCH`, `MISMATCH` or `UNVERIFIABLE` with a reason code. Where CADF asks "what did you declare," this asks "does it hold up when someone else does the arithmetic."

Delivered: the record format and its semantics, the verifier, a live recomputation service covering Canton Coin, and the metrics that declaration formats scope out (holder concentration, transfer counts, cross-issuer comparability).

---

## Specification

### 1. Problem and evidence

Canton's privacy model means aggregate facts about an asset are not natively observable. RFP 11 names the consequence: no standardized way to publish public aggregates of activity and value. Two funded proposals respond to it. CADF gives issuers a feed format and anchors each daily snapshot on Canton. Ligero gives issuers a ZK proof that circulation is under a declared cap.

Both leave the same gap. In CADF the publisher "decides what it discloses," and the on-chain anchor is a commitment to that decision. A reader learns that Fairmint said X on a given day and has not changed it since. They do not learn whether X is correct, and they have no way to check without being handed the underlying books, which is exactly what Canton's architecture will not do. A cap proof has the same shape: it proves circulation is under a bound, given an agreed measurement of circulation that currently does not exist.

The evidence that this is a real gap rather than a theoretical one is my own operating experience. I run a Canton Coin analytics service that derives burn/mint ratios, 12h and 24h net emission, cumulative burn-to-mint ratio and top-burner concentration from publicly observable CC transfers and reward rounds. In building it I hit the failure modes this proposal exists to fix: a partial upstream read produces a confidently wrong number with no indication anything was missing; two implementations of "net emission" disagree because the window boundary and the reward-round attribution are undefined; and a reader of any published figure has no way to tell a verified number from a self-reported one. A data-quality flag I now carry (`data_quality: PARTIAL`, `UNVERIFIABLE`) exists because the alternative was publishing a plausible lie.

### 2. What this delivers

**In scope**

1. **Derivation Record specification.** A versioned JSON format describing, for any published aggregate: the metric identifier, the value, the window, the source data class and as-of block, the algorithm identity and version, and a hash of the algorithm and of the result. Enough for a third party to re-run the computation and compare.
2. **Verification semantics.** Three outcomes, not two: `MATCH`, `MISMATCH`, and `UNVERIFIABLE` with a reason code (source unavailable, window not reproducible, algorithm version withdrawn, cohort below privacy floor). Treating "could not check" as "passed" is how data markets quietly rot.
3. **An open-source verifier** that takes a derivation record or a CADF-style feed entry and independently recomputes it from public data.
4. **A live recomputation service for Canton Coin**, publishing derivation records for supply, burn, issuance, net emission and transfer count, so the mechanism is demonstrated on the asset the ecosystem actually cares about rather than a fixture.
5. **The metrics declaration formats scope out**: holder concentration under a minimum-cohort privacy rule, transfer counts, and cross-issuer comparability under one definition set.

**Out of scope**

A feed format (CADF's job), a ZK proof system (Ligero's job), an indexer, a price oracle, any CIP, and any change to protocol behaviour. This is read-only, consumes public data, and publishes aggregates plus their derivation.

### 3. Why a derivation record is the right unit

Every failed verification question on Canton reduces to the same thing: the consumer cannot reconstruct what the publisher did. Was the window inclusive of the boundary block? Were reward-round mints attributed to the round that produced them or the block that settled them? Was a partial RPC read treated as complete?

A hash of the result alone does not answer any of that. A hash of the algorithm plus a precise window and source description does. That is the whole design principle: **publish the recipe, not just the cake.** It also means verification survives implementation differences, because two independent implementations of a versioned algorithm should agree, and the conformance suite in Milestone 3 tests exactly that.

### 4. Not a duplicate

**Fairmint CADF** is the nearest proposal and it is good. It defines a feed envelope, per-class profiles, Merkle anchoring, an open-source publisher and consumer, and a governance process, at 2,400,000 CC over four months with Blockworks as first consumer. It is issuer-declared by design and explicitly excludes an indexer, a proof system, a dashboard and a CIP.

This proposal is the other half of that. CADF answers *what was declared*; this answers *whether it holds*. They compose: a CADF feed entry can carry a derivation record, and a consumer running this verifier gets a `MATCH` or `MISMATCH` alongside the declaration. If CADF is approved, this is the thing its consumers want next; if CADF is not approved, a derivation record is still the correct way to publish any aggregate and stands on its own.

**Ligero** proves a bound on circulation. This supplies the agreed, reproducible measurement of circulation the proof is about. Also complementary.

On proportion: this asks for 6% of what CADF asks, delivers a narrower artifact, and does not compete with it for scope. The Foundation can fund both without either being redundant.

### 5. Milestones

**Milestone 1 — 60,000 CC, month 2.** Derivation Record specification v1 with verification semantics and reason codes, plus a working verifier that reproduces at least four Canton Coin metrics from public data and correctly returns `UNVERIFIABLE` on a deliberately corrupted record.
*Verification:* the spec is public; the verifier runs from a clean checkout against a published record set; the corrupted-record test is in the repo and passes in CI.

**Milestone 2 — 60,000 CC, month 4.** Public recomputation service live, publishing derivation records for Canton Coin on a schedule, including holder concentration under a minimum-cohort rule and transfer counts. `MISMATCH` detection demonstrated against a real, independently produced figure.
*Verification:* service reachable and returning records on a stable endpoint; a documented run where a third-party figure and this service disagree and the reason is identified; uptime over a stated window.

**Milestone 3 — 30,000 CC, month 5.** Adoption. At least one external publisher's aggregate verified end to end, or two independent implementations of the same algorithm version agreeing on the conformance suite. Documentation sufficient for an outside developer to publish a verifiable aggregate without asking me anything.
*Verification:* a public link to the verified external record, or the two-implementation conformance report; a developer who is not me follows the docs and produces a passing record.

Milestone funding sums to 150,000 CC.

### 6. Acceptance criteria

Success is not code delivered. It is: an outside party publishes an aggregate whose derivation a third party can replay, and a consumer can tell a verified number from a self-reported one without trusting either the issuer or me. Concretely, Milestone 3 does not pay unless external adoption is demonstrated. If it is not, the honest report is a good specification and a maintained reference implementation, and I will say so rather than claim adoption I do not have.

### 7. Sustainability

I already operate the underlying analytics service and pay its hosting. After the grant, the reference implementation stays Apache-2.0 and the service keeps running as part of what I operate today, because it is the same service. The specification is governance-neutral: it is a format, and if the ecosystem wants it moved under a SIG or the Foundation, that is a better home than my repository and I would support the move.

### 8. Team capability

Individual, unaffiliated. Evidence rather than claims:

- A Canton Coin analytics service deriving burn/mint ratio, 12h and 24h net emission, cumulative ratios and top-burner concentration from publicly observable CC transfers and reward rounds, running continuously since late 2026, with explicit data-quality flags for partial reads.
- I hold and move CC through SupaNova, a third-party Canton launchpad, as a user rather than an operator. That is the honest version and it strengthens the case: because I depend on someone else's rails, I hit their limits directly. Withdrawal rails have stalled, support has gone unanswered for days, and the platform's own reported balances have disagreed with what the chain showed. That is precisely why the measurement service derives its numbers from publicly observable transfers and reward rounds instead of trusting a platform's self-report.
- A Canton swap broker service, live.
- Prior work on x402-metered forensics APIs and an MCP server, so the operational side of publishing a service is familiar ground.

The weakness is equally plain: I have no Foundation relationship and no champion. That is why the ask is small and the scope is deliberately the narrowest useful piece.

### 9. Risks and operational impact

- **Adoption risk.** The main risk. Addressed by gating Milestone 3 on it rather than paying for code alone.
- **Dependency on public observability.** The specification states per metric which data class it needs. Metrics derivable only from data that may stop being public are labelled `self_attested`, never presented as verifiable.
- **Privacy.** Aggregate publication leaks through small cohorts. Minimum cohort sizes are mandatory for concentration metrics, and the verifier returns `UNVERIFIABLE` rather than rounding around a suppressed bucket.
- **Operational impact.** Read-only. No protocol change, no validator change, no Daml template change.
- **Upstream fragility.** Canton data feeds have partial-read failure modes I have hit in production. The reason-code design exists so that a failed read surfaces as `UNVERIFIABLE` rather than a wrong number.

### 10. Adoption plan

The path is CADF publishers first, since they will have declared feeds that need checking and their consumers are the ones who currently cannot verify anything. Then the Canton Coin dashboards and researchers already publishing CC figures, who can attach a derivation record and let readers check them. Concretely: publish records for Canton Coin from Milestone 2 so the pattern is visible with real data, approach CADF's publisher and consumer once their format is live, and put the docs in front of the Tokenomics SIG.

I have opened a membership request for the Tokenomics (Modeling & Monitoring) SIG (PR #1361) because metric definition is exactly that group's subject and I would rather argue about definitions there than in a proposal review.

---

## Appendix: derivation record shape

Illustrative, not final:

```json
{
  "metric": "supply_total",
  "asset": "CC",
  "value": "13370000000",
  "window": { "start": "2026-12-01T00:00:00Z", "end": "2026-12-02T00:00:00Z" },
  "source": {
    "class": "public_transfers",
    "as_of_block": 123456789,
    "endpoint": "public"
  },
  "algorithm": { "id": "cc-supply", "version": "1.0.0", "hash": "sha256:..." },
  "result_hash": "sha256:...",
  "data_quality": "COMPLETE"
}
```

A verifier consuming this fetches the stated source at the stated block, runs the versioned algorithm, and compares `result_hash`. It returns `MATCH`, `MISMATCH`, or `UNVERIFIABLE` with a reason code. No private data is involved at any point.
