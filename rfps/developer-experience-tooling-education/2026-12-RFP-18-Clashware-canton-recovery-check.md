## Development Fund Proposal

| Field | Details |
|---|---|
| **Author** | Kamyar Taher (@KamyarTaher) |
| **Organization** | Clashware Sàrl |
| **RFP** | RFP-18 |
| **Champion** | Needs Champion |
| **Total Funding Request** | 300,000 CC |
| **Project Duration** | 5 months |
| **Status** | Needs Champion |
| **PR** | #1385 |
| **Created** | 2026-12-28 |
| **Approved** | Pending |
| **Label** | canton-apis |

---

## Abstract

Canton applications copy their contracts into PostgreSQL and act on that copy. After a dropped connection the copy can go wrong. The application may miss a contract, show one that no longer exists or never finish its first import. **Canton Recovery Check** is a CI test for this. It breaks the connection on purpose, restarts the application and compares its rows and cursor with the ledger page by page, so a team learns which page went wrong before its users do. We reproduced an interrupted first import on Participant Query Store (PQS) 3.8.1, the query store this fund helped open-source. The prototype now accepts a clean PQS export using the last visible event through each boundary. PQS would be the first project we test in full. Half the funding depends on two independent teams using the check for four weeks each.

## Specification

### 1. Objective

Give a developer a CI test that identifies the first page where an application loses, duplicates or misclassifies a visible contract after a restart or redelivery.

- PQS maintainers documented [a stalled first import](https://github.com/digital-asset/participant-query-store/issues/144) and [a watermark that stands still when no transaction matches](https://github.com/digital-asset/participant-query-store/issues/206). Proposed fixes are [#288](https://github.com/digital-asset/participant-query-store/pull/288) and [#310](https://github.com/digital-asset/participant-query-store/pull/310). To find [reassignments in flight](https://github.com/digital-asset/participant-query-store/issues/142) on 3.8.1, we paired separate rows. At least [10 Canton Network applications](https://github.com/canton-foundation/canton-dev-fund/pull/67) use PQS, according to its grant.
- On 29 December 2026 we stopped and restarted PQS 3.8.1 locally with Canton 3.8.1 and PostgreSQL 16.15. Its rows matched all six snapshots, including a contract in flight. Our original check rejected the second cut because it expected the page boundary at 42. PQS had saved 40, the last visible event.
- On 31 December the verifier accepted all six cuts from a [fresh sandbox run](https://github.com/KamyarTaher/canton-recovery-poc/tree/0ba252ee861e289764224676c683d0551c8c2946/fixtures/pqs-3.8.1) with the saved PQS offsets unchanged. The sandbox had contracts for one party and PQS read all parties. This run leaves multi-party filtering untested.
- For the interrupted import on 29 December, we delayed event writes with a table lock and dropped the database connections. Five retries in 30 seconds failed on a duplicate key, followed by nine failed attempts from a fresh process. Killing PQS at the same point also prevented recovery. On 31 December both interruptions again left the first checkpoint unset during the observation window. The same delay without interruption allowed the initial import to finish. These are internal results. No outside reproduction is confirmed.
- ChainSafe [reported a double credit on replay](https://github.com/ChainSafe/canton-middleware/issues/446). PostgreSQL skipped the duplicate holding insert, but the balance changed twice. A [reviewer seeded a balance error](https://github.com/canton-foundation/canton-dev-fund/issues/922#issuecomment-7903231590) to test [ChainSafe's reconciliation tool](https://chainsafe.github.io/canton-middleware/grant/m3). Our check covers contract state and cursors. A balance-only error still needs an amount check.
- A [MainNet operator](https://github.com/digital-asset/canton/issues/598) reported three archived contracts still appearing active in Ledger API snapshots for over seven weeks. The archives were visible in the update stream. If those sources disagree, the verifier stops with `ACS_DISAGREES` before checking the application at that boundary.
- [Equilibrium's review of Rust SDK 0.1.4](https://github.com/canton-foundation/canton-dev-fund/issues/554#issuecomment-5268102996) found that typed gRPC snapshot reads omitted incomplete reassignments. The [maintainers reported addressing the findings in M2](https://github.com/canton-foundation/canton-dev-fund/issues/554#issuecomment-5387893643). We test the corresponding in-flight state through JSON Ledger API v2.

### 2. Implementation Mechanics

1. Record a bounded update stream and a separate active contract set (ACS) at the start and at each page's upper offset. Pin one participant, party and filter. Include incomplete reassignments. A [developer reported conflicting paging behavior](https://github.com/canton-network/cf-docs/issues/2404), so we test continuation tokens against each supported version.
2. Feed the initial snapshot and each page to the application's own consumer in an isolated database. Disconnect before commit and check that neither rows nor cursor advanced. Commit, simulate a lost acknowledgement and redeliver the page. Rows and cursor must stay unchanged on retry.
3. Read rows and cursor in one transaction. The offline Python verifier compares the ACS, replayed updates and the application's export. It matches reassignments by contract, reassignment ID, source and destination. Both cursor rules compare rows at the upper page boundary. The reference consumer saves `highestPageOffsetInclusive` (`--cursor page`). For the recorded PQS run, `--cursor last-event` checks the last visible transaction or reassignment so far, starting at the initial snapshot offset. Empty pages retain the previous watermark. A watermark of 40 alone cannot prove coverage through 42. In the sandbox we also recorded the requested stop and process exit at each boundary.
4. Use `--cursor auto` to identify one consistent convention across a sample, then pin it in CI. A switch between distinguishable rules fails, as does saving 41 on the page ending at 42. When every pair of expected offsets agrees, the verifier reports `indistinguishable`.

The [pinned prototype](https://github.com/KamyarTaher/canton-recovery-poc/tree/0ba252ee861e289764224676c683d0551c8c2946) includes the PQS example and a separate reference SQL consumer with a synthetic Canton Open Source 3.8.1 history recorded at two page sizes. With one update per page a contract is in flight at 52 and active on its destination at 55. With two updates per page both events fall inside one page, hiding the incorrect status at 52. Run `python3 -B check_fixture.py` to replay both saved exports offline. It checks six clean boundaries per export and rejects a missing row, an incorrect in-flight state, an impossible offset and a change of cursor convention in each.

The earlier [Linux CI run](https://github.com/KamyarTaher/canton-recovery-poc/actions/runs/52285889071) passed 4/4 jobs. At [feeacb8](https://github.com/KamyarTaher/canton-recovery-poc/tree/feeacb8216e409e8022754260110185a010f2e45), 37/37 tests passed locally, including 27 offline and 10 on live PostgreSQL 16.15. On macOS, 0/157 interrupted runs left temporary cluster directories. We sent SIGTERM to `pg_demo.py` during setup 79 times and after PostgreSQL reported ready 78 times. On 31 December the new prototype passed 47/47 tests locally with PostgreSQL 16.15 on Python 3.9 and 3.12. Its 37 offline tests also passed on Python 3.15. These are internal checks.

Funding would cover a versioned export format, integration adapters, compatibility tests, documentation and pilot support. We charge nothing for the existing prototype.

### 3. Architectural Alignment

[RFP 18](https://github.com/canton-foundation/canton-dev-fund/blob/main/2026-2028-strategic-roadmap.md#L204-L206) covers testing frameworks and CI/CD pipelines. Teams keep their SDK, indexer and schema. Only local test code reads exports. CI publishes counts and reason codes. The verifier needs no network access, credentials or telemetry. No production data leaves the team.

The initial profile covers one participant, one party, a fixed filter and source-first reassignments. Restart and redelivery checks also work on one synchronizer. The reassignment case targets early adopters of [multiple synchronizers](https://github.com/canton-foundation/canton-dev-fund/pull/1367). A pruned start, unsupported version, changed scope or empty history stops verification. A pass covers the observed boundaries only. It cannot establish payload equality, settlement finality, external side effects or recording authenticity.

### 4. Backward Compatibility

No backward compatibility impact. The test requires no Canton, Splice or production schema changes. Existing commands still require the page boundary and keep their output format. Applications can select the last-event rule without rewriting their saved offsets.

## Milestones and Deliverables

Deadlines run from the start date agreed at approval. We are looking for a Tech & Ops Committee Champion without a conflict of interest.

| Milestone | Committed date | Deliverables and evidence of use |
|---|---|---|
| 1. PQS report and independent reproduction | Week 4 | Publish a tagged release, fixture provenance, supported versions, an export guide, a reusable PQS export script and tests of the cursor convention against the supported release. Report which recovery cases the current PQS release passes and fails, with the commands. One external engineer uses the guide unaided and confirms the clean run and both expected failures below. |
| 2. First integration | Week 10 | An external team enables the check in its normal CI. Its own PostgreSQL consumer passes both recovery cases and rejects a deliberately stale export. The maintainer supplies the integration change and run references. |
| 3. Sustained use | Month 4 | The first organization qualifies in four distinct weeks and keeps the check enabled. Its maintainer supplies dated runs, measured runtime and results before and after correcting a real or explicitly seeded regression. |
| 4. Second adopter and handover | Month 5 | A second organization meets the same integration and four-week tests on a different application. Its maintainer installs from the guide, reproduces a failure and confirms the fix. Publish both adapter examples, the compatibility matrix and handover materials. |

## Acceptance Criteria

**Reproduction.** From the pinned prototype root on Linux or macOS, with Python 3.9+, PostgreSQL 16.15 server tools and `TEST_PGHOST` unset, these commands must exit 0.

```sh
python3 -B ledger.py fixtures/ledger.json --candidate fixtures/consumer.json
python3 -B pg_demo.py
python3 -B pg_demo.py --trace fixtures/two-per-page.json
python3 -B -m unittest discover -s . -v
```

The first command must report `"candidateChecked": true`, six boundaries, one with a contract in flight, and five active contracts at the end. The replays must report six and four rollbacks respectively and the same counts for duplicate deliveries, including the initial load. All 37 original tests must run without skips, including 102 rejected inputs for the verifier and 83 for the SQL consumer. The pinned prototype adds ten cursor tests for a total of 47. Report additional release tests separately.

Run these two negative controls separately with `jq`. Each verifier must exit 1 with `PROJECTION_MISMATCH`. Removing the first row gives `cutsPassed: 0`. Marking the in-flight contract active gives `cutsPassed: 3` even though the final rows still match.

```sh
jq 'del(.cuts[0].contracts[0])' fixtures/consumer.json |
  python3 -B ledger.py fixtures/ledger.json --candidate /dev/stdin

jq '(.cuts[3].contracts[] | select(.pendingId != null)) |= (.pendingId = null | .target = null)' fixtures/consumer.json |
  python3 -B ledger.py fixtures/ledger.json --candidate /dev/stdin
```

**Application evidence.** Each team supplies the command that runs its consumer and generates these local files in test CI. The commands below use the default page rule. For a last-event consumer, append `--cursor last-event` to all three commands. The first two exports capture recovery after a disconnect before commit and redelivery after commit, respectively. Both checks must exit 0, report `"candidateChecked": true` and cover all recorded boundaries. For the third, the team substitutes the previous page's rows at one boundary where contracts changed. The check must exit 1 with `PROJECTION_MISMATCH` and `cutsPassed` equal to the number of earlier boundaries.

```sh
python3 -B ledger.py pilot-trace.json --candidate resumed.json
python3 -B ledger.py pilot-trace.json --candidate redelivered.json
python3 -B ledger.py pilot-trace.json --candidate stale.json
```

**Counting adoption.** There are zero confirmed pilots. Current sustained adoption is 0 of 2 target organizations. One organization counts once, regardless of applications, forks or reruns. The reproducer may join a pilot. Clashware, affiliates, paid endorsements and runs of the reference consumer alone do not qualify.

A week runs Monday through Sunday UTC. It qualifies with at least one passing recovery check in the team's regular CI. We will report invited, participating, withdrawn and qualifying organizations, passing runs over all attempts, and qualifying weeks over all weeks since integration. An expected rejection counts as a passed control only when its exit code, reason and boundary match.

Each milestone submission includes the release, commands, expected and actual results and written confirmation from the outside engineer or maintainer. For integrations, reviewers receive redacted CI references and must be able to verify identity and dates. Missing evidence leaves the milestone unpaid. The final payment lapses without a second qualifying adopter by month five.

## Funding

**Total Funding Request:** 300,000 CC

### Payment Breakdown by Milestone

| Milestone | Amount (CC) | Payment upon committee acceptance |
|---|---:|---|
| 1. PQS report and independent reproduction | 60,000 | Published PQS results and one external reproduction with both faults detected |
| 2. First integration | 90,000 | One application pipeline enabled |
| 3. Sustained use | 75,000 | First organization qualifies for four weeks |
| 4. Second adopter and handover | 75,000 | Second organization qualifies and handover verified |
| **Total** | **300,000** | **No advance** |

Funding is fixed per accepted milestone with no hourly billing. The committee may stop after any milestone. Clashware will provide a Canton Party ID able to receive CC on each accepted milestone's GitHub issue and confirm it separately by email from `clashware.com`. KYC/KYB requirements remain open pending written confirmation.

### Volatility Stipulation

Clashware bears CC price changes for the five-month grant. If committee-requested scope changes extend the project beyond nine months, the parties will renegotiate unpaid milestones at month nine to account for significant USD/CC volatility.

## Co-Marketing

Clashware will coordinate a written release announcement with the Foundation and publish a worked example. Any adopter case study requires the team's permission.

## Motivation

A [Canton Index reviewer](https://github.com/canton-foundation/canton-dev-fund/issues/818#issuecomment-7345386975) stopped the indexer, generated three transactions and checked that it caught up. Teams could repeat this kind of check on each release. We will first ask the two teams whose open issues describe such errors, the PQS maintainers and ChainSafe for its middleware. Then we will ask LLORIX, whose [recovery toolkit](https://github.com/canton-foundation/canton-dev-fund/pull/1345) covers commands. None has agreed yet. We will also recruit through the Canton APIs SIG. We cannot estimate what share of Canton applications use compatible projections. Our target is two independent teams.

### Maintenance and handover

Kamyar Taher will maintain the supported profile and fix regressions through month 12 from the start. Clashware funds the seven months after the grant. Kamyar will triage issues weekly and publish quarterly compatibility notes. Linux CI will run on every change and weekly, with Python 3.9, 3.12 and 3.15 offline and the full suite on Python 3.12 with PostgreSQL 16.15. Within 30 days of each new Canton release, he will publish a compatibility result or mark it unsupported. Support requires a fresh sandbox capture, paging checks and both recovery replays.

At month five we will publish tagged source, fixtures, tests, CI configuration, release instructions and open issues. Before support ends we will offer repository transfer to a willing Foundation or community maintainer. If nobody accepts, the last supported tag and a fork guide will remain public. The [existing code is Apache-2.0](https://github.com/KamyarTaher/canton-recovery-poc/blob/feeacb8216e409e8022754260110185a010f2e45/LICENSE). We propose MIT for new, standalone adapters and handover scripts. Existing files retain their license and notices. Offering those files under MIT as well would require written rights clearance.

## Rationale

The [PQS grant](https://github.com/canton-foundation/canton-dev-fund/pull/67) supplies a query store. Teams that use it get the check through our export script, and teams with their own tables write a small export. [FRED](https://github.com/canton-foundation/canton-dev-fund/pull/937) reloads Daml packages. The application's own schema and transaction boundaries remain under its team's control. A read-only export lets the team test those choices without replacing its consumer.

We will offer the check as a module for existing test suites. Open RFP 18 proposals cover [sandbox setup](https://github.com/canton-foundation/canton-dev-fund/pull/1059) and [wallet workflows](https://github.com/canton-foundation/canton-dev-fund/pull/888). The [SDK conformance author](https://github.com/canton-foundation/canton-dev-fund/pull/1110#issuecomment-7552424841) explicitly excludes application recovery. We will reuse compatible scenarios and fixtures.

A team can [record a run](https://github.com/canton-foundation/canton-dev-fund/pull/520) or [restore a sandbox](https://github.com/canton-foundation/canton-dev-fund/pull/604) and still need to verify committed rows. [Amount reconciliation](https://github.com/canton-foundation/canton-dev-fund/pull/1118) checks financial totals. [Command recovery](https://github.com/canton-foundation/canton-dev-fund/pull/1345) establishes whether a submission took effect. [Validator drills](https://github.com/canton-foundation/canton-dev-fund/pull/1383) test pairs of database backups. Our check inspects the downstream application at each saved cursor.

## Team

Clashware Sàrl (CHE-178.795.076, Lausanne, Switzerland) is applying as an external team. Kamyar Taher, co-founder, sole owner and managing director, is the implementation lead and primary contact.

Our pending Filecoin proposals concern service rewards and payment streams. Our pending Starknet proposal concerns a Cairo code inventory. The deliverables are separate. We will track deliverables and costs independently and never fund the same work twice. Before signing, we will agree on a written start date that protects the delivery schedule. If awards conflict, we will seek a later start or decline the conflicting commitment.

AI coding assistants helped write and review the prototype, tests, documentation and proposal. Kamyar is responsible for the submission, evidence and delivery. The prototype has had no independent audit.
