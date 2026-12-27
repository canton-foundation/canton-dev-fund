# Paired snapshot recovery drills for Canton validators

## Development Fund Proposal

### Proposal Information

**Author** [Sonel](https://github.com/bysonel)

**Organization** Individual

**Proposal Type** RFP-aligned proposal

**RFP** RFP 23, Validator and Shared Infrastructure Security and Resilience

**Champion** Needs Champion

**Total Funding Request** 160,000 CC

**Project Duration** 4 months

**Status** Submitted

**PR** See the submitting pull request

**Created** 2026-12-27

**Approved** Pending

**Label** node-deployment-operations

## Abstract

A Canton operator can restore two PostgreSQL snapshots successfully and still have a pair that violates the required backup order. The [validator backup guide](https://docs.canton.network/global-synchronizer/production-operations/validator-backups) requires the validator app backup to finish before the participant backup starts. I propose an open source tool for operators to select a pair, rehearse both restores in isolation and document what they actually recovered.

## Specification

### 1. Objective

An on-call engineer should be able to identify the latest snapshot pair that meets the applicable Splice backup rules and has passed an isolated restore drill for this validator.

The first release covers separate AWS RDS for PostgreSQL instances and PostgreSQL deployments on Kubernetes with one CSI volume per database. It excludes shared instances, replicas, multi-volume databases, continuous recovery and restoration across a synchronizer upgrade. The tool must identify unsupported layouts before a drill starts.

### 2. Implementation Mechanics

I will build a Go command-line tool and two reference workflows. The tool reads metadata locally. The operator retains control of credentials, restoration and cleanup.

1. **Select a pair.** Match operator-provided node, network, migration and database roles to source records. Check age, order and the applicable retention window. A copy may have a different [RDS creation time](https://docs.aws.amazon.com/AmazonRDS/latest/APIReference/API_DBSnapshot.html). A [CSI snapshot](https://github.com/kubernetes-csi/external-snapshotter/blob/master/client/apis/volumesnapshot/v1/types.go#L149-L171) can be ready now without recording when it became ready. Preserve the original job events. For new drills, record the first backup's completion before requesting the second. Report missing evidence as unknown and exclude that pair from automatic selection.
2. **Rehearse the restore.** The operator reviews a plan, then uses an isolated AWS environment or a dedicated Kubernetes test cluster. Each workflow uses the provider's restore mechanism. It checks target isolation and resource limits before it runs. The tool never boots a validator, starts a participant or joins the live network.
3. **Check both databases.** In read-only sessions, verify the expected database roles, schema versions and operator-approved recovery markers against a local manifest. Support one documented Splice release first. Reject swapped roles, an incompatible migration and missing required markers. An unreadable marker gives an unknown result. A successful check establishes only the database state observed in that drill.
4. **Report and clean up.** Record the rule version, decision, reason, elapsed time and confirmed recovery points where available. Keep source identifiers local. Share only an operator-reviewed summary without ledger rows, addresses, credentials or keys. Require cleanup confirmation and flag any resources left behind.

### 3. Architectural Alignment

The [RFP 23 roadmap](https://github.com/canton-foundation/canton-dev-fund/blob/main/2026-2028-strategic-roadmap.md) calls for reusable recovery tests for self-hosted and managed validators. The [Reentry proposal](https://github.com/canton-foundation/canton-dev-fund/blob/75aa9f8c84994bec5d0cdcc8846c83635d4bc9ee/rfps/security-assurance-incident-readiness/2026-12-RFP-23-Equilibrium-Validator-Reliability-Suite.md#L588) explicitly leaves cloud and volume snapshots undetermined. I will offer its maintainers an adapter for these two cases. I will publish the evidence format separately so an operator can use it even if Reentry changes. No protocol change or new Canton service is required.

### 4. Backward Compatibility

No backward compatibility impact. Existing backup schedules and production databases stay under operator control.

## Milestones and Deliverables

Dates run from the agreed start. I will invite a self-operated validator team and a managed provider through the Node Deployment & Operations SIG. Neither has committed yet. I will run the first two milestones in my own test environments. Operator participation is required for milestones 3 and 4.

### Milestone 1: Reproduce backup selection decisions

By day 21, publish the Go selector, the evidence format and an offline test suite for RDS and CSI. For each backend, include an ordered pair, an overlapping pair, a missing completion event and a pair from different migrations. Publish the original event timelines and expected decisions separately from the selector output.

A reviewer can run one command without cloud credentials. The selector must choose the latest eligible pair, reject overlap and mismatched migrations, and return unknown when completion evidence is missing. Removing just the first completion event from an otherwise valid history must prevent automatic selection.

### Milestone 2: Restore both databases on RDS

By day 56, restore a valid pair on isolated RDS instances with test data for one documented Splice release. Publish the runbook, redacted job history, expected recovery markers and a replayable decision log. Compare the result with a manual review of the same history. Demonstrate that a copy without the original timing evidence remains unverified and that a missing required marker fails the drill. Report restore time and confirm cleanup.

### Milestone 3: Run a Kubernetes drill with an operator

By day 91, publish the CSI workflow, supported driver and PostgreSQL versions. An independent operator must run the workflow on an isolated test cluster and compare it with their usual procedure on the same snapshots. Demonstrate a valid restore, reversed database roles and an incompatible migration. Publish an operator-approved report with the decisions, hands-on time and cleanup result.

### Milestone 4: Verify repeat use by two operators

By day 112, a second operator must complete an RDS drill and compare it with their existing procedure. Both teams must then repeat their respective drills with fresh backup pairs without my intervention. Publish both anonymized reports, the release, the maintenance guide and outstanding limitations. If participation falls short, report the gap to the committee. My own runs cannot count toward adoption.

## Acceptance Criteria

The primary outcome is two independent teams repeating the drill, one on each backend. Each team records its baseline decision and hands-on time before testing the tool. Job history and preselected test markers establish the expected outcomes. Each invalid case must fail, incomplete evidence must remain unverified and a valid pair must restore with both sets of markers present. Record disagreements with the baseline, elapsed restore time, operator time and remaining resources. A failed cleanup or an unverified valid case blocks acceptance of that drill. Network rejoining, key recovery and production failover remain outside these results.

## Funding

**Total Funding Request** 160,000 CC for 16 weeks of part-time work within four months. This covers development, my test infrastructure, documentation, pilot support and six months of maintenance. Operators must approve their own test infrastructure and spending before a drill. The project will not request access to production accounts.

### Payment Breakdown by Milestone

- Milestone 1: 24,000 CC upon committee acceptance.
- Milestone 2: 48,000 CC upon committee acceptance.
- Milestone 3: 48,000 CC upon committee acceptance.
- Milestone 4: 40,000 CC upon committee acceptance.

### Volatility Stipulation

If committee-requested changes extend the project beyond nine months, remaining milestones must be renegotiated to account for significant USD/CC price volatility.

## Co-Marketing

I will offer the Foundation a technical walkthrough and a short article comparing the two drills. Operators choose whether to be named.

## Motivation

An [operator asked how to recover both databases](https://forum.canton.network/t/database-backup-and-disaster-recovery/8107). [Figment describes exercising three failure scenarios](https://www.figment.io/insights/why-disaster-recovery-is-core-to-canton-validator-operations/), and [Canton recommends managed PostgreSQL](https://docs.canton.network/global-synchronizer/production-operations/validator-postgres-migration) for Kubernetes operators moving off its old chart. The initial target is two independent teams. I have no reliable count of validators using these snapshot layouts. I will report the number of eligible deployments among respondents and the share that repeat a drill.

## Rationale

An ordered script can prevent overlap on a new backup. [AWS Backup](https://docs.aws.amazon.com/aws-backup/latest/devguide/restore-testing-validation.html) already runs restore tests and accepts custom validation. The work worth sharing is the Canton-specific validation across two databases and two storage systems, including cases where a backup cannot be trusted from the available records. The pilot will measure whether that shared work saves operators time.

I operate AWS services and deploy workloads on Kubernetes. In two recovery drills for an internal platform I restored data on isolated hosts and checked transactions, permissions and VM creation. I will ask Canton operators to review the release-specific checks before use.

### Maintenance

I will publish the tool and workflows under Apache 2.0 and maintain the supported versions for six months after release. I will review compatibility reports monthly and document how operators can add version-specific checks. Unsupported versions will return an unknown result.
