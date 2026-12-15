# Daml Compiler GHC Migration Proposal

**Organization:** Serokell, jointly with Digital Asset
**Author / Primary Contact:** Heitor Toledo Lassarote de Paula <heitor.toledo@serokell.io>
**Status:** Submitted
**Created:** 2026-10-28
**Proposal Type:** RFP-aligned
**RFP / Roadmap Area:** [RFP 16: Daml / Developer Usability
Gaps](https://github.com/canton-foundation/canton-dev-fund/blob/main/2026-2028-strategic-roadmap.md#developer-experience-tooling--education)
**[Champion](https://github.com/canton-foundation/canton-dev-fund/blob/main/sig-directory.md):** Curtis Hrischuk, Digital Asset <curtis.hrischuk@digitalasset.com>
**Total Funding Request:** 15,000,000 CC (11,000,000 CC to Serokell and 4,000,000 CC to Digital Asset)
**Project Duration:** 29 weeks (implementation of Milestones 1–6), followed by 6 months (the adoption window of Milestones 7a and 7b).
**Label:** daml-tooling

---

## Abstract

The Daml compiler, `damlc`, is built on
[`digital-asset/ghc`](https://github.com/digital-asset/ghc), Digital Asset's
fork of GHC 8.8.1, released in August 2019. The IDE's language server,
`daml-ghcide`, is a fork of a 2020 version.

This proposal moves the Daml language infrastructure to the OSS GHC 9.14, and
the language server to the current Haskell Language Server (HLS). The migration
moves `damlc` onto a GHC release with long-term support. Daml developers will
have more accurate pattern-match warnings, type applications in constructor
patterns, and minor bug fixes from six years of GHC releases. Daml Studio moves
onto HLS, which upstream maintains, and enables new functionality. The host
compiler upgrade enables building `damlc` on Apple Silicon and AWS Graviton
(AArch64). The delivery plan consists of 6 milestones, each leaving `damlc`
shippable as an SDK release, followed by two adoption milestones.

This proposal answers RFP 16, which asks for proposals "to close usability gaps
in Daml".

The Canton Coin funding is 15,000,000 CC, split as 11,000,000 for Serokell and
4,000,000 for Digital Asset, for 29 weeks of delivery followed by 6 months of
adoption milestones.

---

## Glossary

- **Forked compiler:** Digital Asset's GHC fork with Daml-specific features
  ([digital-asset/ghc](https://github.com/digital-asset/ghc)).
- **Host compiler:** the GHC version that is used to build `damlc`
  ([digital-asset/daml](https://github.com/digital-asset/daml)) and compile the
  _forked compiler_'s source.

---

## Motivation

This proposal moves the compiler used by every Daml application off its 2019
base to be current. This reduces the maintenance effort because GHC stopped
patching 8.8.1 years ago, so every fix is backported to the fork by hand. This
proposal moves `damlc` onto GHC 9.14, the first GHC LTS release, with at least
two years of support.

Moving the Daml language stack onto current GHC and Haskell tooling delivers:

- New features: Daml language and dApp developers get six years of GHC
  improvements, and Daml Studio can adopt HLS features as upstream adds them.
- Lower maintenance cost: GHC fixes no longer have to be backported into the
  fork by hand, and upstream maintains `hls-graph` and HLS.
- A longer life for Daml: the compiler moves to GHC's first long-term support
  release, and the fork's commit history is rewritten with one patch per
  feature, making each later move cheaper.
- Reliable builds on Apple Silicon: `damlc` compiles correctly on Apple Silicon
  and AWS Graviton, using GHC 9.2's native code generator for AArch64.
- Standard library: groundwork for further improvements to the Daml standard
  library.

The alternative is to keep backporting GHC fixes into the 2019 fork one at a
time, which keeps the maintenance cost and leaves Daml further behind with each
GHC release.

Each of the above will be further elaborated on in the Specification.

Daml developers miss six years of GHC improvements, and Digital Asset's language
team backports GHC fixes to the fork by hand. RFP 16 asks for proposals "to
close usability gaps in Daml". Digital Asset's Daml maintenance grant
([#49](https://github.com/canton-foundation/canton-dev-fund/pull/49)) puts
"major language and SDK upgrades" out of its scope, for separate proposals. An
earlier proposal
([#531](https://github.com/canton-foundation/canton-dev-fund/pull/531)) to
modernize the language server on top of GHC 8.8.1 was not supported. A modern
Haskell Language Server needs a recent GHC version first.

### Adoption

Developers can adopt the new compiler by upgrading to a new SDK release. In that
release, the new compiler becomes the default, and developers can revert to the
previous version. The existing compiler technology will coexist so developers
can move when it suits them. New Daml-LF features will only come with the new
compiler. Migration can be done a package at a time. Most Daml developers won't
need to change anything. In rare cases, some code will need small fixes at each
fork port release (Milestones 2, 3, and 6). Appendix A lists the expected
changes the GHC upgrade brings to Daml code.

---

## Specification

### 1. Objective

This proposal brings three parts of the Daml language stack up to date:

- The compiler's GHC base, from a fork of GHC 8.8.1 (2019), to GHC 9.14 LTS (2025).
- The build engine, from Shake to `hls-graph`, the engine of current Haskell
  Language Server (HLS).
- The IDE's language server, from a 2020 fork of `ghcide` to current HLS.

The upgrade will be done in a modular fashion with one patch per Daml feature to
make later GHC upgrades easier. With the stack up to date, Daml can adopt new
compiler and IDE features from upstream, instead of backporting each fix to the
fork by hand.

### 2. Implementation Mechanics

The Daml compiler, `damlc`, has two parts. A fork of GHC parses and type-checks
Daml code, and the rest of `damlc` converts the result to Daml-LF. `damlc` is
built with a standard GHC, the host compiler. Its language server,
`daml-ghcide`, runs on the Shake build engine.

Since 2019, the fork has gained around 20 Daml features, spread over many
commits. Many of these commits are small fixups that don't build on their own,
which makes the fork hard to rebase onto a newer GHC. `damlc` and `daml-ghcide`
define their build rules on Shake.

Upstream `ghcide` moved from Shake to a new engine, `hls-graph`, in 2021, and
current HLS is built on it. Moving `damlc` and `daml-ghcide` to `hls-graph` puts
their rules on the same engine as HLS, which leaves the engine's maintenance to
upstream.

This proposal brings `damlc` to the recent GHC 9.14 in three steps, in
Milestones 2, 3, and 6. An SDK release is available at each of these milestones.
The host compiler moves to GHC 9.2 first, which has a native code generator for
AArch64.

The main decisions behind the plan are to minimize the risk by doing multiple
small, well defined steps:

- Order of the work: the host compiler and the build engine move first, as they
  give smaller releases early, which ship even if the fork port runs into
  trouble.
- Keeping the fork as patches: most Daml features add new syntax, which needs a
  parser patch, and Milestone 1 decides for each feature between a smaller patch
  and the GHC plugin API.
- Clean history before porting: one self-contained commit per feature is cheaper
  to port now, and cheaper to rebase onto later GHC releases.
- One GHC version at a time: each major GHC release has breaking changes, and
  stepping through them one at a time keeps each step small and lets us drop
  patches that upstream has made unnecessary.
- Release targets: GHC 9.2, to catch problems early and learn from the first
  port, then 9.6, followed by 9.14.
- Build engine approach: a prototype showed that moving `damlc` and
  `daml-ghcide` to `hls-graph` together is mostly mechanical.
- Moving to HLS: current HLS supports GHC 9.6 to 9.14, and moving after the 9.6
  release means `daml-ghcide` is adapted only twice, and HLS once.

Preliminary experiments, assisted by an AI analysis, showed that the host
compiler bump and the build engine migration in Milestone 1 need mostly
mechanical changes. Milestone 1 redoes that work from scratch, with engineers
writing and reviewing every change.

### 3. Architectural Alignment

The Daml language team and Serokell agreed on this architecture together:

| Component       | Today                                      | After Milestone 6                                         |
|-----------------|--------------------------------------------|-----------------------------------------------------------|
| GHC fork        | GHC 8.8.1 (2019), with fixup commits       | GHC 9.14 (long-term support), one patch per Daml feature  |
| Host compiler   | GHC 9.0.2                                  | GHC 9.10.3                                                |
| Build engine    | Shake                                      | `hls-graph`, maintained upstream                          |
| Language server | `daml-ghcide`, a 2020 fork of `ghcide`     | Haskell Language Server, patched to use `ghc-lib`         |

This proposal changes the Daml compiler and its language server, and through
them every newly built Daml package. Canton's protocol, participant nodes, and
the global synchronizer stay the same.

As with any SDK upgrade, a package rebuilt with the new `damlc` can get a new
package ID. Daml's stable packages, which must keep their package IDs, don't
change.

### 4. Backward Compatibility

- Most Daml developers won't see a difference, but some code will need changes.
  Appendix A lists every breaking change, the code it affects, and the fix. The
  changes come with the fork ports in Milestones 2, 3, and 6, and many affect
  only extensions that are off by default.
- Daml tools keep working as they do now. `damlc build --incremental` will print
  a deprecation warning and do a normal build, since Milestone 1 removes
  incremental builds.
- Daml's error messages stay the same. GHC's messages can change between
  versions, apart from a short list of basic ones, agreed between our teams,
  whose wording stays the same.

### 5. Scope

In scope: the GHC fork, the host compiler, `damlc`'s build engine, and Daml
Studio's language server, as described in the milestones.

Out of scope: Canton's protocol, participant nodes, the global synchronizer, and
new Daml language features. New HLS features stay disabled, and HLS's Haskell
formatter and linter plugins are not ported.

No approved or open Development Fund proposal covers `damlc`'s GHC base or its
language server. Digital Asset's Daml maintenance grant
([#49](https://github.com/canton-foundation/canton-dev-fund/pull/49)) covers
ongoing maintenance.

---

## Milestones and Deliverables

We deliver the work as small PRs to Digital Asset's repositories, and both
Serokell and Digital Asset engineers review every PR. A milestone is ready for
acceptance when its PRs are merged and its deliverables are met. The committed
dates below are merge dates. For the fork ports (Milestones 2, 3, and 6),
Digital Asset ships a stable SDK release within a month of the merge, as it
releases monthly, and the milestone's funds are released with it. Work on the
next milestone continues meanwhile.

The delivery work is split into 6 milestones to keep each step small and
releasable.
Each milestone leaves `damlc` ready to ship. If a fork port runs into trouble,
the milestones before it have already shipped, and Daml developers already have
the first improvements. Smaller steps also let Digital Asset review and test
each change as it's merged, and let later milestones build on what earlier ones
showed, such as how to port each Daml feature. Periodically, there will be an
SDK release with the new technology that will be made available to the
ecosystem.

In the deliverables below, "the standard checks" means the `damlc` test suite,
the language server tests, and the platform-independence check. This is the
current test suite for the `damlc` compiler. Each fork port (Milestones 2, 3,
and 6) delivers the fork on the new GHC, `damlc` and its language server
building on it with the standard checks passing, unchanged stable package IDs,
published migration notes, a handover document with a handover workshop for
Digital Asset's language team, and a `damlc` release.

### Milestone 1: _Preparatory Work_

- **Committed Date:** 7 weeks from start.
- **Focus:** Move the host compiler from GHC 9.0.2 to 9.2.8. Move `damlc` and
  `daml-ghcide` from Shake to `hls-graph` together. Fix the tests that fail.
  Build the SDK on every platform it ships for. Reorganize the fork on GHC 8.8.1
  into one self-contained patch per Daml feature, each as small as possible and
  with at least one test.
- **Deliverables / Value Metrics:** The SDK builds with GHC 9.2.8 as its host
  compiler. `damlc build` and `damlc ide` run on `hls-graph`, Daml Studio works,
  with the incremental-build tests retired. DALF output is deterministic and the
  same on every platform. Stable package IDs don't change. The SDK builds on
  Windows, macOS, and Linux. The language server is as responsive and usable as
  before the milestone. The fork's commit history is cleaned up. The standard
  checks pass.

### Milestone 2: _GHC Fork Port and Release on 9.2_

- **Committed Date:** 7 weeks after Milestone 1. 14 weeks from start.
- **Focus:** Rebase the cleaned-up fork from 8.8 through 9.2.8, running the
  fork's Daml tests at each step. Preserve deep subsumption, patching the fork
  where needed. Newer GHC syntax either converts to Daml-LF or is rejected with
  an error. Breaks that remain are documented in the migration notes.
- **Deliverables / Value Metrics:** The fork port deliverables, on GHC 9.2.

### Milestone 3: _GHC Fork Port and Release on 9.6_

- **Committed Date:** 5 weeks after Milestone 2. 19 weeks from start.
- **Focus:** Rebase the fork to 9.6.7, generate the `ghc-lib` flavor, and adapt
  `damlc` and `daml-ghcide` to the GHC 9.6 API. Repeat Milestone 2's syntax
  check and migration notes.
- **Deliverables / Value Metrics:** The fork port deliverables, on GHC 9.6.

### Milestone 4: _Language Server Migration to HLS_

- **Committed Date:** 4 weeks after Milestone 3. 23 weeks from start.
- **Focus:** Move Daml Studio's language server from `daml-ghcide` to current
  HLS, keeping today's features. Digital Asset updates `damlc multi-ide` so that
  a project can mix this release with older SDKs.
- **Deliverables / Value Metrics:** Daml Studio runs on HLS with the same
  features as today, and new HLS features stay disabled. The standard checks
  pass, including the multi-package tests. Daml Studio works in a project that
  mixes packages on older SDKs and on this release.

### Milestone 5: _Host Compiler Bump to GHC 9.10_

- **Committed Date:** 4 weeks after Milestone 3, in parallel with Milestone
  4. 23 weeks from start.
- **Focus:** Move the compiler that builds `damlc` from GHC 9.2.8 to 9.10.3, the
  GHC of the current Stackage LTS, without porting the fork.
- **Deliverables / Value Metrics:** The SDK builds with GHC 9.10.3 as its host
  compiler, and the standard checks pass.

### Milestone 6: _GHC Fork Port and Release on 9.14_

- **Committed Date:** 6 weeks after Milestones 4 and 5. 29 weeks from start.
- **Focus:** Rebase the fork from GHC 9.6 to 9.14, and adapt `damlc` and the
  language server to it. Decide how Daml's record syntax relates to GHC's, and
  keep type applications in constructor patterns working. Repeat Milestone 2's
  syntax check and migration notes.
- **Deliverables / Value Metrics:** The fork port deliverables, on GHC 9.14,
  and a final handover document that covers the whole migration and how to
  port the fork to later GHC versions.

### Milestone 7a: Adoption, first 5 organizations

- **Committed Date:** 6 months after the stable SDK release of Milestone 6.
- **Focus:** Daml developers adopt the new compiler and Daml Studio, counted
  from the first stable SDK release that contains this work (Milestone 2).
  During the adoption window, Digital Asset leads maintenance and fixes, and
  Serokell stays available for consultations (see Maintenance).
- **Deliverables / Value Metrics:** 5 organizations build Daml code with a
  stable SDK release that contains this work, and at least 2 of them run a
  featured app on Canton mainnet. The milestone is paid at 600,000 CC per
  organization counted as adopting (440,000 CC to Serokell and 160,000 to
  Digital Asset), up to 5. Claimed when all 5 are counted, or when the window
  closes.

### Milestone 7b: Adoption, 10 organizations

- **Committed Date:** 6 months after the stable SDK release of Milestone 6.
- **Focus:** Wider adoption, including production applications on Canton
  mainnet.
- **Deliverables / Value Metrics:** 5 more organizations, 10 in total, and at
  least 3 of the 5 run a featured app on Canton mainnet. The milestone is paid
  at 600,000 CC per organization counted as adopting (440,000 CC to Serokell
  and 160,000 to Digital Asset), up to 5. Claimed when all 5 are counted, or
  when the window closes.

**Evidence for each organization (applies to both 7a and 7b)**: a public
repository of an actual organization whose `daml.yaml` names a qualifying SDK
version, a signed attestation from the organization that they're using a
qualifying SDK version, a response from the organization to the Canton
Foundation developer survey stating they use a qualifying SDK version, or Daml
forum discussion with the organization showing they are using a qualifying SDK
version. For a featured app, also its featured-app status on Canton mainnet.
Existing users who upgrade count; Serokell and Digital Asset don't.

---

## Acceptance Criteria

The Tech & Ops Committee will evaluate completion based on:

- Deliverables completed as specified for each milestone
- Demonstrated functionality or operational readiness
- Documentation and knowledge transfer provided: for each fork port (Milestones
  2, 3, and 6), a handover document that Digital Asset's language team can go
  through, and handover workshops to clear up anything the document doesn't
  cover (see Maintenance)
- Alignment with stated value metrics
- Digital Asset engineers sign off on each fork port
- Always releasable: every milestone leaves `damlc` ready to ship as an SDK
  release, at most with a small change such as a commit hash in the Bazel build
- Digital Asset ships a full stable SDK release with the new `damlc` after each
  fork port (Milestones 2, 3, and 6)
- Ad hoc/snapshot daml releases: Digital Asset will make an ad hoc release from
  each milestone, and from any PR it considers large or risky, and test it
  manually
- The `damlc` test suite, the language server tests, the platform-independence
  check, and `daml-test-files` pass after each milestone, apart from the
  user-visible breaks documented in the migration notes.
- Long-term maintainability: the fork is left as a set of self-contained
  patches, with a test for each Daml feature, so that later GHC versions can be
  ported the same way (see Maintenance)

| Criterion                               | Evidence                                                              | Produced by   |
|-----------------------------------------|-----------------------------------------------------------------------|---------------|
| Deliverables and checks pass            | A milestone report linking the merged PRs and their CI runs           | Serokell      |
| Always releasable                       | An SDK build from the milestone's last merged commit                  | Serokell      |
| Migration notes                         | The published notes for each fork port                                | Serokell      |
| Long-term maintainability               | The fork's commit list, one commit per Daml feature, each with a test | Serokell      |
| Stable SDK release after each fork port | The SDK release and its release notes                                 | Digital Asset |
| Ad hoc/snapshot daml releases           | The adhoc/snapshot daml release and the result of the manual test     | Digital Asset |
| Sign-off                                | Written sign-off from Digital Asset engineers                         | Digital Asset |
| Documentation and knowledge transfer    | The handover document for each fork port, and the dates of its workshops | Serokell   |

---

## Funding

**Total Funding Request:** 15,000,000 CC: 11,000,000 CC to Serokell and
4,000,000 CC to Digital Asset, paid to each company separately. 40% of the total
is on the adoption milestones (7a and 7b).

### Payment Breakdown by Milestone

| Milestone                            | Serokell (CC)  | Digital Asset (CC) | Total (CC)     |
|---                                   |---             |---                 |---             |
| 1. Preparatory Work                  | 2,010,000      | 750,000            | 2,760,000      |
| 2. GHC Fork Port and Release on 9.2  | 1,340,000      | 490,000            | 1,830,000      |
| 3. GHC Fork Port and Release on 9.6  | 950,000        | 340,000            | 1,290,000      |
| 4. Language Server Migration to HLS  | 770,000        | 280,000            | 1,050,000      |
| 5. Host Compiler Bump to GHC 9.10    | 380,000        | 130,000            | 510,000        |
| 6. GHC Fork Port and Release on 9.14 | 1,150,000      | 410,000            | 1,560,000      |
| 7a. Adoption, first 5 organizations  | 2,200,000      | 800,000            | 3,000,000      |
| 7b. Adoption, 5 more organizations   | 2,200,000      | 800,000            | 3,000,000      |
| **Total**                            | **11,000,000** | **4,000,000**      | **15,000,000** |

Milestones 2, 3 and 6 are paid upon the stable SDK release that contains them;
Milestones 1, 4 and 5 upon acceptance. Milestones 7a and 7b are paid at 600,000
CC per organization counted (440,000 CC to Serokell and 160,000 CC to Digital
Asset), once their minimum number of featured apps is reached.

### Volatility Stipulation

The grant is denominated in Canton Coin. If the project runs longer than 9
months, an amendment may be submitted to request a volatility adjustment for the
milestones not yet paid.

---

## Co-Marketing

Upon each release, we will collaborate with the Foundation on:

- Announcement coordination: announce each release together with Digital Asset.
- Case study or technical blog: a writeup of the migration for others who
  maintain a long-lived GHC fork.
- Developer or ecosystem promotion: each fork port's migration notes, so that
  developers can check their code before upgrading.
- Upstream acknowledgment: contribute non-Daml-specific fixes found during the
  ports back upstream, and credit the Foundation publicly.

## Licensing

The work is released under the licenses of the repositories it changes: Apache
2.0 for [digital-asset/daml](https://github.com/digital-asset/daml) and the
Haskell Language Server, and the BSD-style GHC license for
[digital-asset/ghc](https://github.com/digital-asset/ghc). Fixes that aren't
specific to Daml are contributed upstream (see Co-Marketing).

---

## Risks and Mitigations

Serokell and Digital Asset have identified the project's risks together, and
have a mitigation for each.

The project changes the Daml compiler and its language server. Canton's
protocol, nodes, and the global synchronizer stay as they are, and the project
adds no network-facing service. DALF output is deterministic, and Daml's stable
packages keep their package IDs. After the migration, GHC and HLS fixes come
from upstream releases.

The project depends on Digital Asset's reviews, CI, and SDK releases, and each
milestone's duration includes time for them. The main risks and their
mitigations are:

- Daml Studio features could break on HLS (Milestone 4). Daml's plugin code
  moves to HLS, and the language server tests cover these features.
- A port may lose deep subsumption (Milestones 2, 3, and 6). The fork carries a
  patch where needed. Code that still breaks is listed in the migration notes,
  with its fix.
- `damlc` keeps changing during the migration. Small PRs merge often, and every
  milestone leaves `damlc` releasable.
- The fork could fall behind GHC again. Milestone 1 leaves one patch per
  feature, which makes later ports cheaper.

## Maintenance

After Milestone 6, Digital Asset maintains the compiler and its language server.
The work leaves them easier to maintain: the fork is one patch per Daml feature,
each with a test, upstream maintains the build engine and most of the language
server, and engineers from both teams have reviewed every change. The handover
documents and workshops of Milestones 2, 3, and 6 prepare Digital Asset's
language team for this.

During the adoption window of Milestones 7a and 7b, Digital Asset has the
primary role in maintenance and fixes. Serokell has a secondary role: it stays available to
Digital Asset's engineers for consultations on the ported fork, `damlc`, and the
language server, and advises on fixes when asked.

## Why Serokell

Serokell is a Haskell-first engineering company, founded in 2015, with around 80
engineers, and one of the few companies outside academia that pays engineers to
work on GHC itself. Its co-founder, Arseniy Seroka, sits on the [Haskell
Foundation Board of Directors](https://haskell.foundation/who-we-are/). Its GHC
team is led by Vladislav Zavialov ([int-index](https://github.com/int-index)), a
member of the [GHC Steering
Committee](https://github.com/ghc-proposals/ghc-proposals/blob/master/README.rst)
from 2021 to 2024. The team has made [over 300 commits to GHC and authored over
15 accepted GHC
proposals](https://serokell.io/blog/how-serokell-contributes-to-the-future-of-haskell).
It leads the [Dependent Haskell](https://ghc.serokell.io/dh) work in GHC
([latest report, June
2026](https://serokell.io/blog/serokell-s-work-on-ghc-dependent-types-part-5)).
This work is in the parser, renamer and type checker, the same parts of GHC the
Daml fork changes, and spans every GHC version this project moves through. Since
2025, NLnet Foundation has funded Serokell's GHC work, including [stable GADT
constructor syntax](https://nlnet.nl/project/Haskell-GADT-GHC.402/). Serokell
has also built language tooling for other ecosystems: a [language server,
debugger and VS Code extension for LIGO](https://serokell.io/project-ligo)
(Tezos), the [Morley, Lorentz and
Indigo](https://serokell.io/project-lorentz-indigo) Michelson toolchain in
Haskell, contributions to the Motoko VS Code extension (DFINITY), [the first
Cardano node](https://serokell.io/project-cardanosl) and wallet backend launched
on mainnet, and [nixfmt](https://github.com/NixOS/nixfmt), the official Nix
formatter. On Daml, Serokell's [Daml
team](https://serokell.io/blog/daml-for-haskellers-interview-with-heitor-toledo-lassarote-de-paula)
includes certified Daml engineers.

---

## Appendix A: Breaking Changes

The fork ports in Milestones 2, 3, and 6 bring these breaking changes, plus the
end of incremental builds in Milestone 1. The breaking changes will come in one
batch for each fork port release (i.e. 3 batches). Milestone 2 will have the
breaking changes from GHC versions up to 9.2, then Milestone 3 for 9.4 and 9.6,
and Milestone 6 the rest. Each change only needs to be fixed for once. Each
release's migration notes describe the changes and their fixes. The ports also
preserve deep subsumption and support type abstractions in every Daml module,
patching the fork where needed, so code that relies on either keeps compiling.
If a port can't preserve deep subsumption, the simplified-subsumption row below
covers the code that breaks.

| GHC | Change | Affected code | Fix |
|---|---|---|---|
| 8.10 | New `RecordWildCards` warnings | `{..}` that binds nothing new, with `-Wall` and `-Werror` | Remove the `{..}` |
| 8.10 | Constrained argument types are checked more strictly | A function whose argument type has a constraint, defined without naming the argument, such as `foo : (Show a => a -> a) -> ()` with `foo = error "x"` | Name the argument, as in `foo _ = error "x"` |
| 9.0 | `!`, `~`, `@`, `$` act as operators depending on spacing | Unusual spacing around them | Change the spacing |
| 9.0 | `f ~ x = e` defines the operator `(~)`, with no error at the definition | A lazy pattern with a space after `~` | Remove the space, as in `f ~x = e` |
| 9.0 | Simplified subsumption: one case breaks on 9.2 and 9.6, and more if a port can't preserve deep subsumption | Code whose types only match after eta-expansion | Eta-expand, as in `\y -> f y x` |
| 9.0 | More accurate pattern-match warnings | Dead branches, with `-Werror` | Remove the dead branch |
| 9.4 | No generalization over functional-dependency variables | Classes with functional dependencies | Add a type signature |
| 9.4 | A lambda that starts with `\cases` is a multi-way lambda | A lambda whose first argument is named `cases` | Rename the argument |
| 9.8 | Partial type signatures no longer solve constraints | `PartialTypeSignatures` (off by default) | Full signature, or `_ =>` |
| 9.10 | `forall` is a keyword | Anything named `forall` | Rename it |
| 9.10 | Loopy superclasses rejected | `UndecidableInstances` (off by default) | Add the superclass to the context |
| 9.12 | New order of type applications for infix type variables | `TypeOperators` (off by default) | An explicit `forall` |
| 9.12 | Warning on view patterns with a type signature | `f (g -> p : t)` | Add parentheses |
| 9.12 | A failing `do` pattern raises an error instead of calling `fail`, with no warning | Pattern synonyms with a wrong `COMPLETE` pragma, used in `do` | Fix the `COMPLETE` pragma |
| 9.14 | `type` on data constructors in imports rejected | `ExplicitNamespaces` (off by default) | Drop `type` |
| 9.14 | `-Wall` includes `-Wincomplete-record-selectors` | Types with a field that some constructors lack, with `-Wall` and `-Werror` | Add `-Wno-incomplete-record-selectors` |
| — | `--incremental` does a normal build | Users of `damlc build --incremental` | None needed |
