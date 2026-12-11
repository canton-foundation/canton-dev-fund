# Daml 3 Training Videos, Application Developer and Certification Bridge

## Development Fund Proposal

**Organization:** Obsidian Systems  
**Author / Primary Contact:** Frank Gruber, Obsidian Systems, frank.gruber@obsidian.systems  
**Status:** Submitted  
**Created:** 2026-11-30  
**Proposal Type:** RFP-aligned  
**RFP / Roadmap Area:** [15. Canton 3.x Training and Documentation](https://github.com/canton-foundation/canton-dev-fund/blob/main/2026-2028-strategic-roadmap.md)  
**Champion:** Needs Champion  
**Total Funding Request:** 2,360,000 CC  
**Project Duration:** 11 weeks  
**Label:** daml-tooling

---

## Abstract

Obsidian Systems proposes to film the Application Developer path (Path B) and the 13 remaining Certification Bridge videos (Path D) of the Daml 3 Training Modernization Program ([PR #32](https://github.com/canton-foundation/canton-dev-fund/pull/32)), about 4.85 hours of unit-level live coding video. That program produced the written modules, code repositories and exercises, funds video for Path A and two Path D videos, and deferred the remaining videos as a follow-on that needs no rework. This is the first of two increments. The second covers Paths C and E, and the two share no videos or budget.

---

## Specification

### 1. Objective

Path B takes developers from writing templates to shipping production applications, through advanced patterns, Smart Contract Upgrades, the JSON Ledger API v2, the Participant Query Store, automation and testing. Path D brings Daml 2 certified developers to Daml 3. Path B has no video today. Text cannot show the ledger rejecting a transaction whose authorization looked valid, or an upgrade failing validation, and how an engineer diagnoses each.

### 2. Implementation Mechanics

An Obsidian engineer builds each module's exercise on camera against the module's existing code repository, at about seven or eight videos per module. A producer edits each session and adds chapters, transcripts and thumbnails. Companion repositories carry a tagged commit at each chapter marker. Videos are packaged for the LMS in the same SCORM, xAPI or AICC form as the written modules, through the program's Milestone 4 video pipeline.

### 3. Architectural Alignment

Area 15 of the [2026-2028 Strategic Roadmap](https://github.com/canton-foundation/canton-dev-fund/blob/main/2026-2028-strategic-roadmap.md) lists recorded training and recommends "small, incremental proposals to enhance existing training materials." Its prior example is the program this proposal extends. No CIP applies.

### 4. Backward Compatibility

No backward compatibility impact. The proposal deploys no Daml contracts, so Smart Contract Upgrade compatibility does not apply.

---

## Milestones and Deliverables

### Milestone 1: Application Developer Video Track

- **Estimated Delivery:** Week 9
- **Focus:** Path B, modules A1 to A6
- **Deliverables / Value Metrics:** About 3.75 hours of unit-level video with companion repositories, chapters and transcripts, published to the LMS

### Milestone 2: Certification Bridge Completion

- **Estimated Delivery:** Week 11
- **Focus:** The 13 remaining Path D unit videos, across the last two modules
- **Deliverables / Value Metrics:** About 1.1 hours of unit-level video with the same companion material, completing Path D's video

---

## Acceptance Criteria

The Tech & Ops Committee will evaluate completion based on:

- Deliverables completed as specified for each milestone
- Demonstrated functionality or operational readiness
- Documentation and knowledge transfer provided
- Alignment with stated value metrics

In priority order. Items 1 to 3 are disqualifying. Item 4 governs the adoption payment.

1. Every video shows a working build of its module's exercise on the stable Daml 3.x SDK current at recording.
2. Companion repository commits match the video at each chapter marker.
3. Transcripts are accurate and complete.
4. Adoption, as below.

An organization qualifies when one named developer completes every video in the milestone within 12 weeks of the Foundation confirming the path is live. For Milestone 2 that means all 13 videos. Organization comes from LMS enrollment, or from the learner's email domain. Forty percent of each milestone pays per qualifying organization, up to 10, as each qualifies, on the per-app structure of Go SDKs and Python DAZL Contributions for Canton ([PR #38](https://github.com/canton-foundation/canton-dev-fund/pull/38)). Figures come from LMS completion records, reported by Obsidian as LMS steward under LMS Maintenance - Renewable Annual Stewardship ([PR #459](https://github.com/canton-foundation/canton-dev-fund/pull/459)).

| Milestone | On acceptance, 60 percent | Adoption, 40 percent | Per organization |
|---|---|---|---|
| M1 Path B | 1,134,000 CC | 756,000 CC | 75,600 CC |
| M2 Path D | 282,000 CC | 188,000 CC | 18,800 CC |

---

## Funding

**Total Funding Request:** 2,360,000 CC

### Payment Breakdown by Milestone

- Milestone 1, Application Developer Video Track: 1,890,000 CC. 1,134,000 CC upon committee acceptance and up to 756,000 CC against adoption.
- Milestone 2, Certification Bridge Completion: 470,000 CC. 282,000 CC upon committee acceptance and up to 188,000 CC against adoption.

The program's Milestone 4 funds about 4.25 hours of finished video at 1,830,000 CC, about 431,000 CC per finished hour. This proposal asks about 487,000 CC per finished hour, and 40 percent of it pays as organizations complete each milestone's videos.

### Volatility Stipulation

Should the project timeline extend beyond 6 months due to Committee-requested scope changes, any remaining milestones must be renegotiated to account for significant USD/CC price volatility.

---

## Co-Marketing

Upon release, the implementing entity will collaborate with the Foundation on:

- Announcement coordination
- Case study or technical blog
- Developer or ecosystem promotion

Obsidian will coordinate each path's announcement with the Foundation and publish a technical blog post on the production approach and where learners drop off.

---

## Motivation

Path A learners get a module and a video of an engineer building it. Path B learners get text only. Path D's last two modules have text only. These paths carry developers to production and across the Daml 2 to Daml 3 boundary. The videos are available to every Canton developer on the Foundation's LMS. Obsidian expects developers at 10 or more organizations to complete each milestone's videos within 12 weeks of the Foundation confirming the path is live.

---

## Rationale

Live coding shows the failures a developer meets and how an experienced engineer diagnoses them, which written modules cannot. That is why the program funds Path A video.

| Alternative | Why not chosen |
|---|---|
| Text only | Path B and D learners get no worked builds |
| One proposal for all deferred videos | Area 15 recommends small, incremental proposals |
| Edited recordings of live workshops | No tagged commits at chapter markers, and harder to update one video at a time |

Obsidian wrote these modules, runs the program's video pipeline and is taking over LMS stewardship.

---

## Constraints, Limitations and Out of Scope

- The Foundation confirms when each path is live and leads promotion.
- Digital Asset subject matter experts review at the program's existing level and, as in the program, receive 10 percent of each payment, with 90 percent to Obsidian. Review delays move delivery dates by the same amount.
- Videos target the stable Daml 3.x SDK at recording. Re-recording for later releases is not included.
- A runtime more than 20 percent above 4.85 hours triggers re-scoping with the Committee.
- Each video is a discrete LMS asset tied to one module. Obsidian will flag dated videos in its quarterly certification report, and the Foundation commissions re-recording per video. Videos and repositories transfer with the LMS if stewardship changes.
- The recording setup from the program's Milestone 4 is assumed in place. If start slips materially past that milestone, setup cost recurs.
- Not included are motion graphics, more than one revision round per video, new written content, Paths C and E, translation and instructor-led delivery.
