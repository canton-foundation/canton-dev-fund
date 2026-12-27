# Canton MemoLab
## Development Fund Proposal

**[Review the 12 transfers](https://canton-memolab.vercel.app/#results)** · [Download evidence](https://canton-memolab.vercel.app/localnet-evidence.json) · [Try MemoLab](https://canton-memolab.vercel.app/) · [Integration guide](https://canton-memolab.vercel.app/#integration) · [Roadmap](https://canton-memolab.vercel.app/#roadmap)

| Field | Details |
|---|---|
| Author | Panagiotis Pollis · [GitHub](https://github.com/panagot) · [Telegram](https://t.me/panagot1) · [X](https://x.com/panagot) |
| Organization | Individual |
| RFP | [14 — Wallet and dApp Integration tooling](https://github.com/canton-foundation/canton-dev-fund/blob/main/2026-2028-strategic-roadmap.md#requests-for-proposals) |
| Champion | Needs Champion |
| Total Funding Request | 33,258 CC (approximately US$3,000 at the reference rate below) |
| Project Duration | 30 calendar days from approval to release, followed by 12 months of included hosting and support |
| Status | Proposed |
| PR | Pending |
| Created | 2026-12-27 |
| Approved | Pending |
| Label | `wallet-apps` |
| SIG | Wallet Apps |

## Abstract

All 12 test transfers settled. Every incoming offer contained the exact memo. Yet the recipient’s transaction history returned a null description in every case. A wallet team looking only at history would have missed the evidence available before acceptance.

MemoLab helps Canton developers check which transfer stage exposes the memo, identify the first changed character and reproduce a regression. I request 33,258 CC to release the tool under Apache-2.0, integrate it into a separate test pipeline and validate it on public DevNet using test accounts I operate. The release includes a year of hosting, maintenance and community feature review.

**One-minute review** — Open [Validation results](https://canton-memolab.vercel.app/#results), find the 1,000-character row and compare the incoming offer with the history column. Select the fixture to open it in the inspector. The inspector’s default 256-character simulation illustrates a separate failure scenario. It does not describe the observed Splice Wallet behaviour.

## Specification

### 1. Objective

Give Canton wallet teams a repeatable way to detect silent changes to transfer memos before shipping a release. The [CIP-0127 wallet guidance](https://forum.canton.network/t/action-required-wallet-memo-field-expansion-for-cip-0127-support/9412) asks providers to accommodate 1,000 characters because lock instructions can carry structured key-value data. Losing a suffix can change the instruction even when the transfer itself succeeds.

**Existing work, delivered before funding.** The public preview provides 12 fixtures, an inspector, release comparison, a CLI, a provider directory snapshot, a synthetic CI example and a reproduction guide. The application source is private pending open-source release. The fund would pay for the additional work below.

**LocalNet evidence, 27 December 2026.** I used two isolated validators running Splice Wallet v0.11.0. I sent each synthetic fixture through the wallet’s Description input, compared the recipient’s pending Token Standard transfer reason and checked for a new acceptance record crediting one local AMT. Exact matches included 999 and 1,000 ASCII characters, 1,000 Unicode code points and an exploratory 1,001-character input. A null history description leaves post-settlement preservation unknown. This self-test covers one implementation. [Sanitized observations](https://canton-memolab.vercel.app/localnet-evidence.json) contain measurements only.

### 2. Implementation Mechanics

1. **Prepare the test.** Pin the fixture version, wallet build and environment. Use synthetic values at 999 and 1,000 characters, formatting cases and Unicode. Treat 1,001 characters as exploratory. Keep character counts and encoded byte lengths distinct.
2. **Observe both ends.** A tester initiates a development-network transfer in the wallet under test. An authorized recipient inspects the corresponding event. Compare the observed memo with the original fixture locally. Record explicit refusal, unavailable evidence and accepted transfers with changed text separately.
3. **Reproduce the result.** Run the same JavaScript comparator from the browser and Node CLI. Publish a CI example with known passing and failing inputs. A maintainer can substitute recipient observations from an existing test harness and rerun after a fix.
4. **Share safely.** Publish fixture IDs, versions, outcomes, lengths and mismatch positions after reviewing labels. Exclude private receipts, party identifiers and credentials. Imported data cannot establish provenance on its own.

### 3. Architectural Alignment

MemoLab works at the wallet and application boundary. It consumes recipient-visible metadata from an authorized export. It requires no changes to Splice, Daml contracts, validators or wallet signing flows. Operators retain control of submission and ledger access. A successful comparison establishes text preservation for the observed path only. Lock semantics, transaction validity and general wallet certification are outside scope.

### 4. Backward Compatibility

No backward compatibility impact. Existing wallet flows remain unchanged. Versioned fixtures let teams repeat prior comparisons when new cases are added.

## Milestones and Deliverables

| Milestone | Committed date | Payment upon acceptance |
|---|---|---:|
| 1 · Reproducible integration | Day 14 after approval | 11,086 CC |
| 2 · Validated public release | Day 30 after approval | 22,172 CC |
| **Total** | | **33,258 CC** |

### Milestone 1 — Reproducible integration · Day 14

Publish a tagged Apache-2.0 release candidate with the source, versioned CLI, fixture schema, contribution guide and issue tracker. Use a separate example repository to demonstrate how a wallet test harness can supply recipient observations. Publish CI runs showing a deliberate truncation at index 256 followed by a passing correction. Publish a GitHub pull request template for proposing fixtures, reporting gaps and contributing features.

### Milestone 2 — Public release and DevNet validation · Day 30

Deliver v1.0 of the website and downloadable kit. Add a report format that separates the incoming offer, settlement and transaction history. Display observed results in a versioned matrix with the wallet build, network, fixture IDs, observation method, limitations and retest steps. Preserve prior reports and mark unavailable stages explicitly. Publish a worked DevNet example, release notes and deployment instructions.

**Test plan.** I will operate both test accounts and run the checks on public DevNet. I will arrange wallet access and test tokens early, aiming to finish the initial run by day 21. If network access or faucet availability delays the pilot, I will request a revised date from the committee before claiming acceptance. The LocalNet baseline cannot substitute for the DevNet run.

## Acceptance Criteria

| Milestone | What reviewers can verify |
|---|---|
| Day 14 | A separate public example repository consumes the pinned MemoLab release in CI. A maintainer can reproduce a failure at index 256 on a 1,000-character fixture and restore a passing check. Provide both run links and instructions for supplying wallet observations. |
| Day 30 | In a public wallet integration example, run MemoLab against fresh sender and recipient observations from at least one settled DevNet transfer. Document both 999- and 1,000-character attempts. Publish a sanitized report and rerun instructions. Reviewers can distinguish a refusal, a changed memo and an unavailable field, and trace the result to the tested wallet release. |

**Adoption and follow-up.** The first integration is maintained by the applicant. I will publish the workflow for reuse by Canton wallet and dApp developers. After funding, other teams may contribute additional wallet runs voluntarily. I will track public integrations, submitted test cases and repeat runs separately from my own tests. Neither milestone requires third-party participation.

### Included for twelve months from v1.0

I will operate the website, maintain dependencies, triage issues, fix reproducible defects and keep the guide current. Four quarterly updates will summarize compatibility findings, directory changes, resolved issues and outstanding limitations. These obligations continue after the second payment. After the included year, the tagged Apache-2.0 releases and self-hosting instructions will remain available for community operation and maintenance.

**Community feature requests.** Once the repository opens at milestone 1, anyone can propose a feature through a GitHub pull request. A short Markdown proposal describing the use case, expected behaviour and a synthetic example is sufficient. Code and tests are welcome. The [roadmap](https://canton-memolab.vercel.app/#roadmap) will link to the public contribution guide. I will review proposals for usefulness, feasibility and privacy, explain decisions on GitHub and include practical improvements such as new fixtures or import examples during support. Larger integrations require separate scoping.

## Funding

**Total request — 33,258 CC.** The planning rate is [US$0.090205 per CC, CoinGecko close for 26 December 2026](https://www.coingecko.com/en/coins/canton/historical_data). USD amounts are approximate. The request is denominated in CC.

### Payment Breakdown by Milestone

- **11,086 CC** (about $1,000) upon committee acceptance of milestone 1 for integration engineering, packaging and documentation.
- **22,172 CC** (about $2,000) upon final release and committee acceptance of milestone 2 for field testing, evidence publication, deployment and the included year of support.

### Volatility Stipulation

The two delivery milestones are fixed in CC. Should committee-requested scope changes extend delivery beyond nine months, remaining milestones must be renegotiated to account for significant USD/CC volatility. The included support commitment extends beyond six months. I will provide a month-nine re-evaluation under the Foundation's long-duration terms. No unpaid milestone is scheduled at that point.

## Co-Marketing

I will offer the Foundation a release walkthrough and a technical article showing how to reproduce a memo regression. I will share the public results with the Wallet Apps SIG and invite providers to submit corrections and additional test paths.

## Motivation

The [Foundation Wallet Directory](https://github.com/canton-foundation/wallets/tree/f0aaf7735cef92b320f886efa3e063f62455056d) snapshot reviewed on 27 December 2026 lists 11 providers declaring memo-tag support. Ten entries link evidence and none names a third-party verifier for this field. These counts describe the directory entries. They say nothing about whether an individual wallet passes.

All 11 providers can reuse the fixtures. The release guide will show how to reuse the comparator in an existing wallet test pipeline. Quarterly notes will identify any external use supported by public evidence.

**Prior work.** I built [FiroNames](https://fironames.com/), [FiroTip](https://firotip.com/) and [FiroStatus](https://firostatus.com/). The [Spark Names proposal](https://funding.firo.org/proposals/spark-names-identity-directory-panagot) documents prior ecosystem work.

## Rationale

The directory helps developers discover provider capabilities. The [wallet integration guide](https://github.com/canton-network/wallet/blob/main/docs/wallet-integration-guide/src/memo-tags/index.mdx) explains how to use memo tags. MemoLab supplies a repeatable check for the specific value received after transfer. A team can keep its existing wallet automation and add one comparison step.

I will offer reusable fixtures to existing wallet tooling maintainers and follow the [directory contribution rules](https://github.com/canton-foundation/wallets/blob/main/CONTRIBUTING.md) when evidence qualifies. Provider declarations, self-tests and independent observations will remain visibly distinct.

**Related proposals.** [canton-testkit #888](https://github.com/canton-foundation/canton-dev-fund/pull/888) covers end-to-end testing. Its runners could use MemoLab fixtures to check exact memo preservation. [Deposit Gateway #904](https://github.com/canton-foundation/canton-dev-fund/pull/904) addresses attribution and settlement for pooled deposits. MemoLab neither routes deposits nor operates settlement infrastructure. Both proposals were open when reviewed.
