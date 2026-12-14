# Japanese-language pilot: first local Daml test

**Applicant:** Netsujo K.K. (Kyoto, Japan)  
**Primary contact:** Tomohiro Iida (@suirindo)  
**RFP:** 15, Canton 3.x Training and Documentation  
**SIG:** Daml Language & Developer Tooling  
**Suggested label:** `daml-tooling`  
**Champion:** Needs Champion  
**Request:** 30,000 Canton Coin (CC), split across two milestones  
**Duration:** Four weeks from the agreed kickoff  
**Status:** Proposal for review; no participant recruitment or study work has been authorized.

## Objective and evidence

Can a Japanese-speaking developer who is new to Daml run a first local `dpm test` without facilitator help? RFP 15 calls for practical improvements to existing onboarding material. Digital Asset already provides a [Daml testing tutorial](https://archived.docs.digitalasset.com/build/3.4/tutorials/smart-contracts/tests.html); this proposal tests whether a short bilingual guide helps newcomers use that existing exercise. A local smoke run showed that the task can be run with Daml 3.5.3 and Java 21 on Linux. It did not establish a learner barrier or measure improvement. The baseline pilot is designed to collect that evidence.

## Method and scope

Run two groups of four different Japanese-speaking developers with no prior Daml experience. Use the same published example, pinned SDK and Java versions, fresh Linux environment, task prompt, 45-minute cap, and facilitator rules in both groups. The clock starts when the participant receives the instructions in the prepared environment. A completion counts only if at least one expected test executes and passes; an exit code of zero alone is not enough.

Record completion with and without help, elapsed time, interventions and reasons for stopping. Keep timeouts and withdrawals visible. Do not treat missing completion times as zero. Publish only anonymized findings and scrubbed, reproducible examples. The study requires no wallets, participant credentials, Canton network connection, or real assets.

## Milestones and acceptance

1. **End of week 2 · 12,000 CC.** Four newcomers attempt the official exercise using the existing instructions. Deliver the baseline report, protocol and reproduction steps for verified blockers. Distinguish instruction problems from environment problems and report if no blockers are observed. Acceptance: a reviewer can account for the outcome of every attempt and reproduce the documented blockers on the pinned setup.
2. **End of week 4 · 18,000 CC.** Create a bilingual quick guide focused on the observed friction. A different group of four uses it for the same real task. Deliver the guide, an anonymized comparison and a short English maintainer report. Acceptance: document actual guide use by the second group and report completion, time and interventions alongside the baseline. Report no improvement or worse results as clearly as improvement. Eight participants are not enough to establish a population-wide effect.

## Reuse and maintenance

This extends one existing exercise. It is not a new Daml course, a translation of the Obsidian training project, or a hosted sandbox. There is no backwards-compatibility impact and no change to Daml, Canton, or Splice. Netsujo plans to recruit through its Kyoto developer community if the pilot is approved; participation has not been secured. We propose CC BY 4.0 for original guide text, with links to upstream materials rather than republishing them. Netsujo will own the version notes and respond to relevant corrections for 90 days after delivery. We will make the guide and English report available to the SIG and offer evidence-backed changes to the upstream maintainers. Upstream acceptance is not assumed.

## Funding and kickoff

The 30,000 CC request covers approximately 20 team-hours for preparation, facilitation, analysis, guide writing and reporting, plus participant and operating costs. Each allocation is payable only after the committee accepts that milestone. The pilot will not start until the proposal is approved, a Japanese corporate payment route is confirmed and Netsujo agrees to proceed. If the committee requests a material extension or change of scope, we would revise the remaining milestones and funding before taking on that work.
