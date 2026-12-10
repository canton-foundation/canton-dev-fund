# Canton Validator Reliability Suite

| Field | Details |
| :---- | :---- |
| Author | Olli Tiainen <olli@equilibrium.co> |
| Organization | Equilibrium ([equilibrium.co](https://equilibrium.co/)) |
| RFP | RFP #23: Validator and Shared Infrastructure Security and Resilience |
| Champion | Heslin Kim, Zenith ([@heslin-zenith](https://github.com/heslin-zenith)) |
| Total Funding Request | Up to 5,760,000 CC base. Maintenance is priced separately at 330,000 CC per quarter for four quarters, 7,080,000 CC in all |
| Project Duration | ~6 months engineering, adoption window to month 12, quarterly maintenance |
| Status | Submitted |
| PR | Pending. Replaces [#747](https://github.com/canton-foundation/canton-dev-fund/pull/747), [#748](https://github.com/canton-foundation/canton-dev-fund/pull/748), [#749](https://github.com/canton-foundation/canton-dev-fund/pull/749) and [#861](https://github.com/canton-foundation/canton-dev-fund/pull/861) |
| Created | 2026-12-10 |
| Approved | Pending |
| Label | node-deployment-operations |

---

## Table of Contents

- [Abstract](#abstract)
- [Motivation](#motivation)
- [Specification](#specification)
  - [1. Objective](#1-objective)
  - [2. Implementation Mechanics](#2-implementation-mechanics)
  - [3. Architectural Alignment](#3-architectural-alignment)
  - [4. Backward Compatibility](#4-backward-compatibility)
- [Milestones and Deliverables](#milestones-and-deliverables)
- [Acceptance Criteria](#acceptance-criteria)
- [Funding](#funding)
- [Co-Marketing](#co-marketing)
- [Rationale](#rationale)
- [Why Equilibrium](#why-equilibrium)

---

## Abstract

Running a Canton validator well depends on knowledge that already exists but is scattered: the configuration Splice ships, the alert thresholds Digital Asset runs its own clusters against, the backup and recovery rules in the documentation, and answers that exist only in forum threads. An operator cannot check their node against any of it. Four of the twelve validator failures reported on the forum since January 2025, and a fifth in October 2026, were configuration departures that were readable on the node beforehand. Two new nodes this year, with empty wallets, could not accept a Canton Coin transfer. Splice 0.10.0 lifted that for the operator's own party. The end-user parties a node hosts are still refused. An operator who lost a cloud region brought the node back with its data intact and found every sequencer had disabled it.

We propose the Canton Validator Reliability Suite: one open-source command, `canton-reliability`, that reads a running validator and compares it against those references. For every item it checks, it prints the value on the node, the reference value, a verdict, and what a departure costs. For traffic, Canton Coin and recovery it also prints how long is left. If it cannot read a value, it reports the item as not determined. It is read-only and safe to run against a production node, on a timer or before an upgrade.

The command has four modules:

| The question it answers | Module | Command |
| :--- | :--- | :--- |
| Are the node's metrics inside the ranges Digital Asset runs its own clusters against, and is each departure a security problem or a performance one? | Vitals | `canton-reliability vitals` |
| How long can the node keep transacting on its purchased traffic and its Canton Coin, and do its top-up settings keep pace with what it uses? | Horizon | `canton-reliability horizon` |
| Where has the running node departed from the configuration Splice ships for its release, and what does each departure cost? | Drift | `canton-reliability drift` |
| Could the node rejoin after an outage, how long before a Super Validator disables it, and do its backups restore? | Reentry | `canton-reliability reentry` |

The reference values behind the checks are published as versioned catalogues, keyed by Splice minor version with per-patch overrides. Anyone can add a check as a YAML entry. The Suite is delivered Apache-2.0 for Kubernetes and Docker Compose. Engineering takes six months with two engineers. Adoption pays per qualified organisation until month 12. Quarterly maintenance follows. The base grant assigns 60 percent to engineering and 40 percent to adoption; the amounts are under [Funding](#funding).

---

## Motivation

We searched the Canton Network Forum across twenty operator-failure queries for topics between January 2025 and August 2026. Of 48 distinct topics, twelve are validator operational-failure reports. One received no reply. The other eleven had the following outcomes:

| Count | Outcome |
| :--- | :--- |
| 4 | Got a reply the reporter never confirmed worked |
| 2 | Reached a confirmed public resolution (one of them by a peer suggesting a version downgrade rather than by an official answer) |
| 2 | Redirected to the Foundation's private Slack. One is a [request for the complete server-migration procedure](https://forum.canton.network/t/migration-the-validator-from-one-server-to-another/8559) that a second operator seconded with "same question" |
| 2 | Answered only with questions or an unconfirmed diagnosis, three to four weeks later. One is the operator [stuck during vet-packages after the 27 June MainNet LSU](https://forum.canton.network/t/8821) |
| 1 | Self-answered by the operator who asked |

### Healthy ranges are not published with the dashboards

An operator who imports the Grafana dashboards Digital Asset ships can watch a metric called sequencer client delay climb to 140 seconds with nothing to compare it against. Digital Asset's own alert for this metric fires at 90 seconds. The operator never sees that alert, because the rules behind it are not part of any release.

The [observability documentation](https://docs.canton.network/global-synchronizer/production-operations/splice-metrics-overview) explains how to expose metrics and how to import dashboards. Across the whole metrics surface it now states an expected value for none of them. It stated one value until April 2026: ingestion lag, for a validator collecting liveness rewards, *"should expect your lag to never go above 20min."* [CIP-0096](https://github.com/canton-foundation/cips/blob/main/cip-0096/cip-0096.md) set the validator liveness reward to zero on 2026-04-30, and the [metrics reference](https://docs.canton.network/global-synchronizer/reference/metrics-reference) withdrew that bound. The replacement sentence tells the operator to *"use this metric to confirm activity"* and names no figure.

#### The values already exist in deployment configuration

DA's repository holds 60 alert rules over 46 thresholds, many with the reasoning attached ("Usually every 30min, we allow up to 1h to avoid false positives"). These are the values DA uses in its own clusters. They are in deployment configuration, where they are assembled into alert rules alongside Super Validator consensus rules, load-test rates and cloud quotas instead of being packaged as part of the validator release. A working alert needs three parts: a query (what to measure and how to compare it), a threshold (the number that separates a healthy value from an unhealthy one), and a consequence (what happens when the number is crossed). All three already exist, but they are distributed across different artifacts:

| What | Where | Reaches validator operators |
| :--- | :--- | :--- |
| The queries and comparisons (PromQL) | [`grafana-alerting/`](https://github.com/canton-network/splice/tree/main/cluster/pulumi/observability/grafana-alerting), 60 rules across 28 files, counted on 2026-12-10 | No. Not staged into the release bundle |
| The threshold values, with the reasoning as comments | [`configs/shared/base.yaml`](https://github.com/canton-network/splice/blob/main/cluster/configs/shared/base.yaml) | No. Deployment configuration for Digital Asset's own clusters |
| The consequences: what breaks when a threshold is crossed | [`NETWORK_HEALTH.md`](https://github.com/canton-network/splice/blob/main/network-health/NETWORK_HEALTH.md), a 152-line operations runbook | Only in the Super Validator bundle (`sv-grafana-dashboards/docs`), not to validator operators |

`NETWORK_HEALTH.md` describes five layers of quorums, and two of those layers are about validators. In plain terms: a validator holds connections to several sequencers and needs a minimum number of them working (the runbook calls this quorum "f+1") to keep processing transactions, and it needs the same kind of quorum among the Scan services it reads network data from. In the runbook's own words:

- *"for each validator f+1 need to work for its participant to advance"*
- *"Scan (f+1 need to work for each validator to be able to read data through explicit disclosure and perform amulet operations)"*

Either quorum can degrade quietly. An operator whose node is below the minimum has no dashboard that shows it. The runbook also ties thresholds to mechanisms: acknowledgement lag over a minute *"will mean that this participant is unable to confirm transactions because it sees the confirmation only after the configured `confirmationResponseTimeout`."*

#### The release bundle already packages dashboards through a manifest

[`validator-dashboards.yaml`](https://github.com/canton-network/splice/blob/main/cluster/pulumi/observability/grafana-dashboards/validator-dashboards.yaml) is an explicit manifest ("Dashboards included in the validator-grafana-dashboards bundle") listing 14 include globs, five of which pair with an existing alert family: participant (including pruning), sequencer client, sequencer connection pool, validator scan connections, and automations. The metrics reference sends operators to the dashboard `Splice Store Last Ingested Record Time` for ingestion lag. Its file `splice-stores/store-ingestion.json` is not in the manifest.

The release bundle already uses this pattern for dashboards. We propose the same packaging pattern for alert rules, so validator operators can import the existing rules directly. Vitals adds the information the manifest itself does not carry: what each breach means for the operator, whether it is security-relevant, where each value came from, and which labels each metric carries.

### The top-up automation runs on two numbers the operator sets once

The validator app buys traffic automatically. The operator sets a target throughput and a minimum interval between purchases. The [traffic documentation](https://docs.canton.network/global-synchronizer/deployment/synchronizer-traffic) describes the trade-off:

> "a shorter interval reduces the risk of traffic running out between top-ups, but increases the risk of CC being spent quickly before the operator has time to notice it; a longer interval gives the operator more time to notice problems, but increases the risk of running out of traffic. Both failure modes occur in practice: a node can stop transacting either because it ran out of traffic, or because it ran out of CC to purchase more."

The shipped Helm example and Compose bundle set the same two numbers on every node: 20,000 bytes per second, every minute. The `splice-validator` chart has no `topup` default. Under Helm the setting comes from [`standalone-validator-values.yaml`](https://github.com/canton-network/splice/blob/main/apps/app/src/pack/examples/sv-helm/standalone-validator-values.yaml), the file the Kubernetes validator guide tells the operator to edit. The Compose bundle sets it in [`.env`](https://github.com/canton-network/splice/blob/main/cluster/compose/validator/.env). At the list fee of 60 USD per megabyte, a node that uses all of that traffic spends 72 USD in Canton Coin per minute and 4,320 USD per hour. At the 10 December 2026 price of 0.069 USD per CC that is about 1,043 CC per minute and about 62,609 CC per hour. There doesn't seem to be a way for the operator to tell whether 20,000 bytes per second is more or less than what their node uses (or will use) in practice. For applications other than the validator app, the documentation recommends watching the balance by hand: "we recommend monitoring the traffic balance and pausing that app if you run out of traffic."

The validator app keeps 200,000 bytes of purchased traffic in reserve, so that it can always buy its next top-up. While the purchased balance is below that reserve, the app refuses the low-priority submissions it makes for the operator. Free base-rate traffic does not count toward the reserve. The shipped Helm example and Compose bundle both turn top-ups on.

Splice 0.10.0 changed which submissions the reserve check stops. [PR #7646](https://github.com/canton-network/splice/pull/7646), merged on 14 October 2026, submits the validator operator's own transfer-offer accepts, transfer-preapproval proposals, auto-accepts and faucet-coupon submissions at high command priority when the wallet cannot fund a top-up. The reserve check aborts low-priority commands only. The operator of a new node can now accept an incoming transfer on an empty wallet. An end-user party hosted on that validator cannot. The upstream integration test "accept transfers with high priority when it cannot afford a top-up" asserts that the end-user party's accept fails with `Traffic balance below reserved traffic amount`.

The reserve check stopped the operator's own accepts before that change. It happened twice this year. On 9 May 2026 an operator [reported](https://forum.canton.network/t/validator-traffic-balance-0-in-new-validator/8630) that their new MainNet validator, deployed the day before, could not onboard a party or accept a transaction. They posted this log line:

> `ABORTED: Traffic balance below reserved traffic amount (0 < 200000)`

A month later a TestNet operator [hit the same refusal](https://forum.canton.network/t/cold-start-deadlock-cant-accept-incoming-1000-cc-transfer-offer-due-to-traffic-balance-below-reserved-traffic-amount-0-200000/8701): 0 CC in the wallet, an incoming 1,000 CC transfer offer, and the attempt to accept it refused with the same message.

> "This seems like a cold-start deadlock: accepting the offer requires extra traffic, buying extra traffic requires CC, but the CC is locked in the offer I can't accept yet."

Other forum members suggested to turn top-ups off until the wallet has balance. The [troubleshooting guide](https://docs.canton.network/global-synchronizer/troubleshooting-guide/troubleshooting-methodology) now says the same thing. Its "Insufficient funds to buy configured traffic amount" entry states that this is common on TestNet and MainNet for new nodes, which start out with a balance of 0. It cites CIP-0096. It tells an operator who only wants free traffic to remove the validator top-up config.

The gap is in the other direction. The [Kubernetes deployment guide](https://github.com/canton-network/cf-docs/blob/main/docs-main/global-synchronizer/deployment/validator-kubernetes.mdx) has an open TODO at the step that turns top-ups on. It asks to "show error message that people will see while the traffic purchase fails due to insufficient funds" and to "link to the option to disable automatic top-ups, and call out the option of using third-party traffic providers".

Splice 0.10.0 did not change the node state behind any of this. The node has no purchased traffic, no coin, and an automation that logs a warning and buys nothing. Horizon measures that state.

#### The measurement method exists only as a forum answer

Every value a runway needs already exists, as a metric, on the ledger, or in the node's configuration. The shipped dashboard charts the balances. It does not show a time to exhaustion. The top-up trigger computes on every poll whether the wallet can afford the next top-up and exposes the answer only as a log warning. No shipped alert rule reads a traffic-control metric.

On 30 July 2026 a forum member [asked](https://forum.canton.network/t/consumed-traffic-over-a-given-time-window/9027) for "programmatic access to… the base-rate traffic which my node consumed, the paid traffic which my node consumed" over a time window. A Community Tech Partner answered five days later with the counter arithmetic. Horizon uses that method. The documentation does not include it.

### Five forum failures were configuration

On 6 May 2026 a MainNet validator operator [reported a participant crash-looping](https://forum.canton.network/t/splice-validator-participant-1-keeps-restarting-during-reconnect-participants-on-mainnet-v0-5-18/8624) on an 8 vCPU, 16 GB host: CPU spiking to ~785%, RSS growing to ~4.3 GB, and the participant dying about six minutes after startup with no ERROR-level logs. The day before, [another operator](https://forum.canton.network/t/help-me-fix/8621) reported the same failure with the crash visible, and was told: "it will OOM again under the same conditions and no explicit heap flags are set."

The Helm charts Splice ships for the [validator](https://github.com/canton-network/splice/blob/main/cluster/helm/splice-validator/values-template.yaml) and the [participant](https://github.com/canton-network/splice/blob/main/cluster/helm/splice-participant/values-template.yaml) set exactly the heap options these deployments lacked, and so does the [Compose bundle](https://github.com/canton-network/splice/tree/main/cluster/compose/validator). Both deployments had departed from a configuration that already shipped in the artifacts they were deployed from.

Four of the twelve forum failure reports in the search are configuration failures: in each, the condition was present and readable on the node before the failure. A fifth, from October 2026, is the same kind. Four of the five have a `norm.yaml` item.

| Incident | The condition, readable beforehand | The `norm.yaml` item that covers it |
| :--- | :--- | :--- |
| [Participant crash-looping](https://forum.canton.network/t/splice-validator-participant-1-keeps-restarting-during-reconnect-participants-on-mainnet-v0-5-18/8624) on 8 vCPU / 16 GB, diagnosed as a JVM out-of-memory kill during initial ACS commitment reconciliation | No JVM heap flags in force, and container CPU uncapped | `participant.jvm.heap_options` |
| [The same failure the day before](https://forum.canton.network/t/help-me-fix/8621), with the crash visible: `Aborting due to java.lang.OutOfMemoryError: Java heap space` | The same | `participant.jvm.heap_options` |
| [`readyz` returning 503 indefinitely](https://forum.canton.network/t/mainnet-validator-boots-participant-is-healthy-but-api-validator-readyz-stays-at-503/8576) on a healthy participant whose bootstrap had completed | Connection breadth below the threshold the Foundation stated in reply on 2026-04-23: the "default configuration requires access to at least 2/3 of the SVs for both scan and sequencer connections to achieve BFT integrity" | `validator.scan_client.scan_type` |
| [A DevNet validator that would not start](https://forum.canton.network/t/devnet-validator-won-t-start-after-0-7-5-0-9-3/9366) after a 0.7.5 to 0.9.3 upgrade, in the same `TOPOLOGY_TOO_MANY_PENDING_TOPOLOGY_TRANSACTIONS` crash loop | The upgrade ran inside a topology freeze the [schedule](https://sv-cal.canton.foundation/) publishes | `node.version` |

One of the five cannot recur today. A DevNet validator's live connection configuration named [migration id 0 while the network had moved to 1](https://forum.canton.network/t/sequencer-endpoints-timing-out-during-devnet-validator-onboarding-gke/8562), and its sequencer endpoints timed out. Splice 0.6.8 made the validator [resolve the migration id at start-up](https://github.com/canton-network/splice/blob/main/cluster/compose/validator/start.sh). `norm.yaml` has no item for it.

One of the four reports before October reached a confirmed public resolution. Three were answered without the reporter confirming. The DevNet operator on 0.9.3 rebuilt the node from scratch.

Both answers are facts about a validator's correct configuration: the connection breadth the reply states, and the heap remedy. The people who answer forum threads know them. Each reply states them. No artifact a node can be checked against does. `norm.yaml` records those rules as checks that can be run before a failure occurs.

We searched the forum for symptoms and procedures. We did not search for settings. The forum probably has more configuration failures than the five we found. Five threads do not show how many validators are misconfigured today. That number comes from the results operators share under Milestone 6.

#### The November 2026 LSU repeated the version failure across MainNet

On 7 November 2026 at 14:00 UTC, MainNet moved to protocol version 36 in a Logical Synchronizer Upgrade. Digital Asset's [recovery runbook](https://docs.canton.network/global-synchronizer/production-operations/validator-recovery-november-2026-lsu) states the floor: "Your validator is stuck if it was running a Splice version before 0.8.3 (Canton 3.5.18)". Those releases dropped the upgrade announcement, kept processing the old synchronizer past the upgrade time, and could not switch afterwards. One operator [reported it on the forum](https://forum.canton.network/t/failed-upgrade-to-0-9-x/9474) from Splice 0.6.7, with the same `TOPOLOGY_TOO_MANY_PENDING_TOPOLOGY_TRANSACTIONS` crash loop as the threads above. The Canton maintainer's reply names the bug and the only clean fix, a database backup from before the topology freeze.

The floor was public for weeks. The Foundation's [SV operations schedule](https://sv-cal.canton.foundation/) listed "MainNet: Validators must upgrade to 0.8.x" for 5 October and "Topology Freeze (0.9.x Required)" for 6 November, and serves the same events as a [JSON feed](https://sv-cal.canton.foundation/schedule.json). The feed has a `minValidatorSpliceVersion` field on each event. The field is null on both November 2026 MainNet LSU events and on every 2027 event. For an event with a null field, `node.version` reads the minor version from the event title. If neither is present, the item reads `not determined`. The node itself reports the second input: the participant's admin API lists the protocol versions it supports. The scheduled upgrade, with its protocol version, is in `DsoRules` on-ledger from the day the Super Validators vote it in. Two items cover this: `node.version`, read against the schedule feed, and `participant.protocol_versions.next_lsu`, read against the scheduled upgrade.

The Foundation [reported](https://forum.canton.network/t/mainnet-lsu-validator-recovery-progress-update/9527) "a small percentage of active Validator nodes" out of consensus, [published](https://forum.canton.network/t/validator-recovery-runbook-published-november-2026-lsu/9554) a seventeen-step recovery runbook on 23 November, and on 27 November [set the deadline](https://forum.canton.network/t/mainnet-lsu-recovery-deadline-december-4-2026/9588): the runbook "can be used to recover affected participants only within 30 days of the 2026-11-07 LSU event". That is 4 December. The 30 days come from the [upgrade documentation](https://docs.canton.network/global-synchronizer/production-operations/logical-synchronizer-upgrade): "After 30 days, the super validators remove the old physical synchronizer node deployment."

The maintainer's reply also states that the bug is fixed. A node on 0.8.3 or later that misses an upgrade completes it on its next minor upgrade. The version floor still applies. A participant that does not support the next protocol version stops following the network at the upgrade time. The schedule has set a floor for every upgrade since: 0.10.5 for 12 December and 0.10.6 for 19 December.

#### The reference is spread across existing artifacts

The reference is spread across the chart defaults, a shared profile library, a JSON schema, the Compose bundle and two documentation pages, with no page that joins them.

| What | Where | Reaches validator operators |
| :--- | :--- | :--- |
| JVM options, container requests and limits, `disableAuth: false`, `failOnAppVersionMismatch: true` | Validator and participant [chart defaults](https://github.com/canton-network/splice/blob/main/cluster/helm/splice-validator/values-template.yaml) | Defaults, if the operator does not override them |
| `runAsNonRoot`, `allowPrivilegeEscalation: false`, `capabilities: drop: [ALL]`, `seccompProfile: RuntimeDefault` | Shared [security-context profiles](https://github.com/canton-network/splice/blob/main/cluster/helm/splice-util-lib/security-profiles.yaml) | Defaults on the Helm path only |
| Shape validation: types, required keys, nine conditional rules | Chart [`values.schema.json`](https://github.com/canton-network/splice/blob/main/cluster/helm/splice-validator/values.schema.json) | An install-time error, for shape and never for policy |
| Memory and CPU limits, the same JVM options, one published port bound to localhost | [Compose bundle](https://github.com/canton-network/splice/tree/main/cluster/compose/validator) | Defaults, without the capability, privilege-escalation and seccomp settings above. Both paths run non-root, because the published images end on `USER nonroot` |
| Ingress requirement of none, egress on 443 to all SVs, hardware figures per activity level | [Networking](https://docs.canton.network/global-synchronizer/deployment/validator-networking) and [hardware](https://docs.canton.network/global-synchronizer/deployment/prerequisites) documentation | Two guidance pages |

The same software runs with two different container security postures. Docker Compose is [documented as not recommended for production MainNet](https://docs.canton.network/global-synchronizer/deployment/deployment-options). Operators run it anyway. The Compose bundle does not drop capabilities, does not disable privilege escalation and does not set a seccomp profile. Three 0.10.0 changes reduce the difference. Postgres runs as `user: "postgres"`. Nginx uses the unprivileged image. The one published port binds to `127.0.0.1` by default.

#### Two checks are missing between the reference and a running node

**Heap is sized from the container limit, and nothing checks that limit against the host.** Splice sets heap as a percentage of the container limit instead of host memory. If the host has less memory than the limit, the heap is larger than the host can supply. The published guidance and shipped defaults use different capacity figures: the hardware requirements give 8 GB for a low-activity production validator, counting the validator and participant containers together, while the shipped defaults set 28 GB under Compose and 40 Gi under Helm.

**The existing memory checks leave both heap failure modes uncovered.** Canton ships a [startup memory check](https://github.com/canton-network/splice/blob/main/canton/community/base/src/main/scala/com/digitalasset/canton/config/StartupMemoryCheckConfig.scala) on the rule that a container should have "at least 2x the -Xmx value" available. Splice sets heap to 75% of container memory. That rule can never pass at any host size. Splice's [container image](https://github.com/canton-network/splice/blob/main/cluster/images/common/parameters.conf) sets the check's reporting level to `ignore`. The check still runs. At that level it does not produce a log line. Heap too large for its container goes unreported for every operator. We found no check for a heap that is too small or not set. Both crash loops had that cause.

### Recovery conditions become visible only during or after an incident

On 21 April 2026, a validator operator [lost an AWS region](https://forum.canton.network/t/participant-memberdisabled-after-aws-uae-region-outage-need-re-enable/8549) and brought the node back with its data intact, and every sequencer reported it `MemberDisabled`. The node had been offline too long. The [disaster recovery page](https://docs.canton.network/global-synchronizer/production-operations/validator-disaster-recovery) states a flat 30-day limit. No check compares it against the node, and the operator could not tell how much of the 30 days they had already spent.

> "Due to the recent AWS UAE region outage, our Canton validator went down and has been offline for an extended period... Good news is all our postgres data migrated successfully. Bad news is our participant is now showing MemberDisabled on all sequencers... Node is fully running, data intact, just can't reconnect because the participant got disabled during the downtime. Is there anyone from GSF or another SV who can help re-enable our participant?"

It received no reply.

The November 2026 upgrade put a deadline on the same problem. A node that is behind has a limited time to recover. The exact date, 00:00 UTC on 4 December, reached operators in a [forum post on 27 November](https://forum.canton.network/t/mainnet-lsu-recovery-deadline-december-4-2026/9588).

A backup can also fail silently. Splice 0.10.0, tagged 2 November 2026, turned off participant private-key download and the repair service by default. The identities endpoint now fails on a participant without an external KMS unless the operator sets `enableKeyDownload: true`. A node left on the defaults does not produce an identities backup, and nothing warns the operator. [Splice issue 5777](https://github.com/canton-network/splice/issues/5777), open since 2 June 2026, reports a different cause with the same result. The endpoint returned 404 in Splice 0.6.3. The operator's identity backups were broken for four days until a planned recovery drill found it.

#### The documented recovery conditions are never checked against the node

| What | Where | Reaches validator operators |
| :--- | :--- | :--- |
| Backup conditions: identities and every Postgres instance, four-hour cadence, snapshot ordering, spacing against pruning retention, retention across logical synchronizer upgrades | [validator backups](https://docs.canton.network/global-synchronizer/production-operations/validator-backups) | Yes, as prose read once at install |
| Recovery routes, and what re-onboarding does not migrate: users, multi-hosted parties, external parties | [validator disaster recovery](https://docs.canton.network/global-synchronizer/production-operations/validator-disaster-recovery) | Yes, except the Kubernetes restore step itself, which the page states is "not documented here" |
| The 30-day removal of the old physical synchronizer after a logical synchronizer upgrade | [logical synchronizer upgrades](https://docs.canton.network/global-synchronizer/production-operations/logical-synchronizer-upgrade) | Yes, as one sentence |
| The trigger that enforces the deadline | [SV pruning](https://docs.canton.network/global-synchronizer/production-operations/sv-pruning), and [`SequencerPruningTrigger`](https://github.com/canton-network/splice/blob/main/apps/sv/src/main/scala/org/lfdecentralizedtrust/splice/sv/automation/singlesv/SequencerPruningTrigger.scala) | Yes, on the SV operator page since 13 October 2026. No validator page states it |
| `retentionPeriod` itself | Per-SV Helm configuration, authoritative on the sequencer administration API | Only as a recommendation. Splice ships and documents 30 days. No SV publishes the value it runs. Daml does not model it. The value is not DSO-governed and not readable through Scan |

These conditions can be violated without an immediate failure signal.

#### `retentionPeriod` sets the deadline for absence and the validator cannot read it

`SequencerPruningTrigger` and `retentionPeriod` together determine whether the validator is still within its recovery window.

Each Super Validator enforces its own deadline for absence. [`SequencerPruningTrigger`](https://github.com/canton-network/splice/blob/main/apps/sv/src/main/scala/org/lfdecentralizedtrust/splice/sv/automation/singlesv/SequencerPruningTrigger.scala) computes `now − retentionPeriod`, disables every member whose acknowledgement is older than that, and only then prunes. Pruning never removes a node's data. Disablement removes the node's membership.

Two settings make the real deadline later. Pruning runs only once the unpruned span exceeds `pruningSafetyCheckPercentage` of the retention period, and the default is 0.99. A successor synchronizer disables no member for about 30 days after a logical synchronizer upgrade. A runway computed from `retentionPeriod` alone is shorter than the real one in both cases.

Splice's [SV pruning guidance](https://docs.canton.network/global-synchronizer/production-operations/sv-pruning) treats this as normal operation, not an edge case: it tells SV operators to configure participants to prune despite missing ACS commitments, because otherwise "pruning will essentially never run on mainnet as validators get shut down relatively frequently."

The same (`retentionPeriod`) is involved in two different failure modes:

| Cause | Error |
| :---- | :---- |
| The node was absent longer than `retentionPeriod`, so an SV disabled it | `MemberDisabled` |
| The node is enabled and acknowledging, but was restored to a point the sequencer has legitimately pruned | The sequencer has deleted the events from that point and the node cannot read forward from it |

Calculating recovery runway requires each SV's `retentionPeriod`, which is not currently available to the validator. Reentry evaluates the twelve recovery conditions against the running node and the operator's own backup artifacts, computes that runway against each SV, and reports the soonest.

### Every validator operator benefits

About 1,600 validator nodes are licensed. About 1,240 of them [pay fees for live traffic](https://cantonnews.org/network) as of 29 November 2026. The onboarding cap [rose to 3,000](https://github.com/canton-foundation/canton-dev-fund/issues/1300) at a rate of 100 per week on 1 September 2026 under VM2. At that scale an operator has to read these conditions from their own node. Asking on the forum does not scale.

Both deployment shapes, Kubernetes and Docker Compose, are in scope at reporting parity. One backup caveat applies to Reentry on Kubernetes. A persistent-volume snapshot and a cloud provider snapshot have no archive header and do not load into a throwaway Postgres. The conditions that read an artifact report `not determined` for both methods. One metric caveat applies to Vitals on Compose. Volume fullness comes from kubelet metrics. Compose does not expose them, and on Compose that line reads `not determined`. The checks are per-node, so one Node-as-a-Service provider adopting the Suite covers every validator in its fleet. An operator running Prometheus and Grafana gets working alerts from `vitals-alerts.yaml` without running any check.

---

## Specification

### 1. Objective

**A Canton validator operator can check a running node against explicit, versioned references and see each departure with its consequence, from one read-only command.**

| Module | The question it answers |
| :--- | :--- |
| Vitals | Whether the validator is healthy, in numbers, and whether each problem found is a security problem or a performance one |
| Horizon | How long the node's purchased traffic and its Canton Coin last, and whether its top-up settings buy traffic at least as fast as the node consumes it |
| Drift | Where the node's effective configuration differs from a stated reference configuration, and which of those differences has a known consequence |
| Reentry | Whether the node can rejoin after a failure, how much recovery time remains, and what the recovery process would not restore |

### 2. Implementation Mechanics

The four modules share one frame, and each module adds its own checks to it.

#### 2.1 The frame

**`canton-reliability` prints one line per check.** It evaluates each module's checks against a node. Each line carries the observed value, the reference it was compared against, the verdict, and the consequence when the check fails. Output is JSON plus a terminal table.

**A catalogue entry is one check's complete definition.** Vitals, Drift and Reentry declare their checks in a catalogue: `vitals.yaml`, `norm.yaml` and `reentry.yaml`. Horizon's three checks are computations in code and have no catalogue. An entry states what to observe, the reference value and where it comes from, the comparison, and what departing from it costs. Every field except `consequence` is machine-evaluable: the runner makes the observation, applies the comparison, and prints the verdict.

**A catalogue is keyed by Splice minor version, such as `0.10`.** Splice ships a release most weeks. Eleven releases shipped between 1 October and 10 December 2026, seven of them in the 0.10 line. MainNet takes a logical synchronizer upgrade on 11 to 12 December and another on 18 to 19 December. A catalogue keyed by patch release would need about fifty revisions a year. A patch that changes a reference value gets an override entry in the same catalogue. The Foundation's upgrade feed groups its events the same way, in its `minorVersion` field. If the node runs a minor version the catalogue does not name, every item reads `not determined`. The report then names the minor versions the catalogue covers.

**Every check gets one of three verdicts.** The pass and fail verdicts are named per module, after what the module compares: a metric is inside or outside a range, a configuration item matches or departs from its reference, and a condition holds or is violated.

| Module | Passes | Fails |
| :--- | :--- | :--- |
| Vitals | `inside` | `outside` |
| Horizon | `holds` | `violated` |
| Drift | `matches` | `departs` |
| Reentry | `holds` | `violated` |

`not determined` is the third verdict in every module. The report prints it when a required input is absent, the value cannot be read from the node, or there is no data in the measurement window. The report names the reason.

**Every value the report compares against is labelled with where it came from.** A reference value in a catalogue carries a `provenance` label: `documented` if it reaches operator documentation today, `operational` if Digital Asset runs it against its own clusters without publishing it as guidance, `shipped` if it is read from the deployment artifacts Splice ships for the release, or `derived` if we derived it from source code or our own reasoning, with the reasoning stated.

A value read at run time carries its input state: `published` if read from the ledger through Scan, `configured` if read from the node's effective configuration, `declared` if the operator supplied it, with the source recorded, or `unknown` if it was not supplied and not readable. A check that needs an `unknown` input is not computed, and the report names the missing input.

**The report never passes a check on an assumed value and never scores the node.** Every module's report follows two rules:

- **Never report a pass based on a value it had to assume.** Plain-SQL dumps have no timestamp. `snapshot_ordering` reads `not determined` against them and does not read a date off the filename.
- **Never produce a composite score, or a pass/fail for the node.** A single figure lets a node read as broadly healthy while it depends on one Super Validator for scan. Vitals and Drift report their security-class items as separate lines. Neither module adds them into a total.

**One run covers one node, once or on an interval.** `canton-reliability` ships with `systemd` timer and Kubernetes `CronJob` examples. Fleet mode, delivered under Milestone 5, gives the same report for every node the operator can reach, rolled up per item.

**A result leaves the node only if the operator sends it.** A shared result uses the published format and the anonymisation rule in 2.6, and the aggregate figures in the milestones come only from shared results.

**Every upstream contribution is submitted in addition to its module.** Sections 2.2 to 2.5 each name the changes the module proposes to `canton-network/splice` and `canton-network/cf-docs`. No milestone depends on their acceptance. If all are declined, each module still works.

**Anyone can add a check.** The contribution guide ships with `canton-reliability`.

#### 2.2 Vitals

**`canton-reliability vitals` prints one line per metric.** Each line states the observed value, the healthy range, the verdict, and the consequence when the value is outside that healthy range. Output is JSON plus a terminal table. It reads metrics in one of two ways: directly from the node's own `/metrics` endpoints on port 10013, or from the operator's Prometheus. A direct read returns one sample, and some checks are defined over a time window (queries using `delta` or `histogram_quantile`); the automation failure rate, for example, is measured over ten minutes. In direct mode those checks report `not determined` rather than a guess. Against Prometheus, which stores the history, every check is evaluated in full.

Metrics are off by default in the Helm chart (`metrics.enable: false`), the deployment path documented for production, and on by default in the Compose bundle. If metrics are disabled, every line reads `not determined` and the report names the setting to enable. `canton-reliability vitals` is read-only and needs no credentials, admin API or deployment access.

**`vitals-alerts.yaml` publishes the same thresholds as importable Grafana alert rules.** Prometheus and Grafana are what operators and Digital Asset's own tooling already run. Splice 0.10.0 turned the bundled dashboards into `dashboard.grafana.app/v2` resources. Importing them needs Grafana 13 or newer. `vitals-alerts.yaml` declares that floor. Every alert file we publish or propose upstream declares its own. Rules built on `histogram_quantile` or `histogram_avg` need a Prometheus feature (native histograms, the `-enable-feature=native-histograms` flag) that is off by default. That is why the histogram panels on the shipped dashboards are empty on a default Prometheus. Each rule states its prerequisite. We write the rule against classic histograms when the check allows it.

**`vitals.yaml` lists ten metrics, keyed by Splice minor version with per-patch overrides.** A metric is included only if leaving its healthy range has a consequence we can trace to a source. Each entry in the file is one metric's complete definition: the query to run, the healthy range, how long the value must stay outside that range before it counts, the consequence when it does, where the value came from, and which labels the metric carries. Two examples are shown below: a security-class check for sequencer reachability, and the automation trigger metric, whose label set includes a `party` identifier.

```yaml
# A party identifier under `labels` means the metric is not safe to export
# beyond the operator's own boundary.

- metric: daml_sequencer_client_sequencer_connection_pool_connection_health
  class: security
  query: max by (connection, namespace, job) (daml_sequencer_client_sequencer_connection_pool_connection_health)
  reduce: last
  healthy_when: { op: ">=", value: 2 }
  for: 1m
  provenance: operational      # Digital Asset runs this; not published as guidance
  labels: [connection, namespace, job]
  consequence: >
    A degraded connection shrinks the set of sequencers the node can actually
    reach, and a validator needs f+1 working for its participant to advance.

- metric: splice_trigger_completed_total
  class: operational
  query: >
    100 * sum by (namespace, node_type, trigger_name, migration) (delta(splice_trigger_completed_total{outcome="failure"}[10m]))
    / sum by (namespace, node_type, trigger_name, migration) (delta(splice_trigger_completed_total[10m]))
  reduce: avg
  healthy_when: { op: "==", value: 0 }    # percent of trigger runs failing
  for: 5m
  provenance: operational
  labels: [namespace, node_type, node_name, job, trigger_name, migration, outcome, party]
  consequence: >
    Validator app automation is failing and stores do not advance. Digital
    Asset escalates severity above 50%.
```

`canton-reliability vitals` runs the query, reduces the series, and applies the comparison. `vitals-alerts.yaml` is those same fields rendered as Grafana provisioning. The imported rules and the check therefore use the same definition.

The initial metric set is:

| Metric | Class | A value outside its range means |
| :--- | :--- | :--- |
| Sequencer connection pool health | **security** | Fewer reachable sequencers than the f+1 a validator needs for its participant to advance |
| Active subscriptions, against the pool's own published threshold | **security** | Fewer live subscriptions than the node's own configuration requires |
| Scan responses disagreeing with BFT consensus | **security** | A Scan the node reads is faulty or dishonest, and the node is trusting it |
| Store ingestion lag | operational | The node is not ingesting, and the wallet and the automation read data that is behind the network |
| Sequencer client delay | operational | The participant is behind its sequencer |
| Acknowledgement lag | operational | The participant sees confirmations too late to confirm transactions |
| ACS commitment progress, across three measures | operational | Commitment reconciliation is stalling. Insufficient heap here is the documented mechanism behind two participant crash loops |
| Automation health and trigger failures | operational | Validator app automation is failing and stores do not advance |
| Participant pruning age, against configured retention | operational | Pruning is not keeping up, and the participant database grows without bound |
| Volume fullness | operational | The node is filling toward disk exhaustion |

The documentation states that the bundled dashboards *"assume a Kubernetes deployment"*, and volume fullness is one case of that. It comes from kubelet volume metrics. No Splice `/metrics` endpoint exposes it, and Compose has no equivalent source. On Compose that line reads `not determined`.

RFP #27 covers security monitoring specifically, yet no published artifact states which validator metrics are security-relevant and which only affect performance. Vitals classifies each metric accordingly.

Thresholds are in a named, versioned reference set that the tool resolves at run time; we publish the default set. Its `operational` values are the ones Digital Asset runs. Digital Asset's deployment configuration covers five scratch networks, not MainNet or TestNet, so Vitals presents these values as what Digital Asset runs rather than claiming they transfer to every network. Operators can override any single value, because disagreeing with one tolerance should not mean giving up the other nine. And since values are in the reference set and not in code, a wrong value can be corrected without a release.

A `not determined` line says whether the metric is absent, metrics are disabled, or a required Prometheus feature is missing. It comes out as JSON keyed by `vitals.yaml`'s own field names, with a terminal table for reading, so an operator's CI or dashboard consumes a verdict without parsing text.

```
$ canton-reliability vitals --metrics http://validator:10013/metrics --release 0.10.6

metric                                                          class        observed   healthy_when   verdict
daml_sequencer_client_sequencer_connection_pool_connection_health security     1          >= 2           outside: fewer reachable sequencers than the f+1 the participant needs
daml_pruning_max_event_age                                      operational  12d        <= 30d         inside
daml_sequencer_client_handler_last_sequencing_time_micros (delay) operational  140s       <= 90s         outside: the participant is behind its sequencer
splice_trigger_completed_total (failure %)                      operational  n/a        == 0           not determined: needs a window; direct-scrape mode has one sample
```

We will submit two upstream contributions.

- **A `validator-alerts.yaml` manifest** in Splice's repository, staged by the same bundle task that already stages `validator-dashboards.yaml`. Every operator then gets the alert rules with the release, whether or not they install the Suite.
- **The validator-facing half of `NETWORK_HEALTH.md`**, contributed as operator documentation to [`canton-network/cf-docs`](https://github.com/canton-network/cf-docs). That repository publishes at docs.canton.network. Validator operators can then read the f+1 quorum rules in their own documentation.

**The security scope is loss of effective BFT protection at the validator.** A participant needs f+1 reachable sequencers to advance, and a Scan's answers are only worth acting on while they agree with consensus. Either condition can degrade without being obvious to the operator. The three security-class metrics above are where that degradation becomes visible. The other seven report whether the node is working. They do not detect threats.

| Question in RFP #27 | Answer |
| :--- | :--- |
| Which threats are monitored | Loss of effective BFT protection at the validator: too few reachable sequencers, and a Scan that disagrees with consensus. The three security-class metrics report both |
| Whether the scope is at the entity or network level | Entity. `canton-reliability vitals` reads one operator's own node and reports to that operator. Nothing aggregates across operators, and no network-wide view is produced or needed |
| The data sources required | Prometheus-format metrics from the node's own endpoints, or an equivalent query against the operator's Prometheus. Entirely node-local: no protocol messages, no party metadata, no transaction contents, nothing from the Global Synchronizer |
| How privacy, access control and selective disclosure are handled | The module does not send anything off the node (see 2.6). Access control is whatever already governs their metrics endpoint |

Digital Asset's own automation rules group by `party` and by `store_party`, so at least two Splice metric families carry a party identifier as a label. A metric looks like an anonymous counter. A metric with a party label is not anonymous. That matters because operators are encouraged to ship telemetry to collectors and hosted monitoring services. The published operator material does not identify which metrics carry party-scoped labels. Every item in Vitals therefore states its label set. Confirming a metric's label set requires only a scrape, and the result is recorded in the catalogue.

Selective disclosure of findings to a third party is out of scope: defining what a counterparty is entitled to rely on is a different problem from measuring a node.

#### 2.3 Horizon

**`canton-reliability horizon` reads three sources.**

- The participant's and validator app's metrics, directly or through the operator's Prometheus
- The fee parameters and current CC price, through the node's Scan proxy
- The currently active top-up settings, from the running node deployment

**Horizon performs three checks.** Each is a condition on the node. For each item it prints whether the condition holds, and how long until it stops holding.

| Item | Passes when | Runway printed | Outcome when it fails |
| :--- | :--- | :--- | :--- |
| `extra_traffic_above_reserve` | The node has more purchased traffic left than the reserve (checked only with top-ups on, which is when the app enforces the reserve) | Time to the reserve, and time to zero if no top-up clears | Low-priority submissions are refused. The validator's hourly `ValidatorLicense` metadata update is one of them. Submissions that recover the node switch to high priority when the wallet cannot fund a top-up, and those are not refused. At zero purchased traffic, once the free base rate is exhausted too, the sequencer denies all writes |
| `cc_covers_next_topup` | The wallet's unlocked Canton Coin covers one top-up | Time until the coin stops covering a top-up, at the current round's price | The automation logs a warning and buys nothing. The purchased balance drains to the reserve. Low-priority submissions by end-user parties hosted on the node are then refused |
| `load_within_purchasing_capacity` | The node's charged traffic per second stays within the free base rate plus the target throughput; within the free base rate alone with top-ups off | If load exceeds capacity, time until the purchased balance reaches the reserve, at consumption minus what top-ups buy | The node uses more traffic in one interval than a top-up buys, and no top-up can happen sooner than the interval, so the balance runs out between top-ups. With top-ups off, the node is held to the free base rate and writes are denied until the base rate refills |

Traffic state is scoped to a single synchronizer. Every item is evaluated per synchronizer and the report names the synchronizer it read. The three checks apply only on a synchronizer that enforces traffic. CIP-0132 Phase 1 runs no traffic enforcement on a dedicated synchronizer.

Two items print additional figures. `extra_traffic_above_reserve` notes when a top-up is due: the purchased balance is below the top-up amount, the wallet can fund it, and the minimum interval since the last purchase has elapsed. `load_within_purchasing_capacity` prints three figures:

- The interval in force
- The bytes and coin of one top-up
- The most coin the automation can spend in an hour at that configuration

**`extra_traffic_above_reserve` prints the traffic runway $t_{\text{traffic}}$ and `cc_covers_next_topup` the Canton Coin runway $t_{\text{coin}}$:**

$$t_{\text{traffic}} = \frac{P - C - R}{r} \qquad\qquad t_{\text{coin}} = \frac{B - K}{r \cdot c}$$

where the coin price of a byte $c$ and the cost of one top-up $K$ are

$$c = \frac{f}{10^6 \cdot p} \qquad\qquad K = T \cdot I \cdot c$$

`load_within_purchasing_capacity` holds when

$$L \le b + T$$

$r$ is the increase in $C$ over the measurement window, and $L$ is the increase in charged cost over the same window. Every other symbol is read from the node or the ledger:

| Symbol | Value | Read from |
| :--- | :--- | :--- |
| $P$, $C$ | Purchased and consumed traffic, in bytes | Participant `/metrics`, the `daml_sequencer_client_traffic_control_extra_traffic_purchased` and `_consumed` gauges |
| $L$ | The charged cost of every event, labelled `application_id`; $L$ is its rate of increase | Participant `/metrics`, the `daml_sequencer_client_traffic_control_event_delivered_cost_total` and `_event_rejected_cost_total` meters |
| $B$ | The wallet's unlocked Canton Coin | Validator app `/metrics`, the `splice_wallet_unlocked_amulet_balance` gauge, labelled `owner` with the party id |
| $f$, $b$, $p$ | The fee per megabyte in USD, the free base rate in bytes per second, and the current round's CC price in USD | `AmuletRules` and the open mining round, through the validator app's own Scan proxy |
| $T$, $I$, $R$ | The target throughput in bytes per second, the top-up interval in force in seconds, and the reserve in bytes | The validator app's effective configuration on the running deployment. The reserve defaults to 200,000 bytes; Helm can override it; the Compose bundle has no setting for it. The interval in force is the configured interval, rounded up to the trigger's polling interval and stretched to meet the network's minimum top-up |

**The rates $r$ and $L$ are measured over a window.** Against Prometheus the window is the operator's choice, defaulting to 24 hours. Against the node's endpoints alone it is two samples a stated interval apart. Total traffic used is the increase in delivered plus rejected event cost, purchased traffic used is the increase in the consumed counter, and free traffic used is the difference.

An open CIP would change that split. [Lower the Free Traffic Rate](https://github.com/canton-foundation/cips/pull/304), filed by Simon Meier and Bernhard Elsner on 25 November 2026, would cut the free base rate to 100,000 bytes per 18 days on MainNet and TestNet. It would also make ACS commitments and time proofs free and rate-limited instead of charged. `load_within_purchasing_capacity` would then lose its $b$ term in practice.

**The report labels every threshold it compares against with the input state it was read from.** The states are the ones in 2.1: `published` for the fee parameters and the round price, `configured` for the target throughput, the interval and the reserve, and `declared` for a value the operator supplies. With no deployment access and no declared configuration, the top-up settings are `unknown`, and:

- `extra_traffic_above_reserve` reports the distance to zero only and names the missing reserve
- `cc_covers_next_topup` reports the balance, with `not determined` for the cost of a top-up
- `load_within_purchasing_capacity` reports `not determined`; the shipped example values do not show what this node is configured with

**The report prints one line per item, with four fields:**

- `observed`: the current value on this node, and how fast it is draining
- `reference`: the threshold it is compared against, and where that threshold was read from
- `runway`: how long until the value reaches the threshold
- `verdict`: whether the item's condition holds, does not hold, or could not be determined

The report prints two more lines: the traffic each application used, and the traffic charged but never delivered. Output is JSON, with a terminal table for reading.

The verdicts are the ones in 2.1. With `holds`, the runway is printed with the window its rate was measured over. If nothing is draining the balance, the line prints no runway and says why. With `violated`, the cost is printed alongside. `not determined` is reported when an input is `unknown`, the metrics are not exposed, or no traffic was charged in the window. The report names the reason.

```
$ canton-reliability horizon --prometheus http://prom:9090 --window 24h --k8s-context prod

synchronizer: global-domain::1220…  round: 125,332  price: 0.069 USD/CC (published)  fees: 60 USD/MB, base 200,000 B / 20m (published)

item                              observed                        reference                                      runway at the 24h rate                                verdict
extra_traffic_above_reserve       1,050,000 B · 277 B/s extra     reserve 200,000 B (configured)                 51m to reserve · 1h 3m to zero, if no top-up clears   holds · top-up due within 1m
cc_covers_next_topup              4,210 CC unlocked · 0.24 CC/s   1,043 CC per top-up (published + configured)   3h 39m                                                holds
load_within_purchasing_capacity   610 B/s total                   20,167 B/s (published + configured)            none: load under capacity                             holds · interval in force 1m · 1,200,000 B and 1,043 CC per top-up · at most 62,609 CC/h

charged cost by application, 24h:  wallet-ui 61%  splice-validator 27%  my-settlement-app 12%
sequenced and not delivered, 24h:  0.4% of 52.7 MB
```

The round, the price and the fee parameters come from a MainNet read on 10 December 2026. The base rate on MainNet is 200,000 bytes per 20 minutes. The published documentation still prints 400,000 in all three network tabs. Horizon labels the value `published` and reads it from the ledger on every run.

**Horizon also runs without node access.** Each run is independent; the tool keeps no state between runs. A provider reads the traffic item for every validator it operates from Scan's `GET /v0/domains/{domain_id}/members/{member_id}/traffic-status`. That endpoint needs no auth. The validator's own Scan proxy does not expose it. A provider that is not a Super Validator reads it from a trusted Super Validator's public Scan. Scan carries neither the node's metrics nor its top-up settings, so this path reports the traffic item against a declared reserve; the other two items need the node.

We will propose four upstream changes.

- **A gauge for the cost of the next top-up**, in `canton-network/splice`. The validator app already computes it on every poll and only logs a warning when the wallet cannot cover it. The same boolean already selects the command priority in four places. As a gauge, it lets any operator alert on "the wallet cannot fund a top-up" without installing Horizon.
- **A runway panel** on the *Synchronizer Fees (validator view)* dashboard, which the release bundle ships under `validator-grafana-dashboards/`.
- **An alert rule on purchased traffic.** [Splice's own alerting](https://github.com/canton-network/splice/tree/main/cluster/pulumi/observability/grafana-alerting) has no rule on any traffic-control metric in 0.10.6. That directory is Digital Asset's cluster configuration, and the release bundle does not include it. We submit the rule to a `validator-grafana-alerting/` folder beside the shipped dashboards. Every validator then gets it.
- **Documentation**, in [`canton-network/cf-docs`](https://github.com/canton-network/cf-docs). The Kubernetes deployment guide has an open TODO at the step that turns top-ups on. It asks for the error message an operator sees when a traffic purchase fails on an empty wallet, and for a link to the option to disable automatic top-ups. We write both. We also document how an operator sets the target throughput from measured consumption. The only sizing guidance today is the Super Validator page "Determining good synchronizer traffic parameters", which covers network-wide parameters.

**The wallet balance metric is labelled with the operator's party id.** The report marks that line as not safe to export off the node.

#### 2.4 Drift

**`canton-reliability drift` reports, item by item, how a running node's effective configuration differs from the reference for its Splice release and deployment shape, and what each difference costs.** It resolves the reference, makes the observation, applies the comparison, and prints one line per item. It reads the running deployment rather than a values file. It does not write anything. That makes it safe to run against a production validator. If the schedule feed is unreachable and no floor is supplied, `node.version` reads `not determined`. The installed version is still reported, read from the image tag. The report separates the eight security-class items instead of totalling them.

**`norm.yaml` lists fourteen items, keyed by Splice minor version with per-patch overrides, and by deployment shape.** An item is included only if departing from it has a consequence traceable to a source. Two of the fourteen, as declared:

```yaml
# `reference` resolves per Splice minor version, with per-patch overrides, and per deployment shape. `provenance`
# says where the reference comes from: shipped in the deployment artifacts,
# documented on a guidance page, or derived by us with the reasoning stated.

- item: participant.jvm.heap_options
  class: availability
  shape: [helm, compose]
  observe: process_args(participant)
  # the release-stable heap options; the shipped set also has -XX:HeapDumpPath, -XX:ActiveProcessorCount and -Dscala.concurrent.context.numThreads, which track the resource template
  reference: ["-XX:+UseG1GC", "-XX:MaxRAMPercentage=75", "-XX:InitialRAMPercentage=75",
              "-XX:+HeapDumpOnOutOfMemoryError", "-XX:+UseStringDeduplication",
              "-XX:-UseBASE64Intrinsics"]
  compare: contains_all
  provenance: shipped        # splice-participant chart defaults for the release
  consequence: >
    With no options in force the JVM falls back to its own default heap ceiling,
    which was insufficient for initial ACS commitment reconciliation and
    crash-looped the participant twice, one of them on MainNet.

- item: validator.scan_client.scan_type
  class: security
  shape: [helm, compose]
  observe: effective_config(validator, "scanClient.scanType", "scanClient.threshold")
  reference: [bft, bft-custom]
  compare: in
  holds_when: "scanType == 'bft' or (scanType == 'bft-custom' and threshold >= 1)"
  provenance: documented     # the validator deployment page for the release
  consequence: >
    trust-single makes the node depend on one Super Validator for both liveness
    and integrity. It is deprecated in 0.11.0 and removed in 0.12.0. BFT integrity
    needs at least f+1 matching responses, which bft-custom with no threshold set
    cannot establish.
```

The heap list changes between releases. Splice 0.10.3 added `-XX:-UseBASE64Intrinsics` as the mitigation for CVE-2026-114938. A node on 0.10.6 running only the options an earlier release shipped departs from the reference.

If the node cannot supply an item's reference, the item declares the input it needs and sets `on_unknown_input: not_determined`. With no deployment inputs, `deployment.credentials_changed` then reports `not determined`.

| Item | Class | Reference | A departure means |
| :--- | :--- | :--- | :--- |
| `participant.jvm.heap_options` | availability | Chart and Compose defaults for the installed release | An OOM kill during initial ACS commitment reconciliation |
| `participant.container.memory_limit` | availability | A container limit that backs the heap percentage in force | A heap sized above what the container can back |
| `deployment.limits_within_host_capacity` | availability | The host's real capacity | A heap the host cannot back, whatever the container limit declares |
| `validator.synchronizer.connection_type` | **security** | `bft`, or `bft-custom` with a threshold | `trust-single` makes the node depend on one Super Validator for liveness and integrity. Splice deprecates it in 0.11.0 and removes it in 0.12.0 |
| `validator.scan_client.scan_type` | **security** | The same | The same, on the scan side, whether set through `scanType` or the legacy `nonSvValidatorTrustSingleScan` |
| `validator.auth.enabled` | **security** | `disableAuth: false` | An unauthenticated ledger and admin API. A `compose-disable-auth.yaml` override ships in the bundle |
| `participant.admin_api.auth` | **security** | `adminApi.disableAuth: false` on the participant, and `participantClient.adminApi.disableAuth: false` on the app charts | An unauthenticated participant admin API, which Splice 0.11.0 authenticates by default. A `--disable-participant-admin-api-auth` flag and a `compose-disable-participant-admin-api-auth.yaml` override ship in the bundle |
| `deployment.declared_exposure` | **security** | The documented ingress requirement, which is none | A declared admin surface, where the documentation states that no ingress is required |
| `deployment.container_security_context` | **security** | Capabilities dropped, privilege escalation disabled, seccomp profile set | The same software runs with a weaker posture on one of its two documented paths |
| `node.version` | availability | The minimum validator Splice version for the next event on the node's network, from the Foundation's [schedule feed](https://sv-cal.canton.foundation/schedule.json), or the minor version in the event title when that field is null | A node below the floor cannot follow the next logical synchronizer upgrade. After the November 2026 upgrade that meant a seventeen-step rebuild against a 30-day deadline |
| `participant.protocol_versions.next_lsu` | availability | The protocol version of the scheduled upgrade in [`DsoRules`](https://github.com/canton-network/splice/blob/main/daml/splice-dso-governance/daml/Splice/DsoRules.daml), against the versions the participant reports through its [status API](https://docs.canton.network/reference/admin-api/protobuf/operations/com-digitalasset-canton-admin-participant-v30/participantstatusservice/participantstatus) | The participant stops following the network at the upgrade time. The report prints the topology freeze as the date by which the node must be upgraded |
| `images.digests_pinned` | **security** | The release's published digests | The version string is a label nothing ties to an artifact, and components split across releases are invisible. Helm supports pinning and ships it unset. The Compose `.env` pins its Postgres and nginx images by digest and names the Splice images by tag alone |
| `participant.pruning.schedule` | availability | A configured schedule | Unbounded participant database growth |
| `deployment.credentials_changed` | **security** | Anything other than the Compose `.env` default | A known database credential |

Eight of the fourteen are security-class. The two trust items read a setting that is set in two mechanisms at once. `synchronizer.connectionType` and `scanClient.scanType` each take `trust-single`, `bft` or `bft-custom` in the [chart schema](https://github.com/canton-network/splice/blob/main/cluster/helm/splice-validator/values.schema.json), and the [chart template](https://github.com/canton-network/splice/blob/main/cluster/helm/splice-validator/templates/validator.yaml) still honours the older booleans `nonSvValidatorTrustSingleScan` and `useSequencerConnectionsFromScan` alongside them, resolved by branch precedence. The schema closes part of that overlap: its `allOf[7]` rule forbids `scanAddress` and `nonSvValidatorTrustSingleScan` when `scanClient` is set. On the sequencer side, and on the scan side without `scanClient`, an operator still cannot read their own trust configuration off their own values file. In November 2026 the Splice maintainers [opened an issue](https://github.com/canton-network/splice/issues/8730) to remove `trust-single`: deprecated in 0.11.0, removed in 0.12.0, replaced by `bft-custom` with one SV name and a threshold of 1. Digital Asset published that guidance on the [validator deployment page](https://docs.canton.network/global-synchronizer/deployment/validator-kubernetes) in December 2026, and `norm.yaml` reads the reference for both items from there.

Splice 0.8.0 made `allowedOrigins` required when auth is disabled. Splice 0.10.0 made `enableKeyDownload` and `enableRepairCommands` default to `false`. The first of the three is part of `validator.auth.enabled`. The other two are candidates for the next revision of the catalogue.

**Each item gets one line in the report.** Each line carries the observed value, the reference it was compared against, where the observation came from, and one of the verdicts in 2.1. A `departs` line also prints the item's `consequence`.

```
$ canton-reliability drift --release 0.10.6 --shape compose

item                                    observed          reference           from              verdict
participant.jvm.heap_options            none              6 options           process_args      departs: JVM falls back to its default heap ceiling
deployment.limits_within_host_capacity  28g declared      host 16g            declared          departs: heap is sized from a limit the host cannot back
validator.synchronizer.connection_type  bft               bft, bft-custom     effective_config  matches
validator.scan_client.scan_type         trust-single      bft, bft-custom     effective_config  departs: one SV for liveness and integrity
participant.admin_api.auth              disableAuth true  disableAuth false   effective_config  departs: unauthenticated participant admin API
node.version                            0.10.6            0.10.5 (2026-12-12) schedule feed     matches
images.digests_pinned                   by tag            published digests   image ids         departs: Splice images named by tag alone
```

We will submit three changes upstream.

- **Re-parameterise Canton's startup memory check** against the heap fraction the deployment actually uses. The check needs twice `-Xmx` available on the container. At 75% of container memory that rule can never pass, and Splice sets `startup-memory-check-config.reporting-level` to `ignore` in `parameters.conf`. A configurable ratio lets Splice set that level back to `warn`. Canton then catches an oversized heap for every operator, whether or not they use the Suite. It would not have caught either crash loop. No heap flags were in force in either, and the container had twice `-Xmx` available.
- **Add policy constraints to the chart schema.** It validates shape but not policy: require container resources whenever the JVM options set a RAM percentage, and give `imageDigests` a real per-component shape instead of the untyped object it has today. A third constraint is a one-line fix. In `allOf[4]` the `if` and `then` keys sit inside `properties`. The schema reads them as two properties named "if" and "then", and the rule that would require `auth` when `disableAuth` is true never applies. The schema applies only at Helm install time. It does not apply to a Compose deployment or a running node. From 0.11.0 the rendered Deployments pass `kubeconform`, which validates the rendered output and not the operator's values.
- **Correct the hardware requirements table.** It contradicts the shipped defaults. Our reading is that the table has fallen behind, and we will confirm that with the maintainers before submitting.

The memory check and the schema constraints go to `canton-network/splice`. The documentation correction goes to `canton-network/cf-docs`, the repository for the operator documentation.

Signed build provenance does not exist yet, which limits what the check can verify. Every [image in the 0.10.6 release](https://github.com/orgs/digital-asset/packages?repo_name=decentralized-canton-sync) ships with a provenance statement. That statement cannot be verified today. It is unsigned. Its builder id is the empty string. The predicate does record the source repository and the git revision. `canton-reliability drift` therefore compares image digests instead. That shows the running artifact matches the published one. It does not show the published artifact is trustworthy.

**`canton-reliability drift` needs privileged access to the deployment.** Its limits:

| Concern | How `canton-reliability drift` handles it |
| :--- | :--- |
| What the operator supplies | The host's real capacity, which a cgroup limit does not carry. The version floor, if egress to the schedule feed is forbidden. Their deployment inputs, if they want the credentials item checked |
| Egress | The registry and schedule-feed reads are anonymous and egress-only, which suits a deployment whose documented ingress requirement is none and which already requires egress on 443 to every SV. If an environment forbids them, the published digests and the version floor are supplied as inputs and the items are reported as declared |
| Credentials | Never extracted from a running node, never tested against a live service. Canton's own configuration dump excludes them, and the same rule applies. The credentials item runs only against deployment inputs the operator points `canton-reliability drift` at, and reads `not determined` otherwise |
| Reachability | Declared exposure is read from the deployment: Kubernetes `Service` and `Ingress` objects, or Compose port publications and their bind addresses. Reachability from outside the network is not tested, and the report says so rather than reporting the weaker check as the stronger one |

#### 2.5 Reentry

**`canton-reliability reentry preflight` evaluates all twelve conditions against the running node and the operator's backup artifacts, and computes the recovery runway against each SV where the retention input allows, reporting the soonest one.** It performs no restore and mutates nothing on the production node.

`retentionPeriod` takes one of the input states in 2.1: `published` once the `SequencerIdentityConfig` field exists, `declared` when the operator supplies it (usually a value from their SV sponsor), and `unknown` otherwise. With an `unknown` input the runway is not computed, and the report names the missing input and why it cannot be obtained. That field is one of the upstream contributions below.

**`canton-reliability reentry restore-test` loads the dumps into a throwaway Postgres instead of the operator's node, and verifies that they restore successfully.** It boots a participant against the restored database with no synchronizer connection, and destroys both afterwards. The test checks:

1. The dumps load to completion.
2. They are mutually consistent: they load into one instance and agree on participant id and party set.
3. The participant initializes against the migration the dumps belong to.

A truncated or incomplete dump can still carry a valid archive header, so the dump itself has to be restored to verify that it loads. The test runs after `preflight`. It cannot confirm that the node would rejoin the network, because the test does not connect to it.

The [backup page](https://docs.canton.network/global-synchronizer/production-operations/validator-backups) offers three methods: a `pg_dump` archive, a snapshot of the persistent volume, and a cloud provider backup tool. The last two have no archive header and do not load into a throwaway Postgres. For those two, `restore-test` and the conditions that read an artifact report `not determined` and name the method. The operator can supply a `pg_dump` archive to get a verdict.

**`reentry.yaml` lists twelve conditions.** A condition is included only if a source states it. Eleven come from the operator documentation with a value a check can compare against. The twelfth is the acknowledgement deadline. The [SV pruning page](https://docs.canton.network/global-synchronizer/production-operations/sv-pruning) has stated that rule since 13 October 2026 and names no value. Its reference comes from `SequencerPruningTrigger` and its provenance stays `derived`. Two entries, one of each kind:

```yaml
# A condition enters because a source requires it, or because the implementation
# enforces it. `runway` is present where the condition has time left to report.

- condition: acknowledgement_age_within_retention
  group: timing
  provenance: derived        # SequencerPruningTrigger; the SV pruning page states the rule without a value
  observe:
    metric: splice_store_last_ingested_record_time_ms
    labels: [store_name, store_party, synchronizer_id]
    reduce: last
    as: last_ingested_at     # a proxy: the sequencer's own acknowledgement is not readable from the node
  input:
    name: sequencer_retention_period
    per: sv
    states: [published, declared, unknown]
  holds_when: "now - last_ingested_at < sequencer_retention_period"
  runway: "sequencer_retention_period - (now - last_ingested_at)"
  on_unknown_input: not_determined
  consequence: >
    Each SV's SequencerPruningTrigger disables every member whose acknowledgement
    is older than now - retentionPeriod, then prunes. The node loses membership
    with its data intact, and the documented route back is full re-onboarding.

- condition: users_since_backup
  group: node
  provenance: documented
  observe:
    node: user list
    artifact: users recorded in the validator-app dump
    as: [live_users, dump_users]
  input:
    name: backup_location
    states: [declared, unknown]
  holds_when: "count(live_users - dump_users) == 0"
  on_unknown_input: not_determined
  consequence: >
    Users onboarded after the backup point are not restored by it, and the
    documentation requires them to be re-onboarded by hand.
```

| Condition | Read from | Provenance |
| :--- | :--- | :--- |
| `identities_backed_up` | The operator's secret store, against live identity from the validator admin API `/api/validator/v0/admin/participant/identities`. The endpoint fails on a participant without an external KMS unless `enableKeyDownload: true` is set, which it is not by default since Splice 0.10.0 | documented |
| `postgres_cadence` | Backup artifacts, at least every four hours | documented |
| `snapshot_ordering` | Dump archive headers: the validator-app snapshot strictly earlier than the participant's | documented |
| `historical_spacing` | Artifacts, against the participant's effective pruning retention | documented |
| `lsu_retention` | Artifacts, and the dump's migration id against the node's current migration | documented |
| `restore_point_within_retained_history` | The dump's restore point, against the retention input | documented |
| `on_current_synchronizer` | The participant's connected physical synchronizer, against the scheduled upgrade in [`DsoRules`](https://github.com/canton-network/splice/blob/main/daml/splice-dso-governance/daml/Splice/DsoRules.daml) through Scan. A node still on the old synchronizer gets a runway. The Super Validators remove the old synchronizer 30 days after the upgrade time | documented |
| `pruning_schedule_configured` | Participant admin API `GetParticipantSchedule` | documented |
| `recovery_route_available` | Artifacts and KMS reachability, since an identities dump holding only `KmsKeyId` references needs the KMS. The participant config also gates the route: the repair service is off by default since Splice 0.10.0, and importing the contracts of the operator's parties needs `enableRepairCommands: true` | documented |
| `users_since_backup` | Node user list against dump contents | documented |
| `parties_not_migrated` | Topology `ListPartyToParticipant`, for parties hosted on several participants and external parties | documented |
| `acknowledgement_age_within_retention` | `splice_store_last_ingested_record_time_ms` on the validator's own store, against the retention input, per SV | derived |

A validator cannot read its own acknowledgement from the sequencer. The sequencer computes the deadline from each member's `safePruningTimestamp`, which it does not publish to that member. Store ingestion time is the closest value available on the node, and the report labels it a proxy.

The Foundation's [November 2026 LSU recovery runbook](https://docs.canton.network/global-synchronizer/production-operations/validator-recovery-november-2026-lsu) gives a read-only Canton console preflight that overlaps `parties_not_migrated` and `users_since_backup`. `canton-reliability reentry preflight` adds four things: it runs without a Canton console, on both deployment shapes, against documented thresholds, and before an incident.

If a condition has a `runway`, its line prints the soonest runway across every SV, naming that SV and the state of the retention input. A `not determined` line names the `unknown` input, or the value that is missing from the node and artifacts.

```
$ canton-reliability reentry preflight --backups s3://ops-backups/validator/ --retention 30d@sv-sponsor

condition                             observed          reference          verdict
identities_backed_up                  2026-12-09 03:11  fresher than node  holds
postgres_cadence                      no timestamp      within 4h          not determined: plain-SQL dumps carry no timestamp
snapshot_ordering                     no timestamp      strict ordering    not determined: plain-SQL dumps carry no timestamp
pruning_schedule_configured           retention 48h     configured         holds
on_current_synchronizer               ::36-7            ::36-7             holds
users_since_backup                    3 users           0                  violated: 3 users need manual re-onboarding
acknowledgement_age_within_retention  42s               30d (declared)     holds: 29d 23h 59m runway before sv-sponsor disables this node
```

The sample is abridged. It shows seven of the twelve conditions.

The report never prints one verdict for the node, or the words "recovery verified": `preflight` holding does not mean the dumps would load, and `restore-test` passing does not mean the node would rejoin.

We will submit four upstream contributions.

- **A retention field on `SequencerIdentityConfig`** in [`DecentralizedSynchronizer.daml`](https://github.com/canton-network/splice/blob/main/daml/splice-dso-governance/daml/Splice/DSO/DecentralizedSynchronizer.daml), which already states `sequencerId` and `availableAfter` per SV on-ledger, and on `DsoSequencer` in Scan's external `GET /v0/dso-sequencers`. A validator reads each SV's sequencer entry there. `availableAfter` states when a participant may subscribe. The new field states how long a participant may be absent. Splice 0.10.6 already computes the value on the SV side and exports it as `splice_sequencer_pruning_retention_hours`, next to `splice_sequencer_pruning_unpruned_span_hours` and `splice_sequencer_pruning_disabled_members`, with a Grafana panel and an alert ([splice PR 8910](https://github.com/canton-network/splice/pull/8910)). A validator cannot scrape an SV's metrics. The runway can then be computed from a published value instead of a declared one. Each shared result with `unknown` shows an operator who could not obtain the value.
- **The custom-format dump (`pg_dump -Fc`) in the backup documentation.** A `-Fc` archive records `Archive created at` in its header, with the source database name, unlike the plain-SQL dumps documented today. We verified three things about it. The header is unchanged after the file is copied or its mtime is forged. It can be read without a running server. It records the time `pg_dump` was invoked. It does not record the time the dump finished. Without it, `snapshot_ordering` and `postgres_cadence` cannot be verified from the artifact.
- **The Kubernetes restore procedure**, whose load step currently reads that restoring storage and databases "depends on the storage and DBs used by the components, and is not documented here". Restoring those databases is what `canton-reliability reentry restore-test` does, so writing the step down is a byproduct of building the mode.
- **A warning against restoring a backup onto the live network to test it.** Two copies of one identity on the same sequencers make the live node lose data it still needs. Neither the backup page nor the disaster-recovery page states this today.

**Both modes read the operator's backup artifacts and never copy the key material in them.**

| Concern | How `canton-reliability reentry` handles it |
| :--- | :--- |
| Key material | The identities dump holds either private keys or `KmsKeyId` references. Only the dump's `id` and key set are compared against live node identity, to establish freshness and which recovery route exists. Key material is never copied, printed, or transmitted |
| Backup artifacts | Left where the operator put them. Read for their archive headers, their restore points, and the users the validator-app dump records |

#### 2.6 Data and privacy

Every module runs on the operator's own infrastructure.

| Concern | Answer |
| :--- | :--- |
| What Vitals reads | Prometheus-format metrics, directly from the node's own `/metrics` endpoints on port 10013 or from the operator's Prometheus. Vitals needs no credentials, admin API or deployment access |
| What Horizon reads | The participant's and validator app's metrics, directly or through the operator's Prometheus. The fee parameters and current CC price, through the node's Scan proxy. The currently active top-up settings, from the running node deployment. A provider that cannot scrape a validator reads its traffic status from a trusted Super Validator's public Scan |
| What Drift reads | A Kubernetes context or the Docker socket, for resolved configuration, process arguments and cgroup limits. The participant and validator admin APIs, and `DsoRules` through Scan. The registry, for the digests published for the installed release. The Foundation's schedule feed, for the version floor |
| What Reentry reads | `preflight`: the validator and participant admin APIs, the DSO sequencer list and the upgrade schedule through Scan, and the operator's own backup location. `restore-test`: the operator's dumps, loaded into a throwaway Postgres it creates and destroys |
| What it writes | Nothing. No module mutates node state. Horizon never buys traffic, never changes a setting, and has no key. Drift never rewrites an operator's configuration. Neither Reentry mode connects a second node to the network |
| What leaves the node | Nothing, unless the operator chooses to share a result. Shared results use the result-sharing format and the anonymisation rule delivered under Milestone 0. The fleet figures come only from shared results, and sharing is measured under Milestone 6 |

### 3. Architectural Alignment

**Everything runs against existing interfaces.** The four modules read only interfaces that exist today, listed in 2.6. No protocol change is required. The one on-ledger change is a single optional field on an existing record, and the one change to the validator app itself adds a gauge for the cost of the next top-up. The Suite is licensed Apache-2.0, the licence Splice uses. Every upstream code contribution goes to `canton-network/splice` through its review process. Every documentation contribution goes to `canton-network/cf-docs`, the repository that holds the operator documentation published at docs.canton.network.

The Suite uses and extends existing Canton and Splice components where possible:

- We re-parameterise **Canton's startup memory check** (`StartupMemoryCheckConfig`) instead of writing a second heap check
- We extend **the chart schema** and populate its `imageDigests` map
- We use **`health.dump()`** where it applies and keep its secret redaction
- We read **Canton's HTTP health endpoints**, `/health/live` and `/health/ready` on port 5071 since Splice 0.10.0, instead of adding a probe of our own. Readiness reports ready only after the database migrations finish. A node that is still migrating reads as not ready

**The Suite works alongside existing tooling and funded work.**

| Work | What it covers | What the Suite adds |
| :--- | :--- | :--- |
| [kube-bench](https://github.com/aquasecurity/kube-bench), [Docker Bench for Security](https://github.com/docker/docker-bench-security), [Trivy](https://github.com/aquasecurity/trivy), [Polaris](https://github.com/FairwindsOps/polaris) | Generic cluster and container posture, which we do not intend to rebuild | The Canton layer: heap sized against ACS commitment reconciliation, a release name mapping to specific image digests. A pod spec does not mark `scanClient.scanType` as a security setting |
| [`splice-topology-key-monitor`](https://docs.canton.network/global-synchronizer/production-operations/topology-key-monitor), a Helm chart Splice ships from 0.9.5, documented on 30 October 2026 | Polls a participant's topology state and logs a `WARN` line for every topology transaction or proposal signed by a tracked key. The operator supplies the key fingerprints. It is the first operator-installable monitoring component in the Splice charts | The monitor watches signing keys, and the Suite reads metrics and configuration. The two do not overlap. Splice ships the chart for operators to install, which is the packaging the Suite uses for its own artifacts |
| Digital Asset's Scalability, Performance and Robustness grant | CILR, a continuous 16-synchronizer / 600-validator environment testing every release for regressions, with per-sequencer availability metrics, renewed quarterly | The configuration of one operator's production node, which a test environment does not observe. DA's sequencer health data is one more input `preflight` can consume |
| [Digital Asset's approved security-review grant](https://github.com/canton-foundation/canton-dev-fund/blob/main/proposals/2026-06-DA-Security-Reviews-of-Core-Canton-Network-Components.md), Milestone 9 (VALK8), delivery Q1 2027 | A review and hardening of the Kubernetes validator deployment tooling | Whether a running node still conforms to it. Whatever the review changes in the charts becomes the reference `norm.yaml` reads for that release |
| [Digital Asset's per-user traffic accounting](https://github.com/canton-foundation/canton-dev-fund/blob/main/proposals/2026-07-DA-user-paid-traffic-accounting.md), an approved grant of 5 August 2026, shipped as the Traffic Enforcement App | Splits a node's traffic cost among its users and enforces per-user limits, inside the node | Horizon measures the node's distance to exhaustion and does not change any user account |
| [HALO](https://github.com/canton-foundation/canton-dev-fund/pull/745), a pending proposal under RFP #4 | Application failover across participants, with an optional top-up that buys traffic from measured consumption | Horizon reports how long traffic and coin last, and does not spend coin |
| [Open Source Traffic Purchase App](https://github.com/canton-foundation/canton-dev-fund/pull/855), an approved grant under RFP #7, merged on 4 November 2026 | A wallet app with which any Canton Coin holder buys traffic for a validator, including one that can no longer transact on its own | Horizon reports when a node will reach that state, and does not buy traffic. A sponsor purchase through this app is one way to clear a `violated` traffic or coin report |
| [CC Space](https://cc.itrocket.space), a hosted alerting service | A traffic runway alert, shipped since [24 September 2026](https://forum.canton.network/t/cc-space-alerts-more-triggers-more-channels-lower-cost/9223), over web, email, Telegram, Slack, PagerDuty and webhook, priced in credits. It reads Scan | Horizon is open source, runs where the operator runs it, does not transmit anything, and prints how every figure was computed |
| [Hacken's Canton Monitor](https://github.com/canton-foundation/canton-dev-fund/blob/main/proposals/2026-05-Hacken-Canton-Monitor-proposal.md), an approved grant, PR #302 of 26 August 2026 | In-node runtime monitoring on the Ledger API, with topology-drift, permission and key-risk detectors, SIEM-consumable alerts and party-risk scoring | The Monitor detects threats in ledger behaviour and scores counterparties. Vitals and Drift compare one node's own metrics and configuration against a published reference, and print what each departure costs |
| Catalyst Blockchain Manager | Creating and restoring validator identity dumps. The material we could retrieve covers performing backup and restore; whether it also verifies them is unconfirmed | Whether the dumps restore, and whether the twelve conditions in `reentry.yaml` for rejoining hold. Reentry never takes over an operator's backup path, and the two can be used together either way |
| Denex's Localnet grant | Declarative multi-node orchestration, which is what any end-to-end restore drill needs | No second orchestrator |

**The modules cover different aspects of validator reliability.** Drift and Reentry check declared state: configuration, backups and the node's position. Vitals checks measured behaviour: a node can be configured for BFT and be reaching one sequencer, and a pruning schedule can be configured and not be keeping up. Horizon checks the top-up settings a node declares against the consumption rate it measures. Drift and Reentry read two of the same values: the participant's pruning schedule and the scheduled logical synchronizer upgrade. Drift checks the node's configuration against them. Reentry checks whether the operator's backups and the node's own position fall inside the window they define. Those two values are the whole overlap between what the two modules read. Vitals and Reentry both read the store ingestion metric, and Horizon and Drift both read the deployment's effective configuration.

**Vitals also answers RFP #27, Security Monitoring, Auditability and Evidence.** Its security scope and the RFP's questions are in 2.2.

**Anyone in the ecosystem can add a check to the Suite.** Most checks can be added as a YAML entry: what to read, when the condition holds, and what happens when it does not. A check that needs code is added as a module in the same repository.

**The Suite's repository moves to a neutral organisation.** Candidates are the Node Deployment & Operations SIG and the `canton-network` organisation. The move happens once 5 contributors from outside Equilibrium have landed changes or 50 operators are running the Suite. Equilibrium stays on as maintainer-of-record.

### 4. Backward Compatibility

*The proposal has no backward compatibility impact.* Every module is an external, read-only consumer of the deployment and of existing APIs. `vitals.yaml`, `norm.yaml` and `reentry.yaml` are new artifacts. The proposed `SequencerIdentityConfig` field and the matching field on Scan's `DsoSequencer` response are optional, and a validator reading a record without them behaves exactly as it does today. The proposed change to Canton's startup memory check alters only whether a warning is logged, remains configurable through the existing reporting-level setting, and lands through Splice's own review. The proposed upstream manifest is additive (one new file and one additional staged directory) and changes nothing about how existing dashboards are built or imported. The proposed gauge, dashboard panel and alert rule are additive and change nothing about how existing metrics, dashboards or rules are produced or consumed.

---

## Milestones and Deliverables

Two engineers work in parallel. One builds the frame, then Vitals and Horizon. The other starts Drift at grant start and then Reentry. The module milestones are accepted in order. Upstream review, pilot operators and Splice releases pace the later dates, and engineering does not.

### Milestone 0: The Suite frame shipped

- **Estimated Delivery:** ~1 month from grant start
- **Focus:** The `canton-reliability` command and the parts the modules share: the runner, the catalogue schema for the three catalogued modules, the report format with `not determined` as its third verdict, the provenance and input-state labels, the result-sharing format and anonymisation rule, and the contribution guide. Scheduled operation runs a module's checks on an interval instead of once. Fleet mode ships in Milestone 5.
- **Deliverables / Value Metrics:**
  - `canton-reliability` published Apache-2.0, with the contribution guide: how a check is added as a YAML entry, and how a check that needs code is added as a module
  - The report format and catalogue schema published, with the provenance and input-state labels in 2.1 and the keying by Splice minor version
  - The result-sharing format and anonymisation rule published
  - Scheduled operation shipped: the runner runs on an interval, with `systemd` timer and Kubernetes `CronJob` examples. Each module then runs on a schedule from the milestone it ships in

### Milestone 1: Vitals shipped, security items first

- **Estimated Delivery:** ~1.5 months from grant start
- **Focus:** `vitals.yaml` for the current Splice minor version, covering all ten metrics, the three security-class items first, with Compose and Kubernetes at reporting parity for the metrics both shapes expose. Importable alert rules. `canton-reliability vitals` reporting a node against `vitals.yaml`. `validator-alerts.yaml` and bundle staging proposed upstream. Validator-facing health documentation contributed. Native-histogram prerequisites resolved per rule.
- **Deliverables / Value Metrics:**
  - `canton-reliability vitals` and `vitals-alerts.yaml` published Apache-2.0, with `vitals.yaml` for the current Splice minor version
  - `vitals-alerts.yaml` stating its Grafana version floor of Grafana 13 or newer, the floor the bundled dashboards set
  - `vitals.yaml` covering all ten metrics, each rule's histogram prerequisite stated, at reporting parity on both deployment shapes for the metrics both shapes expose. Volume fullness is a kubelet metric with no Compose equivalent. It reads `not determined` on Compose
  - Label sets published for every metric this milestone covers, each confirmed by a scrape rather than inferred, so an operator can tell what is safe to export off-node
  - `validator-alerts.yaml` and bundle staging submitted to `canton-network/splice`
  - Validator-facing health documentation submitted to `canton-network/cf-docs`

### Milestone 2: Horizon shipped, with the path for providers without node access

- **Estimated Delivery:** ~2.5 months from grant start
- **Focus:** `canton-reliability horizon` on Kubernetes or Docker Compose, with or without Prometheus. Horizon for a provider that operates validators it cannot scrape. It reads the traffic item for each of them from a trusted Super Validator's public Scan. The four upstream changes submitted.
- **Deliverables / Value Metrics:**
  - `canton-reliability horizon` published Apache-2.0. It reports all three items, per synchronizer, on both deployment shapes, with or without Prometheus, as JSON and as a terminal table
  - The two extra report lines: how much traffic each application used, and how much was charged but never delivered
  - A recorded run on a TestNet validator we run, with top-ups on and an empty wallet, showing `extra_traffic_above_reserve` and `cc_covers_next_topup` both `violated`. The recording also shows an end-user party on that node refused with `Traffic balance below reserved traffic amount`
  - The `canton-reliability horizon` documentation. It lists every metric the module reads, with its labels, confirmed by a scrape of that validator, and cites the source for what happens when each item does not hold
  - The path without node access shipped. For every validator a provider operates, one per run, it reports `extra_traffic_above_reserve` and the consumption rate from a trusted Super Validator's Scan traffic status alone, against a reserve the provider declares
  - Three upstream changes submitted to `canton-network/splice`: the gauge for the cost of the next top-up, the runway panel, and the alert rule on purchased traffic in a `validator-grafana-alerting/` folder beside the shipped dashboards
  - The documentation change submitted to `canton-network/cf-docs`, closing the deployment guide's open TODO on the insufficient-funds error and the link to disabling top-ups

### Milestone 3: Drift shipped, covering the field failures

- **Estimated Delivery:** ~4 months from grant start
- **Focus:** `norm.yaml` for the current Splice minor version, and `canton-reliability drift` shipped Apache-2.0, reporting all fourteen items at reporting parity on Kubernetes and Docker Compose. The three resourcing items, the two trust types, the version floor and the protocol-version check between them cover every configuration incident in Motivation that a current Splice release can still reproduce. The three upstream contributions submitted.
- **Deliverables / Value Metrics:**
  - `canton-reliability drift` published Apache-2.0, reporting all fourteen items at reporting parity on Kubernetes and Docker Compose
  - `norm.yaml` published for the current Splice minor version, with each item's reference traced to the artifact it was read from
  - The three upstream contributions submitted: Canton's startup memory check re-parameterised and the schema policy constraints to `canton-network/splice`, and the hardware requirements correction to `canton-network/cf-docs`

### Milestone 4: Reentry shipped, preflight and restore-test

- **Estimated Delivery:** ~5 months from grant start
- **Focus:** `canton-reliability reentry preflight` and `reentry.yaml`, published Apache-2.0, the check covering all twelve conditions on Kubernetes and Docker Compose alike. `canton-reliability reentry restore-test`, confirming an operator's real dumps load in isolation. The retention field on `SequencerIdentityConfig` and on `DsoSequencer` submitted upstream by month 2, in parallel with the module work. The three documentation contributions submitted: the custom-format dump recommendation, the undocumented Kubernetes restore procedure, and the warning against restoring onto the live network.
- **Deliverables / Value Metrics:**
  - `canton-reliability reentry preflight` published Apache-2.0, covering all twelve conditions on both deployment shapes
  - `reentry.yaml` published, with each of the twelve conditions traced to the source that states it
  - `canton-reliability reentry restore-test` published Apache-2.0, executing the restore of an operator's real dumps in isolation. It needs a `pg_dump` archive. A persistent-volume snapshot and a cloud provider snapshot report `not determined`. The preflight conditions that read an artifact report `not determined` for those two methods as well
  - The retention field on `SequencerIdentityConfig` and on `DsoSequencer` in Scan's external API, submitted to `canton-network/splice`
  - The three documentation contributions submitted to `canton-network/cf-docs`

### Milestone 5: The catalogues track Splice, fleet mode, and handover

- **Estimated Delivery:** ~6 months from grant start
- **Focus:** `vitals.yaml`, `norm.yaml` and `reentry.yaml` republished for every Splice minor version, with an override for every patch release that changes a reference value. That shows both kinds of departure: the node's configuration changed, or the reference changed in a new Splice release while the node did not. `canton-reliability horizon` verified against every Splice minor version shipped since grant start, with any change to the metrics, configuration keys or endpoints it reads called out. Fleet mode: the same report over many nodes, rolled up per item. The maintenance plan published, naming who maintains the Suite after the grant. Every upstream contribution closed out.
- **Deliverables / Value Metrics:**
  - `vitals.yaml` published for each Splice minor version within 14 days of its first release, with changed items called out, and a patch override within 14 days of any patch release that changes a reference value
  - `norm.yaml` published on the same schedule, with changed items called out and the published image digests of every patch release in the line
  - `reentry.yaml` published on the same schedule, with changed conditions called out
  - `canton-reliability horizon` verified against each Splice minor version shipped since grant start, and against any patch release that changes what it reads, with those changes called out
  - Fleet mode shipped: the same report over many nodes, rolled up per item
  - Integration path documented for at least one node-management platform
  - A published maintenance plan naming Equilibrium as maintainer-of-record, the release process, and the conditions under which the repository moves to a neutral organisation
  - Each of the thirteen upstream contributions merged into `canton-network/splice` or `canton-network/cf-docs`, declined with a stated reason, or in review for at least 30 days

### Milestone 6: Adoption

- **Opens:** on Milestone 5 acceptance. **Deadline:** 12 months from grant approval.
- **Focus:** Verified adoption of the Suite by the operators and organisations it is built for, per the table below. Running any one module qualifies. This milestone carries 40 percent of the base grant. Partial adoption earns partial payment.
- **Payment structure:** the adoption pool is 1,650,000 CC: 500,000 CC for the first Super Validator running the Suite, 350,000 CC for the second, and 200,000 CC per further qualified organisation for up to four organisations. The completion tranche is 655,000 CC. It is payable only after at least one pool organisation qualifies and every completion criterion below is met.
- **Deliverables and tranches:**

| Deliverable | Acceptance criteria | Tranche payout |
| :--- | :--- | :--- |
| First Super Validator adoption | One Super Validator running `canton-reliability` on its own validator nodes. Evidence: a public statement by the Super Validator, or its attestation to the Foundation, naming the Splice release checked | 500,000 CC |
| Second Super Validator adoption | A further Super Validator running `canton-reliability` on its own validator nodes, with the same evidence | 350,000 CC |
| Organisation adoption | Each further qualified organisation: a further Super Validator running it on its own nodes, a Node-as-a-Service provider running it across the validators it operates, or a consumer of `vitals.yaml`, `norm.yaml`, `reentry.yaml` or the JSON output in its own tooling (a monitoring tool, a node-management platform, a provider's internal tooling, or Splice itself). Evidence: for an open-source consumer, the public code consuming the catalogue or the output; otherwise the organisation's public statement or attestation to the Foundation, naming what it runs and across how many validators | 200,000 CC per organisation, up to 800,000 CC |
| Milestone completion | Every criterion in the list below, with the evidence named there | 655,000 CC |
| **Milestone 6 maximum** | | **2,305,000 CC** (40% of the base) |

- **Completion criteria**, all required:
  - `canton-reliability` in use by 10 distinct validator operators across both deployment shapes. Evidence: operator attestations to the Foundation
  - 5 of those operators running it on a schedule rather than ad hoc. Evidence: operator attestations
  - 10 operators choosing to share a result. Evidence: the shared results
  - A published count of departures found and corrected out of the shared results, with at least 3 corrected and security-class items reported separately. Evidence: the shared results
  - 3 operators having corrected an item after a `not determined` or failing report: enabled `metrics.enable`, supplied the retention input, changed their top-up settings or funded their wallet, or upgraded past a version floor. Evidence: operator attestations
  - 2 checks contributed from outside Equilibrium, merged. Evidence: the merged pull requests
- **Verification:** attestations go to the Foundation directly rather than through Equilibrium, and shared results identify a node only as far as the Milestone 0 anonymisation rule allows.

### Maintenance: the Suite tracks Splice, quarter on quarter

- **Estimated Delivery:** Quarterly, from the quarter after Milestone 5, for 4 quarters
- **Focus:** `vitals.yaml`, `norm.yaml` and `reentry.yaml` kept current for every Splice minor version, `canton-reliability horizon` kept working against every Splice minor version, contributed checks reviewed, and the Suite frame kept working. Splice ships a release most weeks, and eleven releases shipped between 1 October and 10 December 2026. A quarter of maintenance covers the minor versions Splice ships in that quarter, plus a patch override for every patch release that changes a reference value. Equilibrium is maintainer-of-record. The scope lets the core contributors or the SIG maintain it at this level of funding if Equilibrium stopped: most checks are a YAML entry, and the repository will move to a neutral organisation.
- **Deliverables / Value Metrics:**
  - `vitals.yaml`, `norm.yaml` and `reentry.yaml` current for every Splice minor version shipped in the quarter, within 14 days of its first release, and a patch override within 14 days of any patch release that changes a reference value
  - `canton-reliability horizon` verified against every Splice minor version shipped in the quarter, within 14 days of its first release, and against any patch release that changes what it reads, with those changes called out
  - Every contributed check reviewed, and merged or declined with a stated reason
  - The Suite frame working against the current Splice release

## Acceptance Criteria

Each milestone is accepted against the capabilities and acceptance checks stated under that milestone, with the published artifacts providing the evidence.

- **Milestones 0 through 5:** the named artifacts are published and accepted by the committee.
- **Milestone 6:** the Foundation receives the evidence named in the adoption table. Pool payments pay per qualified organisation; the completion tranche also requires at least one qualified organisation and every bundled criterion. Partial adoption earns partial payment.
- **Maintenance:** each quarter's deliverables are published as specified.

Every release must satisfy the following conditions:

- **No item is ever reported as passing based on a value the module had to assume.** If a required input is absent or a value cannot be read, the report says `not determined` and names the reason.
- **Every metric in `vitals.yaml` carries a label set confirmed by a scrape.**
- **`canton-reliability drift` never mutates node state or rewrites an operator's configuration.** It reads the running deployment and writes nothing.
- **`canton-reliability horizon` never buys traffic and never changes a setting.**
- **Every `canton-reliability horizon` runway names the window its rate was measured over.**
- **`restore-test` never touches the live synchronizer or the operator's production node.** It runs the restore in a throwaway instance it creates and destroys, and does not connect to anything.

Payment does not depend on upstream outcomes beyond what is stated here: each of the thirteen upstream contributions counts as delivered when merged, declined with a stated reason, or in review for at least 30 days.

## Funding

**Total Funding Request:** Up to 5,760,000 CC base. Maintenance is priced separately at 330,000 CC per quarter for four quarters. With all four quarters the maximum is 7,080,000 CC. The base assigns 60 percent to engineering across Milestones 0 through 5 and 40 percent to adoption in Milestone 6. The Suite frame is built once and priced once, under Milestone 0.

The four proposals this merged proposal replaces were priced at 0.117 USD per CC (25 September 2026). This proposal is priced at 0.069 USD per CC (10 December 2026). In USD, it asks for about 10 percent less than the four combined: the frame, program overhead, and shared clients are priced once, and one adoption milestone and one maintenance line replace four of each.

### Payment Breakdown by Milestone

- Milestone 0 (The Suite frame shipped): **385,000 CC** upon committee acceptance (~7% of the base)
- Milestone 1 (Vitals shipped, security items first): **560,000 CC** upon committee acceptance (~10% of the base)
- Milestone 2 (Horizon shipped, with the path for providers without node access): **715,000 CC** upon committee acceptance (~12% of the base)
- Milestone 3 (Drift shipped, covering the field failures): **695,000 CC** upon committee acceptance (~12% of the base)
- Milestone 4 (Reentry shipped, preflight and restore-test): **870,000 CC** upon committee acceptance (~15% of the base)
- Milestone 5 (The catalogues track Splice, fleet mode, and handover): **230,000 CC** upon final release and acceptance (~4% of the base)
- Milestone 6 (Adoption): up to **2,305,000 CC** (40% of the base), paid as an adoption pool (1,650,000 CC) plus a completion tranche (655,000 CC), per the Milestone 6 table
- Maintenance (the Suite tracks Splice, quarter on quarter): **330,000 CC** per quarter, for 4 quarters, upon quarterly acceptance


### Volatility Stipulation

The project runs beyond six months: engineering is scoped at six months, the adoption milestone opens at Milestone 5 acceptance and pays per qualified organisation until its 12-month deadline, and maintenance follows for four quarters. The grant is denominated in fixed Canton Coin and will require a re-evaluation at the 9-month mark, covering every milestone and maintenance quarter not yet paid, against the CC/USD reference price stated at approval. Should the CC/USD price move more than 25 percent from that reference, in either direction, before a scheduled re-evaluation, either party may bring the re-evaluation forward.

---

## Co-Marketing

Upon release, Equilibrium will collaborate with the Foundation on:

- Announcement coordination, timed to the Splice release the catalogues are published for
- A technical write-up on Vitals: what the values are, where they come from, and which metrics carry party labels
- A technical write-up on Horizon for new operators: the reserve, the refusal a new node hits, and how to set the target throughput from measured consumption
- A technical write-up on Drift: the fourteen items, where each reference value comes from, and why it reads the running deployment
- A technical write-up on Reentry: the twelve recovery conditions, the recovery runway, and why `restore-test` never connects to the network
- Publication of the fleet figures from the results operators share under Milestone 6, for which we found no published equivalent:
  - Vitals: the share of shared nodes with a metric outside its `vitals.yaml` range, and the share outside on a security-class metric
  - Horizon: the share whose Canton Coin runway was under a day
  - Drift: the share departing from the configuration Splice ships, and the share below the BFT threshold for scan or sequencer connections
  - Reentry: the share satisfying every recovery condition, and the share reporting the retention input as `unknown`
- An operator walkthrough aimed at new validator operators during onboarding, when the cost of a wrong setting is highest
- Presentation to the Node Deployment & Operations and Security SIGs
- Publication of the disablement model, since the SV operator page states the rule without a value, and only `SequencerPruningTrigger` gives the number
- Publication of the account of the startup memory check, since the reason its reporting level is set to `ignore` is discoverable only by reading the image configuration

## Rationale

**The four modules are one tool.** They share one runner, one report format, one contribution path and one install. Funding them together prices the frame once and gives the committee one adoption milestone for the tool in place of four for its commands. This proposal supersedes the four open module proposals: [#747](https://github.com/canton-foundation/canton-dev-fund/pull/747) Reentry, [#748](https://github.com/canton-foundation/canton-dev-fund/pull/748) Norm + Drift, [#749](https://github.com/canton-foundation/canton-dev-fund/pull/749) Vitals and [#861](https://github.com/canton-foundation/canton-dev-fund/pull/861) Horizon. We close those four pull requests with a pointer to this one.

**A Grafana rule has no structured field for most of what `vitals.yaml` records.** We could have published the thresholds only as Grafana alert rules. An operator running Grafana would still get an alert. But a Grafana rule has two real fields: a query and a threshold. Everything else it carries is free text. There is no structured place in it for where the number came from, what breaks when the threshold is crossed, which labels the metric carries, or whether the problem is a security one. Those details matter to the operator receiving an alert. Furthermore, a rule-based approach only reaches operators who run Grafana. Providers and monitoring tools that would use those values in their own way would have to source them manually. So we publish the catalogue as its own file, and generate the Grafana rules from it.

**Two other monitoring efforts overlap Vitals.** [0xstack's Canton Sentry](https://github.com/canton-foundation/canton-dev-fund/pull/1362), filed on 2026-12-10 under RFP #20, is an on-premise Prometheus and OpenTelemetry canary. It collects and forwards node-local telemetry, while Vitals states what each value should be and what crossing it costs. [`web3validator/canton-validator-toolkit`](https://github.com/web3validator/canton-validator-toolkit) is a free MIT-licensed Prometheus and Grafana stack with its own thresholds. The distinction there is provenance: Vitals labels where every threshold comes from.

**A Prometheus rule alone would miss the case Horizon is built for.** We could have shipped only a Prometheus alert rule on the traffic runway. Every operator with Prometheus would import one file. But a rule can only read metrics, and two of the three items cannot be computed from metrics at all:

- The coin runway needs the price of a byte, which is on the ledger
- The load check needs the target throughput, which is in the node's configuration

An end-user party on a node whose operator wallet has run dry hits the same refusal today. A traffic rule would show the balance at zero. It would not show that no top-up can happen. `canton-reliability horizon` therefore reads all three sources, and the alert rule goes upstream as one of the contributions.

**Horizon never buys traffic and never changes the target throughput.** The obvious next step after measuring that a node is about to run out of traffic or coin is to buy traffic, or to raise the target throughput. We do neither. Buying traffic spends the operator's Canton Coin, and the operator already chose the settings the validator app spends on. Horizon prints the node's runway against the documented trade-off.

Splice 0.10.0 added traffic purchases through a token standard transfer. Any party holding Canton Coin can now buy traffic for any synchronizer member. A third party can fund a node that is already stranded. Horizon prints how long the node has before that help is needed.

**Drift reads the running deployment instead of the files used to deploy the node.** Those files do not always describe the configuration that is in force. Helm combines chart defaults with operator values, Compose applies override files, and environment variables can change the result again. In the forum crash loops, the important fact was that no heap flags were active on the running participant. Documentation, or a check on the values file, would not have shown that.

**The Helm schema and the existing Canton and Splice validations do not cover this.** A Digital Asset reviewer raised that objection against the [Canton Upgrade Readiness Checker](https://github.com/canton-foundation/canton-dev-fund/pull/173) in May 2026: "Helm schemas and existing Canton/Splice validations already cover a good portion of structural checks". The chart schema runs at Helm install time. It does not run on a Compose deployment. It does not run on a node that is already running. Splice does not ship a configuration validator for operators. Upflam's [auto-updating node operator](https://github.com/canton-foundation/canton-dev-fund/pull/1073), filed on 23 November 2026 for nodes that miss the LSU, reads the same version floor. It updates the node. Drift reports the departure and does not change the node.

**The recovery runway is computed from each SV's `retentionPeriod`.** We looked for cheaper ways to get it, ones that don't need each SV's `retentionPeriod`:

- One is to probe the sequencers: ask for old timestamps and see where the sequencer stops serving events. But that means deliberately causing errors on other operators' infrastructure just to read a config value.
- Another is to assume 30 days for everyone. Splice ships that value in its SV Helm example and the [SV pruning page](https://docs.canton.network/global-synchronizer/production-operations/sv-pruning) recommends it. But every SV sets its own value, and no SV publishes the value it runs.
- A third is Scan's `/v0/backfilling/migration-info RecordTimeRange`, which is a different number: it reports how far back Scan has indexed. The sequencer's retained history is a separate value.

None of the three gives us the value the deadline is actually computed from. This is why we propose publishing it on `SequencerIdentityConfig` and on `DsoSequencer` in Scan's external `GET /v0/dso-sequencers`, which a validator already reads.

**Restoring a backup onto the live network could prune the real node's history.** We considered the most direct test: restore the backup onto the live network and see if it works. But the restored copy and the real node would be running as the same validator, both connected to the same sequencers. Then the copy could potentially acknowledge messages in the real node's name, causing the sequencer to treat those messages as delivered and thus prune them. After the test, the real node is missing history it needs. This is why `restore-test` restores into a throwaway instance and doesn't connect.

**Canton CRO proposed the recovery itself.** PRs 572 and 573 offered a CLI for the documented party and participant recovery procedure, with a live preflight and recovery drills. The Dev Fund 2.0 transition closed both on 22 October 2026 for lack of an RFP mapping. The committee did not judge their merit. Reentry does not run a recovery. It measures whether one would work. It never mutates the node.

## Why Equilibrium

Equilibrium builds, secures, and funds verifiable systems for finance and AI. We're a global team of 30 engineers, cryptographers and economists ([company team page](https://equilibrium.co/who-we-are)).

Relevant previous work includes:

- **Canton and Daml engineering.** We are building a proof-of-concept SVM execution layer on Canton for Zenith, mapping Solana's account and runtime model onto Canton. We also maintain [awesome-daml](https://github.com/equilibriumco/awesome-daml/), an openly licensed guide to Daml and the Canton developer ecosystem.

- **Node specification and protocol testing.** With Ziggurat, our P2P network-testing framework, we've reverse-engineered the network layers of Solana, Zcash [(write-up)](https://forum.zcashcommunity.com/t/ziggurat-3-0/43350/46), XRP [(blog)](https://xrpl.org/blog/2022/ziggurat) and Algorand into a published specification (e.g. [Solana's spec](https://github.com/solana-foundation/specs/blob/main/gossip/gossip-protocol-spec.md)) and automated test catalogue.

- **Production node engineering and operation.** We've built and maintained [Pathfinder](https://github.com/eqlabs/pathfinder), the open-source Rust full node for Starknet. We are long-standing contributors to [snarkOS](https://github.com/ProvableHQ/snarkOS), Aleo's P2P node software and consensus, and [snarkVM](https://github.com/ProvableHQ/snarkVM), its zkVM, alongside Aleo's core engineering team. We also operate our own Aleo validator, with publicly verifiable uptime ([explorer](https://aleoscan.io/address?a=aleo1cxk6pkrucemg7fmxhhrxymus9vnr00mtmgzvx95nkcwpdj5qhsrswgdgfr)). Other node infrastructure work includes [Lumina](https://github.com/celestiaorg/lumina), the Rust Celestia light node, [Strawberry](https://github.com/eigerco/strawberry), a full Go implementation of the Polkadot JAM protocol, [zkSync state reconstruction](https://github.com/equilibriumco/zksync-state-reconstruct) tooling, which rebuilds zkSync Era state from Ethereum L1 data and verifies it against on-chain commitments.

- **Regulated finance engineering.** We incubated and provided engineering for Membrane Finance, acquired by Paxos in 2025, the company behind [EUROe](https://euroe.com), the first EU-regulated euro stablecoin.
