## Development Fund Proposal

**Organization:** Individual  
**Author / Primary Contact:** kunal Agarawal (kunal.agarawal171@gmail.com)  
**Status:** Submitted  
**Created:** 2026-11-27  
**Proposal Type:** RFP-aligned  
**RFP / Roadmap Area:** RFP 20, Indexers (Developer Experience, Tooling & Education)  
**Champion:** `Needs Champion`  
**Total Funding Request:** 896,861 CC (USD 80,000 equivalent at the reference rate below)\
**Project Duration:** 12 weeks of delivery (M1 to M3), with the adoption milestone (M4) due by month 6  
**SIG alignment:** Canton APIs\
**RFP label:** `rfp-20:indexers-observability`

---

## Abstract

Canton applications hold value across reserves, positions, loans, and escrow.
Operators need to know whether those contracts still add up and whether the
check covered the markets or assets it was intended to cover. In our [synthetic
experiment](https://kunal171.github.io/cantongrid/design/coverage-aware-reconciliation.html),
removing or substituting an entire market left the remaining arithmetic
satisfied. A separately declared inventory caught both cases.

**CantonGrid Invariants** will add exact, versioned checks across authorized
Daml models at a single completed participant boundary. An application can
check that held and escrowed positions match a market's supply, for example.
The report identifies the policy, boundary, result and coverage. Missing
required evidence gives `unavailable`. A policy may explicitly define a
valid empty contribution as zero after coverage is established.

The grant funds indexed grouped evaluation, business-inventory coverage,
a reusable policy library, and evidence an application team can share.
It builds on the published CantonGrid engine and TypeScript, Python and
Java clients. General indexing, document-query APIs, Scan, Ledger API or
wallet SDKs, pricing, valuation and accounting workflows are outside this
request. Transaction-by-transaction historical replay is follow-on roadmap
work.

---

## Specification

### 1. Objective

The objective is to give Canton application teams and operators a shared, exact
and privacy-preserving way to answer one question: **do my application's
contracts still add up, asset by asset, right now, and how much of the data
could the check actually see?**

The deliverables are:

- indexed, node-local evaluation of exact financial policies across models;
- explicit business-inventory coverage and a reusable policy library;
- dated, reproducible reports and a retained run history with scoped disclosure;
- support for the new invariant API in the existing CantonGrid clients.

The work uses read-only PQS data, with current Ledger API permission checks.
The acceptance plan separates owned PostgreSQL, LocalNet and authorized
DevNet or TestNet evidence.

### 2. Implementation Mechanics

**Already built.** CantonGrid is [Apache-2.0](https://github.com/kunal171/cantongrid).
[`0.4.1` stable](https://github.com/kunal171/cantongrid/releases/tag/v0.4.1)
is the dependency maintenance release for the node-local contracts profile.
[`0.5.0-alpha.5`](https://github.com/kunal171/cantongrid/releases/tag/v0.5.0-alpha.5)
is the latest prerelease. The earlier work below is the baseline for the
remaining funded deliverables.

| Area | Working today | Verification |
| --- | --- | --- |
| Ingestion and privacy | Read-only PQS snapshot and lifecycle ingestion into PostgreSQL, with durable checkpoints, restart recovery, and separate source and caller grants. | LocalNet tested scoped Outcomia lifecycle events, restart and revocation. |
| Typed application queries | Party-scoped REST and GraphQL, model projections, generated TypeScript types, exact filters, sorting, pagination and aggregates. Also supports lineage and typed joins. | LocalNet tested filtered Outcomia and PoC queries and exact aggregates. Typed joins were tested on owned PostgreSQL. |
| Event delivery and history | Canonical snapshot bootstrap, resumable lifecycle feed and experimental as-of contract reads. | Seven retained LocalNet PoC contracts matched the as-of inventory. A separate bootstrap check resumed after an API restart between pages. |
| Metadata and operations | DAR metadata extraction, package-upgrade planning, staged model rebuilds and PostgreSQL backup and restore. | A LocalNet staged rebuild covered 261 contracts, with resume, rights revocation and rollback. |
| Indexed per-contract reconciliation (v1) | Exact, versioned checks over one indexed snapshot with pinned models, projection-drift checks, REST and GraphQL. Report format 2 records scope and input fingerprints. | Seven retained LocalNet PoC contracts covered violation, denial, revocation and restart. |
| Grouped policies (v2) | Exact offline fixture evaluation and pinned multi-model schema preflight. | Published prerelease and offline fixture tests. |
| Official clients | TypeScript, Python and Java packages for current authorized query and reconciliation APIs. | Installable from [npm](https://www.npmjs.com/package/@cantongrid/sdk), [PyPI](https://pypi.org/project/cantongrid/) and [Maven Central](https://central.sonatype.com/artifact/io.github.kunal171/cantongrid-sdk). |

**Try the current build.** The [CLI quickstart](https://kunal171.github.io/cantongrid/guide/quickstart.html)
runs the stable release on a local fixture. The [LocalNet PoC](https://kunal171.github.io/cantongrid/guide/localnet.html#the-poc)
walks through indexing a Daml contract lifecycle. The
[reconciliation guide](https://kunal171.github.io/cantongrid/guide/reconciliation.html)
shows how to evaluate a v2 fixture and check its model bindings. See the
[verification record](https://github.com/kunal171/cantongrid/blob/main/docs/verification.md)
for the environment and evidence behind each result.

The [Outcomia walkthrough](https://github.com/kunal171/cantongrid/pull/80)
and [BitDynamics DEX example](https://github.com/kunal171/cantongrid/pull/81)
are open PRs with synthetic fixtures. The [merged coverage experiment](https://github.com/kunal171/cantongrid/pull/85)
reproduces missing-inventory and repaired-breach cases with synthetic inputs
and owned PostgreSQL. The grant would connect these checks to authorized
indexed v2 inputs and validate the full flow on a remote participant.

**What this grant adds:**

1. **Indexed cross-contract invariants.** The existing version 2 policy format declares:
   - 1–4 inputs, each a model over one template;
   - a typed group key shared by every input (for example the market key);
   - count and sum measures;
   - per-input cardinality: `any`, `at_least_one` or `exactly_one`;
   - checks that compare measures and derived fields.

   It follows these rules:
   - a verified empty contribution is absent unless the policy explicitly
     defines it as zero. Unknown or incomplete scope is unavailable;
   - two inputs cannot select the same template, which blocks double counting;
   - every limit is a hard budget, and going over it gives `unavailable`;
   - version 1 policies are unchanged.
2. **Financial reconciliation layer.** These rules apply to every measure and
   check:
   - **Asset-scoped quantities.** Every sum declares its asset or unit, either as
     a constant or taken from a group field such as an instrument ID. One policy
     can then check many assets, one group per asset. Measures in different
     assets cannot be added or compared; the compiler rejects the policy.
   - **Exact amounts.** Daml `Numeric` values keep their declared scale, with no
     implicit rescaling. `Int64` sums widen safely. An overflow gives
     `unavailable`, never a wrapped or rounded total.
   - **Directional checks.** A check can be `=`, `≥` or `≤`, so "backing covers
     liabilities" is a check in its own right, not an equality with a tolerance.
   - **Ratios without division.** With collateral and debt supplied in the same
     declared unit, `collateral × 100 ≥ debt × 150` is checked exactly.
     External prices or valuation are outside the policy engine.
   - **Declared rounding tolerance.** The default is zero. A policy may declare
     a tolerance as an exact amount in the measure's own asset and scale, such as
     one smallest unit for a pro-rata fee split, up to a fixed maximum. The
     tolerance is part of the policy fingerprint. Reports count groups that pass
     exactly separately from groups that pass only within the tolerance.
   - **No prices, FX or valuation.** Nothing is converted between assets, so a
     check never depends on a price feed.
3. **One evaluation path.** Offline fixtures and indexed reads run the same Rust
   grouping and arithmetic. SQL only selects and verifies inputs. All inputs are
   read in one snapshot at one completed source boundary, with each input's
   active model revision pinned. Leases and grants are rechecked before and after
   the read. Compare observed group keys with a separately sourced, authorized
   inventory at the same boundary. Equal counts alone do not establish coverage.
   An unavailable or mismatched required inventory yields `unavailable`.
4. **Indexed API.** The existing operator-pinned REST and GraphQL endpoints gain
   version 2 policies through additive fields. The existing guards stay:
   authentication before lookup, full scope before name resolution, and final
   delivery checks.
5. **Financial policy library.** Each template documents its assumptions,
   required fields, assets, tolerance and counterexamples:
   - **backing and coverage:** reserves ≥ liabilities, per asset;
   - **collateral ratio:** collateral ≥ a declared ratio of the debt it backs;
   - **supply conservation:** minted − burned = outstanding holdings;
   - **balance partition:** free + locked = total;
   - **escrow coverage:** locked funds = what open orders require;
   - **settlement balance:** buy notional = sell notional + fees;
   - **fee allocation:** the platform share plus the operator share equals the
     fee pool, within a declared rounding tolerance;
   - **reference mapping:** binary supply conservation on Outcomia's Canton
     contracts (`MarketReserve`, `PositionLot`, `LimitOrder`).
6. **Reproducible check reports.** A versioned report binds the policy, pinned
   models, source identity, dated boundary, coverage and result. An authorized
   operator can recompute it from retained inputs with `verify` and compare its
   digest with a trusted reference.
   - Record the declared population, its provenance, and the checked portion.
     The application team vouches for an operator declaration. A matching
     inventory does not establish global ledger completeness.
   - Retain outcomes over a declared schedule. Export passes, violations,
     unavailable checks and identifiable missed runs with the same format.
   - Keep event, contract and group details and monetary amounts operator-only.
     Share a summary voluntarily, including counts only where disclosure is
     authorized. A matching digest does not establish solvency or compliance.
7. **Clients.** Extend the existing TypeScript, Python and Java packages for
   the funded invariant endpoints. Use the existing Rust crates and CLI for
   compiler and verification access. Publish compatibility guidance and shared
   vectors for exact values, result states, authorization errors and report
   format. The funded work covers incremental invariant support in these
   clients. The existing general query clients are prior work.
8. **Remote evidence.** The full flow is run and recorded on an authorized DevNet
   or TestNet participant, kept separate from LocalNet evidence.

### 3. Architectural Alignment

**RFP 20 requirements:**

| RFP 20 asks | CantonGrid Invariants |
| --- | --- |
| Which data it requires | Authorized active contracts for policy inputs and the expected group inventory, plus source rights and completed-boundary evidence |
| Node-local, application-provided or public | Node-local: the operator's own PQS and read-only Ledger API rights check. The application provides the policy and may provide a declared inventory for a pilot. The funded indexed coverage check uses an authorized inventory at the same boundary. |
| Behaviour if involved-party metadata stops being public | No change. It never uses Mediator or other protocol metadata. |
| Privacy, access control, selective disclosure | <ul><li>The source user's current rights bound the input.</li><li>Every evaluation requires the caller to cover the policy's full party scope; partial visibility never becomes a partial total.</li><li>Shareable summaries carry a dated boundary reference and coverage information. Contract IDs, raw offsets and monetary amounts stay in the operator scope.</li><li>Group-level findings, including shortfall amounts, are operator-only and revocable.</li><li>The SDKs get no access the caller doesn't already have.</li></ul> |

RFP 20 names "reporting" and "auditability" as goals. This proposal provides the
checking and evidence part of that.

**Relationship to funded and proposed work.** This is the boundary we commit to.

| Project | What it does | How this proposal relates |
| --- | --- | --- |
| **PQS (#67)** | Participant-local source of ledger data | Read-only consumer through its documented SQL functions. No PQS changes, schema migrations or writes. |
| **[Canton Index (#319)](https://github.com/canton-foundation/canton-dev-fund/pull/319)** | Configurable PQS filters and materialized documents. [v0.11.0](https://github.com/InfraDAO/canton-indexer-releases/releases/tag/v0.11.0) ships the CLI and server image. The filter authoring and reader milestones passed acceptance. | Shared PQS and projection foundations. This request covers exact invariant evaluation, authorization and completeness evidence, and report verification. It includes an offline fixture over Canton Index documents if a compatible public export is available. The fixture carries unverified coverage. |
| **[Noves Canton Subledger (#970)](https://github.com/canton-foundation/canton-dev-fund/pull/970)** | A proposed accounting subledger covering authorized holdings, journals, period close, GL exports and audit evidence. | Both proposals include evidence. CantonGrid checks consistency between an application's own reserves, positions and escrow in their declared units. The project does not generate accounting journals, close periods or map GL exports. |
| **RFP 17 SDKs ([Rust SDK #407](https://github.com/canton-foundation/canton-dev-fund/pull/407), dApp and Wallet SDKs)** | Canton Ledger API and wallet clients. | These SDKs can be used alongside CantonGrid. Funded clients query the CantonGrid invariant API and do not submit ledger commands. |
| **Daml Shell (#752), DPM Trace (#327)** | Interactive PQS investigation, transaction tracing | Not in scope. Invariant reports may link to these tools for investigation. |

**Other components:**

- **Ledger API:** read-only, used only to check current user rights.
- **CIPs:** policies operate on the DAR's own types. Nothing is special-cased for
  any one application.

### 4. Backward Compatibility

CantonGrid reads the application participant's local PQS and checks its rights
through the Ledger API. It submits no ledger commands and changes neither the
Canton protocol nor the PQS schema. Within CantonGrid:

- version 1 policies, fingerprints, manifests and API responses are unchanged;
- version 2 is additive;
- the only planned owned-destination migration is for stored reports (M3). It is
  explicit and checksummed, with backup-based rollback documented;
- PQS is never migrated or written to;
- the existing SDKs document their compatible API versions. The funded API
  changes are additive.

### 5. Security and operations

- **Source and workload.** The operator provides a read-only Ledger API user
  and a SELECT-only PQS role. Run bounded, timeout-limited reads. Record query
  and latency measurements on the acceptance workload, including a limit
  overrun that returns unavailable.
- **Evidence and retention.** Keep raw inputs and operator detail in the
  operator's environment. Check current grants before reading or exporting
  evidence. Test revocation, confidential fields in exports, and recomputation
  after evidence expires. Document which retained records and backups are
  required to reproduce a run.
- **Remote prerequisite.** Start seeking an authorized DevNet or TestNet
  participant during M1. Confirm the supported Canton, PQS schema and
  read-only roles before the M3 run. Keep authorization, compatibility and
  validation failures visible. The LocalNet workflow remains reproducible if
  remote access is delayed, and M3 still requires remote evidence.

---

## Milestones and Deliverables

### Milestone 1: Coverage semantics and conformance

**Already demonstrated.** The v2 offline compiler, exact grouped evaluator and multi-model preflight are
published. A runnable prototype catches omitted and substituted market keys.
[Prerelease](https://github.com/kunal171/cantongrid/releases/tag/v0.5.0-alpha.5)
· [Coverage experiments](https://github.com/kunal171/cantongrid/pull/85)

**Remaining for acceptance.** Publish the reviewed inventory and evidence semantics and the
conformance suite, including cases where the required inventory is unavailable.

- **Committed date:** Week 4 after approval.
- Define scope, typed inventory keys, asset units, absent versus zero, source
  boundaries, result states and evidence budgets.
- Add checks for an omitted market, a same-count substitution, a legitimately
  empty group, mismatched units, and tolerance boundaries. Use the published
  offline v2 engine and preflight as the baseline.
- **Value metric:** A Canton APIs SIG member or PQS maintainer reviews the
  semantics. Publish the feedback and a runnable fixture suite.

### Milestone 2: Indexed grouped evaluation and policy library

**Already demonstrated.** Indexed v1 reconciliation already works over authenticated REST and GraphQL,
including the LocalNet permission and restart controls. The three published
clients use those APIs. Synthetic Outcomia and BitDynamics policy examples
are available for review.
[Verification](https://github.com/kunal171/cantongrid/blob/main/docs/verification.md)
· [Client SDKs](https://kunal171.github.io/cantongrid/guide/client-sdks.html)

**Remaining for acceptance.** Connect v2 evaluation to a single authorized indexed snapshot, complete
the policy library and client support, and reproduce the result on LocalNet
with an independent calculation.

- **Committed date:** Week 8 after approval.
- Read pinned models and the authorized inventory in one completed snapshot.
  Exercise concurrency, projection drift, pruned coverage, access revocation,
  and mixed assets. Require REST and GraphQL parity.
- Publish policy examples with assumptions and counterexamples for backing,
  collateral ratios, supply, free and locked balances, escrow, settlement, and
  fee allocation. Use Outcomia binary supply conservation as the reference.
- Add v2 API support and conformance fixtures to the published TypeScript,
  Python and Java clients. Preserve v1 behavior and report format.
- **Value metric:** A second operator reproduces a LocalNet run on real application
  contracts. An independent authorized snapshot calculation agrees with the
  engine, and the test includes a breach, restoration and access denial.

### Milestone 3: Reproducible evidence and remote validation

**Already demonstrated.** The v1 API already records scope and input fingerprints. The Outcomia
walkthrough exports ordered synthetic pass, violation and unavailable cases.
A separate owned PostgreSQL test reproduced a repaired breach through the
historical API.
[Evidence walkthrough](https://github.com/kunal171/cantongrid/pull/80)
· [Historical experiment](https://github.com/kunal171/cantongrid/pull/85)

**Remaining for acceptance.** Store indexed run evidence, implement independent recomputation and
scoped disclosure, and verify the full flow on authorized DevNet or TestNet.

- **Committed date:** Week 12 after approval.
- Store versioned evidence under explicit retention and access rules. Export
  an ordered review window against a declared schedule, with passes,
  violations, unavailable runs and identified omissions.
- Add `verify`, tampering and missing-evidence tests, and operator-only group
  findings. Publish report conformance fixtures and examples for the CLI and
  client SDKs.
- **Value metric:** Run ingestion, a v2 policy, report export and verification
  on an authorized DevNet or TestNet participant. Publish dated evidence and
  a safe-to-share example. Access is still pending and LocalNet does not
  satisfy this milestone.

### Milestone 4: Adoption

**Already demonstrated.** TrustCBRC has posted support for the evidence approach, and an assessor
has offered to join the walkthrough. The external examples use synthetic inputs.
[TrustCBRC comment](https://github.com/canton-foundation/canton-dev-fund/pull/1118#issuecomment-8213842770)
· [Assessor reply](https://forum.canton.network/t/9589/16)

**Remaining for acceptance.** Two external teams use a policy on their own contracts and provide evidence
of use. Write one case study with an adopting team.

- **Committed Date:** Month 6 after approval
- **Focus:** External teams checking their own applications
- **Deliverables / Value Metrics:**
  - At least two external teams, not affiliated with the author (validator
    operators or application teams), each running at least one financial
    invariant policy against their own contracts, through the API, CLI or an SDK,
    in development or production.
  - Evidence for each team: a dated operator confirmation or public
    reproduction record identifying the environment, policy and observed run.
    Share only an approved summary. A policy or configuration by itself does
    not establish that a team used it.
  - One case study written with an adopting team.

[TrustCBRC's support](https://github.com/canton-foundation/canton-dev-fund/pull/1118#issuecomment-8213842770)
and the [assessor discussion](https://forum.canton.network/t/9589/16) informed
the evidence format and January walkthrough plans. The proposed invoice
financing example uses a synthetic case. Those discussions and the Outcomia
and BitDynamics fixtures do not count as adoption.

**Adoption plan.** Recruit Canton application teams and validator operators
through the Canton APIs SIG and the proposal thread. Start with teams that
have reserves, escrow, or collateral to check. Provide a fixture and a short
onboarding walkthrough, then help each operator map one policy to its own
authorized contracts. Ask them to reproduce the result and confirm use in
an approved issue, discussion or case study. The application team keeps
control of what it shares.

---

## Acceptance Criteria

The Tech & Ops Committee will evaluate completion based on:

- Deliverables completed as specified for each milestone
- Demonstrated functionality or operational readiness
- Documentation and knowledge transfer provided
- Alignment with stated value metrics

Project-specific conditions:

- **M1** is accepted only if a policy that mixes assets is rejected at compile
  time, and a group outside its declared tolerance is reported as violated.
  Incomplete inventory or an equal-count substitution must also return
  unavailable under the required coverage policy.
- **M2** is accepted only if every negative case fails closed, with a documented
  code. An incomplete input that yields "satisfied" fails acceptance. The SDKs
  must pass the same conformance vectors as the server.
- **M3** is accepted only with evidence from DevNet or TestNet; LocalNet results
  alone do not count. If an authorized participant cannot be obtained, the author
  will report the blocker. M3 is then not claimed until the evidence exists.
- **M4** is accepted only with evidence from two external teams. The author's own
  applications, including Outcomia, do not count.

---

## Funding

**Total Funding Request:** 896,861 CC

**Budget target:** USD 80,000. The original conversion uses USD 0.0892 per
CC, the 30-day average cited for 2026-11-24 (CoinGecko). USD 80,000 divided by
0.0892 is approximately 896,860.99 CC, rounded to 896,861 whole CC. The request
and payments are denominated in CC. The USD estimates use that historical rate.

**Effort estimate:** about 540 engineering hours over 12 weeks for M1 to M3.
The remaining work covers inventory semantics and conformance, indexed
evaluation and LocalNet testing, then retained evidence and remote validation.
Existing SDK releases and offline evaluation are outside that estimate.
Adoption support continues through month 6.

### Payment Breakdown by Milestone

| Milestone | Target share | USD budget | Requested CC |
| --- | ---: | ---: | ---: |
| M1 | 20% | 16,000 | 179,372 |
| M2 | 25% | 20,000 | 224,215 |
| M3 | 25% | 20,000 | 224,215 |
| M4 | 30% | 24,000 | 269,059 |
| **Total** | **100%** | **80,000** | **896,861** |

Each payment is due upon committee acceptance. M4 includes the whole-coin
rounding remainder and ties about 30% of the request to external adoption.

### Volatility Stipulation

The project duration is 6 months. Should the project timeline extend beyond 6
months due to Committee-requested scope changes, any remaining milestones must
be renegotiated to account for significant USD/CC price volatility.

---

## Co-Marketing

Upon release, the implementing entity will collaborate with the Foundation on:

- Announcement coordination
- A case study or technical blog (the M4 case study)
- Developer or ecosystem promotion

The author will also present the financial policy library and the SDKs to the
Canton APIs SIG after M2.

---

## Motivation

- **Lowest-rated area.** Transaction debugging and observability is the
  lowest-rated area in the Foundation's DevRel surveys: 2.55 in Q1, and 3.26 and
  still tied for lowest in Q2 (2026–2028 strategic roadmap).
- **The cost of failure.** Applications that move value across many contracts
  need more than a way to read them. They need to know when the contracts stop
  agreeing. A reserve that no longer backs its positions, collateral that falls
  below its ratio, or fees that don't add up to their shares is a financial
  incident, not a display bug.

Teams that implement these checks in application code or ad hoc SQL have
to guard against common errors:

- use floating-point aggregates, or JavaScript numbers that lose precision above
  2^53;
- treat missing rows as zero;
- add amounts in different assets together;
- ignore which parties' data the query could actually see.

That last point matters on Canton. A check that can see only part of the data
can report "all clear" while hidden contracts disagree. CantonGrid Invariants
makes the checks shared and exact, and makes coverage explicit: an evaluation
that cannot see everything says "unavailable" instead of "satisfied".

The Rust engine provides the shared evaluator. The published TypeScript,
Python and Java clients let teams use the checks from backends, notebooks
and CI with consistent result states and exact values.

M4 is how this proposal measures whether the benefit is real. The author does
not claim adoption that has not happened yet.

---

## Rationale

**Why this work alongside Canton Index and Noves?**

An application developer can use a document index for data retrieval and a
subledger for accounting. This work provides the application-level financial
check: pin the policy and data boundary, verify coverage of the expected
population, and produce evidence the application team can choose to share.

**Why a financial layer rather than generic sums?** Generic aggregation gets the
hard cases wrong: absent versus zero, mixed assets, ratios that lose precision
through division, and rounding that is silently accepted. Making these rules
part of the policy language means that every policy in the library, and every
policy a team writes, follows them.

**Why extend the existing SDKs?**

Teams can use their current TypeScript, Python or Java clients to run the
new checks. Shared vectors cover result states and exact encodings across
the clients and the Rust engine.

**Why deterministic policies rather than plugins or SQL?**

- Policies are data with a fingerprint, so they can be reviewed, pinned and
  reproduced.
- Arbitrary SQL or code would make results unreproducible and could bypass the
  authorization checks.

**Why "unavailable" instead of best effort?** On a privacy-preserving ledger, a
silently partial check is worse than no check.

**Known limits, stated up front:**

- **Evaluation boundary.** Funded checks evaluate active state at a completed
  boundary. Stored reports cover the scheduled runs. Transaction-by-transaction
  historical reconciliation remains separate roadmap work.
- **Supported field types.** List elements and variant payloads can't be used as
  inputs yet. That rules out some multi-outcome invariants, which are documented
  as gaps.
- **Token Standard holdings.** Interface views, such as CIP-0056 holdings, are
  not supported yet. A check can use a concrete holding template once its DAR is
  indexed. Cash backing held through interfaces is documented as a gap.
- **Assets and units are declared, not proven.** CantonGrid enforces consistency
  between them, but cannot prove that a field really holds a given asset.
- **No valuation.** Checks never compare different assets, so they can't say
  whether a multi-asset portfolio is solvent in total.
- **Web application credentials.** Resolve scoped caller credentials on the
  backend. Keep operator credentials and findings on the server.
- **Remote evidence depends on access.** It depends on getting an authorized
  participant (M3).

---

## Sustainability

Kunal Agarawal will maintain CantonGrid. Outcomia is the author's development
workload and reference example. The public policy fixtures, CLI and SDKs
remain usable by other Canton teams under Apache-2.0.

For 6 months after M4, the author commits to:

- security fixes;
- compatibility with new PQS and Scribe releases;
- SDK releases in step with API changes, with the conformance vectors kept
  current;
- triage of public issues;
- keeping the financial policy library current.

This maintenance is included in this request. The repository is
Apache-2.0-licensed and its contribution and security policies are already
published. The SDKs use the same license and policies.
