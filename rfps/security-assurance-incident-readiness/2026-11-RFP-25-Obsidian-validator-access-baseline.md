# Validator Access Baseline

## Development Fund Proposal

**Organization:** Obsidian Systems  
**Author / Primary Contact:** Frank Gruber, Obsidian Systems, frank.gruber@obsidian.systems  
**Status:** Submitted  
**Created:** 2026-11-30  
**Proposal Type:** RFP-aligned  
**RFP / Roadmap Area:** RFP 25, Identity and Access Control (rfp-25:identity-access-control). Secondary: RFP 28, Security Governance and Member Assurance (rfp-28:security-governance). Category: Security, Assurance & Incident Readiness  
**Champion:** Needs Champion  
**Total Funding Request:** 2,950,000 CC  
**Project Duration:** About 20 months (85 weeks), including 12 months of maintenance  
**Label:** node-deployment-operations

---

## Abstract

Some companies running Canton Network validators share one login between people and programs. A former node-as-a-service operator reports the habit, and Splice's guide describes copying the operator's token from the browser to share the operator's wallet (see Evidence of need). We build an open-source access rulebook and a read-only checker, like ESLint for validator logins. The checker reads Canton's users and rights and the company's login service (Keycloak or Auth0). Its report lists each broken rule and how to fix it. It makes no changes. We also publish tested setup recipes that follow the rulebook. Each rule maps to requirements in standards auditors use, such as SOC 2 and ISO 27001, so the report can serve as audit evidence. The grant succeeds when at least 3 validator operators outside Obsidian run the checker on TestNet or MainNet. It needs no changes to Canton, Splice or Daml.

---

## Specification

### 1. Objective

Companies on the Canton Network run validators, and people and programs need a login to use one. Two systems decide what each login may do.

- the company's login service (such as Keycloak or Auth0) that checks who someone is
- Canton's list of users and rights that sets what each user may do, including which accounts (parties) it can act for

Any account can hold assets, so Canton's rights also decide who can use each account's wallet.

Operators have neither a common standard nor a tool that shows them the current state of their validator's access controls.

At the end of this grant, a validator operator can run an open-source checker against its own validator. The checker reads the login service and Canton's users and rights, which show who can act for the operator. It compares what it finds with a published access rulebook, and lists each problem with the rule it breaks and how to fix it. Examples: a program with full admin rights that only needs to read, one login shared by several programs, or a user who has left the company but still has rights on the validator.

### 2. Implementation Mechanics

The checker is a command-line program. It reads users and rights through the Ledger API's user management service with its own admin login. It reads each account's hosting permission through the state service. It reads users and settings from the login service through its Keycloak connector, and from Milestone 2 its Auth0 connector. It applies each rule to what it reads and writes the report. It sends no request that changes anything.

### 3. Architectural Alignment

The checker uses Canton's user management and Ledger API authorization as they ship today. It needs no change to Canton, Splice or Daml. Canton 3.7's fine-grained scope permissions can enter a later rulebook version. Later versions can add login services such as Okta. How dApps get scoped access to a user's data through a wallet belongs to Digital Asset's Wallet Gateway grant (#109, milestone 5). RFP 26 covers key custody, signing policies and multi-party approval. A change to Canton's user rights or the token's scope claim before Milestone 2 triggers a re-scope of the remaining milestones. One run of the checker covers up to 1,000 users on one validator. The count includes Canton users and login-service users. A larger validator triggers a re-scope. The SIGs set their agenda dates. Adopters set the pace of Milestone 3. The report is evidence for an audit, not a certification.

### 4. Backward Compatibility

No backward compatibility impact. The checker writes nothing. The grant ships no Daml code. Smart Contract Upgrade (SCU) compatibility does not apply.

---

## Milestones and Deliverables

### Milestone 1: A draft rulebook, and a checker that reports problems on a running validator

- **Estimated Delivery:** Week 16 after approval
- **Focus:** This milestone builds the draft rulebook and the checker on a local Canton test network, with Keycloak as the login service. The checker reads Canton's users and rights, which show who holds participant admin rights and who can act for the operator's party. The checker also reads the users and settings in Keycloak. On current Canton releases, listing users and reading their rights needs participant admin rights (`user_management_service.proto`); identity provider admin rights do not apply to the default identity provider (`UserBasedClaimResolver.scala`). So the checker gets its own dedicated admin login.
- **Deliverables:** A public GitHub repository, open source under Apache-2.0, holding:

1. The first draft of the rulebook, as markdown files. Each rule has an ID, what it checks, why it matters and how to fix a failure. The draft covers at least:
   - one login per person and per program;
   - only the rights each kind of login needs on a standard Splice validator;
   - named admins only, and who can control the operator's wallet;
   - two-factor sign-in for admin logins;
   - token lifetimes (Canton's documentation recommends 5 to 15 minutes);
   - Canton users whose person has left the login service.

   Logins whose accounts are all external parties get a looser rule. External parties sign with keys the validator does not hold. External parties are hosted with confirmation or observation permission only (`party_management_service.proto`), and Canton reports each account's permission (`state_service.proto`), so the checker works this out. Operators can also mark such logins by hand.

2. The checker: a command-line program. It reads a validator's Canton users and rights, and reads users and settings from Keycloak through a Keycloak connector (the part of the checker that talks to Keycloak). It writes a readable report and a machine-readable file, and exits with an error on serious problems. The report shows, for each login, which of its accounts the validator can sign for and which it can't, and which rule it applied, so operators can see the context for their result.

3. A test setup: the local test network with planted problems (a program with more rights than it needs, a shared login, a person who has left but still has rights, a long token lifetime), and a clean variant with none. The checker runs against both in the repository's continuous integration on every change.

4. Setup and rule for the checker's own login: a dedicated admin login, credentials kept in a secret store, short-lived tokens.

5. An issue opened with Canton's maintainers proposing read-only admin access for audit tools such as the checker, listing the endpoints the checker turned out to need.

**Acceptance Criteria (ecosystem value):**

- On the test setup, the checker reports every planted problem with its rule ID.
- On the clean test setup, the checker reports no problems.
- A test run records every request the checker sends to Canton and the login service, and none of them change anything.
- At least 1 validator operator outside Obsidian runs the checker on its own TestNet validator and says in the tracking issue what it got right and wrong. If no operator has done so by week 16, Obsidian's published invitation to the Node Deployment & Operations SIG and any replies meet this criterion.

### Milestone 2: Rulebook version 1, reviewed by the network's operations and security groups, with audit mapping and both recipes

- **Estimated Delivery:** Week 33 after approval
- **Focus:** The draft rulebook from Milestone 1 becomes version 1. We take it to the Node Deployment & Operations and Security SIGs, together with what the outside operator reported in Milestone 1, and change it based on their comments. Each rule is mapped to the access requirements in the security standards auditors use, so the checker's report can go straight into an audit file. The checker also gains an Auth0 connector and a summary output that adopters can send to the Foundation in Milestone 3. Tested setup recipes for Keycloak and Auth0 show how to build a validator that passes.
- **Deliverables:** Additions to the Milestone 1 repository:

1. Rulebook version 1, as a tagged release, with a list of what changed since the draft and why.
2. A record of the review: the SIG sessions, the written comments, and how each comment was handled (accepted, changed or declined with a reason).
3. A requirements mapping: each rule names the requirements it supports, from ISO 27001:2022 (Annex A 5.15 to 5.18, 8.2 and 8.5), SOC 2 (CC6.1 to CC6.3), DORA (Commission Delegated Regulation (EU) 2024/1774, Articles 20 and 21 (text)), NIST SP 800-53 (AC-2 and AC-6) and CIS Controls v8.1 (5 and 6). ISO 27001 is not freely available, so it is cited by requirement number only. The checker's machine-readable report carries the same requirement IDs.
4. An Auth0 connector, so the checker can also read users and settings from an Auth0 login service, and a variant of the test setup that uses Auth0.
5. A summary output, containing nothing sensitive, that adopters can send to the Foundation.
6. Tested setup recipes for Keycloak and Auth0, checked on the local test network and written against rulebook version 1.
7. An operator guide: how to install and run the checker, read its report, fix each kind of problem and run it in a deployment pipeline.

**Acceptance Criteria (ecosystem value):**

- Rulebook version 1 has been presented to the Node Deployment & Operations SIG and the Security SIG, and every written comment from the review has a recorded answer. If either SIG has not given the rulebook a session by week 33, Obsidian's published invitation to that SIG and any written comments meet this criterion.
- On the test setup with Auth0 as the login service, the checker reports every planted problem.
- Validators built with the Auth0 recipe and with the Keycloak recipe each pass the checker with no problems reported.
- Every rule in the rulebook is linked to at least one numbered requirement from the standards listed above, such as SOC 2 CC6.1 or NIST AC-6.

### Milestone 3: At least 3 validator operators outside Obsidian check their validators with the checker

- **Estimated Delivery:** Week 59 after approval (a 6-month adoption window after Milestone 2)
- **Focus:** Validator operators outside Obsidian run the checker on their own TestNet or MainNet validators and report the result to the Foundation. We help them install it, answer their issues and fix the bugs they find during the adoption window. Keeping the checker working with new Canton and Splice releases is part of Milestone 4. Operators who fix what the checker finds can send a second summary, showing the problem counts after their fixes.
- **Deliverables:**

1. Releases of the checker and rulebook that fix what adopters report.
2. A public list of adopters who agree to be named, and the number of private summaries as confirmed by the Foundation.
3. Proposed changes to the validator user guide on docs.canton.network, offered as pull requests to `canton-network/cf-docs`, where the Canton docs team reviews them. Today the guide has the operator copy their own token from the browser to call the validator's admin API when giving another user access to the operator's wallet. The changes replace that step with a dedicated admin login. Merging them is the docs team's decision and is not an acceptance criterion.

**Adoption definition:**

- Counts: an organization outside Obsidian runs the checker on its own TestNet or MainNet validator and sends the checker's summary to the Foundation privately, or posts it in the milestone's tracking issue.
- Does not count: runs on local test networks or DevNet, Obsidian's own validators, Obsidian clients paid by Obsidian, downloads, GitHub stars, or letters of intent.
- Window: 6 months after Milestone 2 is accepted.
- Who confirms: the adopter, by sending or posting their generated summary. The Foundation confirms how many private summaries it received.

**Acceptance Criteria (ecosystem value):**

- Each adopter, as defined above, within the window, up to 4.
- Every issue an adopter opens in the repository during the window has an answer, and every confirmed bug is fixed in a release.

### Milestone 4: Obsidian maintains the checker and rulebook for 12 months, then offers them to the Foundation

- **Estimated Delivery:** Week 85 after approval (12 months of maintenance from Milestone 2)
- **Focus:** From the release of rulebook version 1 in Milestone 2, Obsidian maintains the checker, rulebook and recipes for 12 months, alongside the adoption work in Milestone 3. Maintenance covers new Canton and Splice releases, security fixes, issue triage and review of outside contributions. At the end, Obsidian offers to transfer the repository to a Foundation-controlled GitHub organization, as CIP-0082 (item S7) ratified moving the Splice, Daml and Canton code repositories to a Foundation-controlled repo. If the Foundation declines, the repository stays public under Apache-2.0.
- **Deliverables:**

1. A checker release, or a note that no change was needed, for each Canton and Splice version that reaches MainNet during the period.
2. Security fixes, and a published way to report security issues privately.
3. A public maintenance log: issues triaged, fixes, compatibility updates and open work.
4. A handover package: a maintainer guide (build, test, release), the local test setup and its continuous integration, and the list of open issues and planned work.
5. The transfer offer to the Foundation, and the transfer itself if the Foundation accepts.

**Acceptance Criteria (ecosystem value):**

- Each Canton or Splice version reaching MainNet in the quarter has a checker release that passes the local tests against it, or a published no-change note. The quarter's maintenance log is published.

### Milestone summary

| # | Outcome | Week | Effort | Payment (CC) | Share |
| :---- | :---- | :---- | :---- | :---- | :---- |
| 1 | A draft rulebook, and a checker that reports problems on a running validator | 16 | About 5 person-months | 965,000 | 32.7% |
| 2 | Rulebook version 1, reviewed by the network's operations and security groups, with audit mapping and both recipes | 33 | About 5 person-months | 915,000 | 31.0% |
| 3 | At least 3 validator operators outside Obsidian check their validators with the checker | 59 | About 2 person-months | Up to 400,000 | 13.6% |
| 4 | Obsidian maintains the checker and rulebook for 12 months, then offers them to the Foundation | 85 | About 3.25 person-months | 670,000 | 22.7% |
| **Total** |  |  | **About 15.25 person-months** | **2,950,000** | **100%** |

---

## Funding

**Total Funding Request:** 2,950,000 CC

### Payment Breakdown by Milestone

- Milestone 1 (Draft rulebook and checker): 965,000 CC upon committee acceptance
- Milestone 2 (Rulebook version 1): 915,000 CC upon committee acceptance
- Milestone 3 (Adoption): 100,000 CC per adopter, up to 400,000 CC, upon committee acceptance of each adopter
- Milestone 4 (Maintenance and handover): 167,500 CC a quarter upon committee acceptance of that quarter's maintenance log. The fourth payment also requires the handover package and transfer offer.

### Volatility Stipulation

The grant is denominated in fixed Canton Coin and will require a re-evaluation at the 9-month mark.

---

## Motivation

### Evidence of need

**Operators share logins.** The author of #788, who previously ran a node-as-a-service business, wrote on 2026-09-15: "Some just get the habit of copying client id /secret to share."

**The official guide shows the habit.** To give another user the operator's wallet, Splice's validator user guide gives, as one way, "inspecting the network activity logs of the wallet when logged in as the operator, and copying from there the Bearer token used for API requests". The same page says those users share one wallet "with currently no support for finer grained permissions per user" (guide).

**The copied token is a full admin token.** Every new validator comes with a default `participant_admin` user (Canton docs). Splice's validator admin API, which adds wallet users, accepts only logins with participant admin rights (`AdminAuthExtractor.scala`). A participant admin can create users and grant any right on the validator, including participant admin itself (`user_management_service.proto`). So the token the guide tells operators to copy from the browser can do anything on the validator.

**Operators asked for better access control.** On #788, a commenter writing "from a validator/operator perspective" wrote on 2026-09-17: "Better access control and audit logs around the Ledger API would make day-to-day operations much easier to manage, especially as more services start connecting to the same validator setup." Fairmint and EA Finance & EQ Market both wrote that "Scoped access and auditability are relevant areas for us" (2026-09-16, 2026-09-17).

**Reviewers ask for an audit path.** A Digital Asset reviewer asked #788 on 2026-09-18: "How does this proposed implementation plan to satisfy such security assessments and compliance audits (e.g., SOC 2, ISO 27001)?"

**Regulators require it.** Most EU financial firms in DORA's scope must limit shared accounts to the extent possible and grant least-privilege access. They must review access rights at least once a year (Commission Delegated Regulation (EU) 2024/1774, Article 21).

**Ecosystem share.** Every validator ships with a default `participant_admin` login. The checker applies to every TestNet and MainNet validator. Operators audited against SOC 2 or ISO 27001, or in DORA's scope, can use the report as audit evidence.

---

## Rationale

The checker leaves each validator's sign-in path as it is. An operator runs it without a change window.

**A proxy in front of the Ledger API.** LedgerShield (#788) takes this path. It issues its own scoped tokens and holds a login to the validator. The checker can check that login. The two work together.

**Enforcement inside Canton.** This needs a Canton change and a CIP. Rulebook version 1 can inform that work.

**A written guide alone.** A guide cannot show an operator which of its own logins break a rule.

**Canton Drift (#748)** reports whether authentication is enabled and whether default credentials remain. Drift compares a node's configuration with the reference Splice ships. Who holds which rights is set per company in Canton's user records and the login service. The checker reads those.

---

## Co-Marketing

Obsidian and the Foundation announce rulebook version 1 together at Milestone 2. Obsidian publishes a technical blog post on validator access.
