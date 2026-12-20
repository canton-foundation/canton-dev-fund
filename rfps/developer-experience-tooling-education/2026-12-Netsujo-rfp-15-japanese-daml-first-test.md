# Japanese-language pilot: first local Daml test

## Proposal Information

| Field | Details |
|---|---|
| **Author** | Tomohiro Iida (@suirindo) |
| **Organization** | Netsujo K.K. (Kyoto, Japan) |
| **RFP** | RFP-15: Canton 3.x Training and Documentation |
| **Champion** | Needs Champion |
| **Total Funding Request** | 30,000 CC |
| **Project Duration** | 4 weeks from the agreed kickoff |
| **Status** | Proposal for review; no participant recruitment or study work has been authorized. |
| **PR** | #1368 |
| **Label** | `daml-tooling` |

## Abstract

This four-week pilot tests whether a short bilingual guide helps Japanese-speaking developers complete their first local `dpm test` using an existing public exercise. It compares four newcomers on the existing instructions with four different newcomers on the revised guide and reports completion, time and facilitator interventions, including results that show no improvement.

## Objective

Can a Japanese-speaking developer who is new to Daml run a first local `dpm test` without facilitator help? RFP 15 calls for practical improvements to existing onboarding material. Digital Asset already provides the [Testing Daml Contracts tutorial](https://docs.canton.network/appdev/modules/m3-testing), whose code loads with `dpm new intro-test --template daml-intro-test`; this proposal tests whether a short bilingual guide helps newcomers use that existing exercise. An earlier local smoke run of the archived 3.4 version of the tutorial ran with Daml 3.5.3 and Java 21 on Linux. Before the pilot we will repeat that run on SDK 3.7.7, the current SDK on the networks, with the maintained tutorial. The smoke run did not establish a learner barrier or measure improvement. The baseline pilot is designed to collect that evidence.

## Implementation Mechanics

Run two groups of four different Japanese-speaking developers with no prior Daml experience. Use the same published example, SDK 3.7.7 and a pinned Java version, fresh Linux environment, task prompt, 45-minute cap, and facilitator rules in both groups. The tutorial is a project with four packages, so the task prompt names the folder to run `dpm test` from (`multi-trade-tests`); the pilot then measures the test rather than the project layout. The clock starts when the participant receives the instructions in the prepared environment. A completion counts only if at least one expected test executes and passes; an exit code of zero alone is not enough.

Record completion with and without help, elapsed time, interventions and reasons for stopping. Keep timeouts and withdrawals visible. Do not treat missing completion times as zero. Publish only anonymized findings and scrubbed, reproducible examples. The study requires no wallets, participant credentials, Canton network connection, or real assets.

## Architectural Alignment

This extends one existing exercise. It is not a new Daml course, a translation of the Obsidian training project, or a hosted sandbox. There is no backwards-compatibility impact and no change to Daml, Canton, or Splice. Netsujo plans to recruit through its Kyoto developer community if the pilot is approved; participation has not been secured. We propose CC BY 4.0 for original guide text, with links to upstream materials rather than republishing them. Netsujo will own the version notes and respond to relevant corrections for 90 days after delivery. We will make the guide and English report available to the SIG and offer evidence-backed changes to the upstream maintainers. Upstream acceptance is not assumed.

## Backward Compatibility

No backward compatibility impact.

## Milestones and Deliverables

### Milestone 1: Baseline observation

**End of week 2 · 12,000 CC.** Four newcomers attempt the official exercise using the existing instructions. Deliver the baseline report, protocol and reproduction steps for verified blockers. Distinguish instruction problems from environment problems and report if no blockers are observed. Acceptance: a reviewer can account for the outcome of every attempt and reproduce the documented blockers on the pinned setup.

### Milestone 2: Bilingual guide and comparison

**End of week 4 · 18,000 CC.** Create a bilingual quick guide focused on the observed friction. A different group of four uses it for the same real task. Deliver the guide, an anonymized comparison and a short English maintainer report. Acceptance: document actual guide use by the second group and report completion, time and interventions alongside the baseline. Report no improvement or worse results as clearly as improvement. Eight participants are not enough to establish a population-wide effect.

## Acceptance Criteria

For milestone 1, the reviewer can account for every attempt and reproduce documented blockers on the pinned setup. For milestone 2, report actual use by the second group and compare completion, time and interventions against the baseline. Report neutral or worse results as clearly as improvement.

## Funding

The 30,000 CC request covers approximately 20 team-hours for preparation, facilitation, analysis, guide writing and reporting, plus participant and operating costs. Each allocation is payable only after the committee accepts that milestone. The pilot will not start until the proposal is approved, a Japanese corporate payment route is confirmed and Netsujo agrees to proceed. If the committee requests a material extension or change of scope, we would revise the remaining milestones and funding before taking on that work.


### Payment Breakdown by Milestone

- Milestone 1: 12,000 CC after committee acceptance
- Milestone 2: 18,000 CC after committee acceptance
