# Canton Multi-Oracle Aggregator

*A provider-neutral oracle resilience layer for Canton Network*

**Organization:** DIA  
**Author / Primary Contact:** Josh Bellerive, DIA Oracles, Josh.Bellerive@diadata.org  
**Status:** Submission ready  
**Created:** 2026-09-27  
**Proposal Type:** RFP-aligned proposal  
**RFP / Roadmap Area:** RFP-13: Payments and DeFi  
**Champion:** Srikanth, BitDynamics, [@srikanth-bitdynamics](https://github.com/srikanth-bitdynamics)  
**Total Funding Request:** Up to 7,850,000 CC<br>
**Project Duration:** Up to 21 months from grant approval, with production adoption targeted within 18 months and a final forfeiture deadline at 21 months
**Label:** `financial-workflows-composability`, `rfp-13:payments-defi`

# Abstract

Financial applications on Canton increasingly depend on external market and reference-price inputs. Today, each application must select and integrate an oracle path directly. That makes a single oracle provider or delivery process a persistent operational dependency and forces each application to rebuild the same freshness, divergence, quorum, and provider-health controls.

DIA proposes to build and deploy a Canton-native Multi-Oracle Aggregator, with the grant-funded software released as open source. The aggregator will sit between Canton applications and multiple data or oracle providers, validate submitted observations, enforce configurable freshness and deviation rules, and expose a single accepted value and machine-readable health state. Applications will be able to use either consensus mode, in which a configurable quorum of providers must agree, or guardian mode, in which a preferred value is checked against independent guardian providers.

The result will be reusable public infrastructure for lending, collateral, stablecoins, structured products, settlement, and other price-dependent workflows. The aggregator will reduce single-provider risk, make oracle replacement possible without redesigning consuming applications, support compatible numerical feeds where multiple provider inputs are available, and give Canton developers a standard integration surface rather than a bespoke oracle implementation for every application.

# Objective

The objective is to make multi-provider oracle resilience a standard Canton primitive. The project will deliver an open-source Daml implementation, off-chain ingestion and relaying components, monitoring, reference integrations, deployment tooling, and documentation that any Canton application can use.

The aggregator will:

* prevent a single oracle provider, transporter, or upstream data source from becoming an unrecoverable dependency;  
* provide deterministic acceptance and rejection rules for external values;  
* support provider addition, disabling, and replacement without changing the consumer-facing integration surface;  
* support compatible market and reference-price feeds where multiple provider inputs are available;  
* expose two transparent states: healthy and quorum lost;  
* use standard Canton application-layer authorization and disclosure patterns without claiming additional privacy guarantees for aggregator configuration or outputs;  
* provide reusable interfaces and examples for lending, collateral, tokenized assets, and settlement workflows; and  
* operate as a provider-neutral public good that can ingest compatible inputs from authorized oracle and data providers.

The aggregator will consume the approved Canton/Kaiko Oracle Data Standard interfaces wherever applicable and will not define a competing data publication standard. Provider-specific adapters will map authorized inputs into the aggregator's evaluation layer only where necessary. Admission of a provider to a specific deployment remains governed by that deployment's authorization policy, but use of the software and implementation of supported interfaces will not require permission from DIA.

# Problem

An application that integrates one oracle directly inherits several coupled risks:

1. **Provider failure:** an outage, stale feed, signer failure, or operational incident can prevent new values from being accepted.  
2. **Provider lock-in:** changing the oracle path may require contract changes, governance coordination, application migration, or new integration work.  
3. **Silent divergence:** a value may remain fresh and correctly transported while materially diverging from independent market or fundamental references.  
4. **Duplicated controls:** every Canton application must separately implement freshness checks, deviation bounds, failure behavior, monitoring, and administrative safeguards.  
5. **Inconsistent integration patterns:** even where multiple providers are available, applications lack a shared mechanism for evaluating them and exposing one deterministic result.

These risks are most acute in immutable or difficult-to-upgrade markets, but they also affect institutional workflows that require deterministic, auditable, and governable valuation inputs.

# Proposed Solution

The Canton Multi-Oracle Aggregator will provide a stable contract interface between consuming applications and authorized value providers. It will evaluate candidate observations and publish an accepted value only when the configured policy is satisfied.

The aggregator will consume approved Canton/Kaiko Oracle Data Standard interfaces wherever applicable. Provider-specific adapters will preserve the value source and the authorized proposer or delivery path so deployments can govern where a value originates and who may submit it without changing the consumer-facing interface.

## Relationship to Existing Canton Oracle Infrastructure

The Multi-Oracle Aggregator is designed to compose with, rather than duplicate or compete with, existing Canton oracle and data initiatives:

* **Canton/Kaiko Oracle Data Standard ([#113](https://github.com/canton-foundation/canton-dev-fund/pull/113)):** Defines the provider-agnostic data ontology and publication interfaces, standardizing the structure of on-ledger oracle data. The aggregator will consume these approved interfaces wherever applicable and will not introduce a competing publication standard.
* **RedStone CAPS ([#497](https://github.com/canton-foundation/canton-dev-fund/pull/497)):** Provides privacy, lineage, entitlement, disclosure, and licensing controls for oracle payloads. The aggregator will not recreate the CAPS disclosure graph or licensing layer. Where an authorized CAPS payload is made available to the aggregator, it may be evaluated alongside other compatible authorized inputs under the configured quorum, freshness, deviation, and provider-health policies.
* **DIA and other oracle-provider proposals:** Supply, sign, publish, or transport oracle data. The aggregator does not replace these provider integrations. It provides the downstream policy and evaluation layer that determines whether multiple authorized observations are sufficiently fresh and consistent to produce an accepted value.

These components may therefore be composed as follows:

1. Oracle providers publish data using approved Canton/Kaiko Oracle Data Standard interfaces wherever applicable.
2. RedStone CAPS may provide privacy, lineage, entitlement, disclosure, and licensing controls.
3. The Multi-Oracle Aggregator applies quorum, freshness, deviation, and provider-health policies to the authorized observations it receives.
4. Canton applications consume the resulting accepted value through a consistent interface.

A payload delivered through CAPS that implements the approved Canton/Kaiko Oracle Data Standard can therefore be consumed by the aggregator without redefining either upstream interface.

The Multi-Oracle Aggregator will be delivered as an open-source common good for Canton and is designed so that additional oracle providers do not need to distribute their data to DIA or publish into a shared DIA-operated contract. Instead, each adopting application connects the provider paths it is already authorized to use.

Canton does not expose application contract data as a globally readable public state. Oracle observations are delivered only to entitled parties, such as contract signatories and observers, and can be shared with other parties only through explicit disclosure.

The aggregator is built for this model. DIA delivers the open-source contracts, provider interfaces and deployment tooling under this grant, and each adopting application hosts and operates its own instance. The aggregator applies the same verification, quorum, freshness and deviation rules to all connected provider paths. DIA's feeds are one of those available paths. DIA does not consume or redistribute other providers' data and does not need access to an adopter's credentials. Each adopter is responsible for the permissions required for every path it connects.

The first live secondary path DIA plans to support is Chainlink Data Streams. Palladium's open-source canton-oracle-kit verifies signed Chainlink reports on-ledger against Chainlink's own verifier. Any adopting application with Chainlink Data Streams access can feed those verified reports into its aggregator instance, with each report's signatures checked before the aggregator accepts it.

Mock providers may be used through Milestone 4 for implementation and testing. At Milestone 5, an adopter qualifies only if its production integration runs at least two live, authorized provider paths from distinct oracle providers.

Where no equivalent feed from a second oracle provider is available for a Canton-native asset, a named production application using DIA as its sole live provider path may still qualify under the documented coverage-gap exception in the Milestone 5 Production Adoption Requirements.

There are two available configurations: consensus mode and guardian mode. Both are explained in more detail below.

## 1. Consensus mode

Consensus mode has no privileged leader. Valid observations self-reference one another, and a configurable quorum must fall within the maximum deviation threshold. In effect, it operates as a leaderless consensus mechanism.

Configuration will include:

* authorized providers and proposers;  
* required quorum, such as three of five valid providers;  
* maximum age and per-provider freshness limits;  
* maximum deviation between eligible observations;  
* aggregation method, initially median, with bounded mean and latest-valid options where appropriate;  
* minimum and maximum value bounds.

![Consensus-mode Multi-Oracle Aggregator architecture](2026-09-DIA-multi-oracle-aggregator-architecture.jpg)

*Figure 1. Consensus mode combines authorized provider observations under a configured quorum and publishes one accepted value together with either a healthy or quorum-lost state.*

## 2. Guardian mode

Guardian mode retains a preferred primary value while checking it against one or more independent guardian values. The primary value is accepted only if it is fresh and within the configured threshold of the required number of guardians.

This mode is useful when an application requires a particular valuation methodology, such as an official fund NAV or redemption value, but wants an independent control against stale, erroneous, or compromised updates.

Configuration will include:

* authorized primary and guardian proposers;  
* required guardian quorum, such as two of three guardians within the configured threshold of the primary value;  
* maximum age of primary and guardian values; and  
* maximum deviation between primary and guardian values.

## 3. Validation and state machine

The aggregator will apply the mode-specific authorization, freshness, value-bound, quorum, and deviation rules described above before an observation becomes eligible. It will then expose one of two states:

* **Healthy:** the applicable quorum, freshness, and deviation requirements are satisfied and a new value is accepted.  
* **Quorum lost:** the applicable consensus or guardian threshold is not satisfied and no new value is accepted.

The aggregator reports its state and does not prescribe the consuming protocol's response. Each application can decide whether to pause, require additional authorization, use a permitted fallback, or take another protocol-specific action when quorum is lost.

## 4. Governance and configuration

The reference implementation will include governed flows to add, disable, and replace providers; update thresholds; pause new acceptance; and rotate authorized proposers. Changes will be recorded as Canton transactions. The implementation will include a configurable time delay and cancellation window for governance changes, and production deployments may place these powers behind a multi-party authorization policy appropriate to the application.

## 5. Monitoring and developer experience

The project will include:

* an event-indexed status service or lightweight dashboard;  
* two on-chain status event types, Healthy and QuorumLost;  
* Daml contracts, schemas, SDK helpers, deployment scripts, and test fixtures;  
* reference configurations for liquid assets, stablecoins, and other supported reference-price feeds;  
* an application integration guide and operator runbook; and  
* examples showing how Canton applications consume the accepted value and respond to the two health states.

## 6. Canton-native market data

Currently, Temple represents over 90% of DEX liquidity across Canton, therefore we believe the most effective approach is to build a native Temple DEX scraper. Milestone 3 will include this connector within the existing grant request, with no increase in funding.

The connector will allow DIA to produce price feeds for Canton-native assets, including lower-market-cap assets where sufficient market data exists. This will position DIA to support most, if not all, sufficiently liquid Canton-native tokens through DIA price feeds and the Multi-Oracle Aggregator. The resulting feeds may also support compatible applications across the broader Canton ecosystem, including deployments on Zenith where applicable.

# Canton-Native Architectural Alignment

The aggregator will be implemented at the Canton application layer using Daml contracts and standard Ledger API integration patterns. It does not require a change to the Canton protocol, Global Synchronizer, consensus, or wallet layer.

The aggregator will use standard Canton party, authorization, and disclosure patterns appropriate to an application-layer deployment. The project will document which parties can submit observations, change configuration, and consume accepted values. The aggregator does not claim to add privacy guarantees beyond those provided by the selected Canton deployment and contract design.

The design complements, rather than duplicates, provider-specific oracle integrations and emerging Canton data standards. Authorized provider inputs that implement the aggregator interface can be evaluated behind the same policy layer. This gives consuming applications reusable validation, health reporting, and provider replacement without requiring a separate decision engine for each integration.

For CIP-56 assets and FINOS CDM-aligned workflows, the aggregator can supply a reusable control layer for external valuation inputs used in settlement, collateral, margin, liquidation, and reporting processes without requiring changes to those standards.

# Backward Compatibility

The Multi-Oracle Aggregator introduces no change to the Canton protocol, Global Synchronizer, wallet layer, or existing oracle integrations. Applications and oracle providers can continue using their existing interfaces. Adoption is opt-in through a new application-layer integration, and providers can be added, disabled, or replaced behind the aggregator without changing its consumer-facing interface.

# Deliverables

* Architecture and focused threat model covering provider unavailability, stale data, divergence, compromised proposers, governance misuse, incorrect authorization or disclosure configuration, and last-good-value behavior.  
* Open-source Daml packages for provider registry, configuration, observations, consensus and guardian evaluation, accepted values, health states, and governance.  
* Ingestion adapters and conformance guidance for the approved Canton/Kaiko Oracle Data Standard interfaces wherever applicable, with a working DIA connector plus at least two additional provider or deterministic mock-provider paths for testing. No competing data publication standard will be defined.
* A Canton-native DEX market-data connector, initially using Temple's documented API and streaming interfaces, to produce DIA price feeds for sufficiently liquid Canton-native assets, including lower-market-cap assets where sufficient market data exists.
* Event indexer and health dashboard or equivalent status view.  
* SDK helpers, deployment scripts, test harnesses, reference consumer contracts, and configuration examples.  
* DevNet and TestNet deployments using an operational Canton node.  
* Automated testing, load and failure testing, governance testing, and release-candidate validation.
* Production MainNet deployments by qualifying independent Canton applications, each using at least two live, authorized provider paths from distinct oracle providers.
* A documented Canton-native coverage-gap exception under Milestone 5 where no equivalent feed from a second oracle provider is available.
* Architecture guide, integration documentation, operator runbook, security assumptions, incident response procedure, and maintenance plan.

# Milestones, Acceptance Criteria, and Funding

Funding request: Up to 7,850,000 CC, consisting of 4,650,000 CC for Milestones 1 through 4 and up to 3,200,000 CC in adoption-linked funding for Milestone 5. Milestone 5 is paid incrementally at 320,000 CC per qualifying independent production application, for up to 10 applications. This places approximately 40.8% of the revised grant behind demonstrated production adoption. Any adoption funding not earned by the final deadline will be forfeited.

![Milestone delivery and forfeiture schedule](2026-09-DIA-multi-oracle-aggregator-delivery-schedule.png)

*Figure 2. Committed milestone delivery and forfeiture schedule. Milestones 2 through 4 are measured from acceptance of the preceding milestone; Milestone 5 is measured from grant approval.*

| Milestone | Estimated delivery | Committed forfeiture deadline | Deliverables | Objective acceptance criteria | Funding |
| :---- | :---- | :---- | :---- | :---- | :---- |
| 1. Specification and Canton architecture | Within 6 weeks of grant approval and project kickoff | 3 months after estimated delivery | Technical specification, Daml data model, authorization and disclosure model, focused threat model, Canton/Kaiko Oracle Data Standard integration plan, RedStone CAPS composition plan, test plan, and operating responsibility matrix | Public specification repository; aggregator interfaces and state transitions documented; authorization roles and operational assumptions documented; Daml prototype compiles; committee/champion review comments addressed | 675,000 CC |
| 2. Functional DevNet prototype | Within 8 weeks of Milestone 1 acceptance | 3 months after estimated delivery | Provider registry, observation contracts, freshness/deviation validation, consensus mode, guardian mode, governance flows, Healthy and QuorumLost status events, and reference consumer | Reproducible DevNet deployment; transaction evidence for healthy and quorum-lost states; two-of-three consensus demonstration; primary-plus-two-guardian demonstration; negative tests reject unauthorized, stale, out-of-bounds, and divergent observations | 1,350,000 CC |
| 3. Complete TestNet implementation | Within 10 weeks of Milestone 2 acceptance | 3 months after estimated delivery | Production-oriented ingestion service; DIA connector; Canton-native DEX market-data connector using Temple's documented API and streaming interfaces; compatibility with Palladium's Canton Oracle Kit for Chainlink Data Streams; at least one additional provider or deterministic mock-provider connector; monitoring/indexer; SDK helpers; deployment tooling; configurable authorization; node operations | At least 14 consecutive days of TestNet operation; documented Temple market-data ingestion and at least one representative Canton-native feed configuration; at least 10 live or representative feed configurations using DIA inputs, matching third-party live inputs where available, and deterministic mock-provider inputs for coverage gaps; three provider paths; at least 5,000 aggregator transactions, defined as provider observations plus aggregator evaluations; documented provider disable and replacement without changing the consumer interface; dashboard reports provider health and aggregator state; integration tests and CI published | 2,025,000 CC |
| 4. Reliability and release candidate | Within 6 weeks of Milestone 3 acceptance | 3 months after estimated delivery | Focused threat model, automated testing, load and failure testing, governance testing, operator runbook, incident response, integration guide, reference configurations, and release candidate | Focused threat model and automated test suite published; fault tests demonstrate healthy and quorum-lost status handling, relayer interruption, governance time-delay enforcement, cancellation, and recovery behavior; operational runbooks and incident-response documentation delivered; release candidate tagged under the stated open-source license | 600,000 CC |
| 5. Production adoption | Within 18 months of grant approval | 21 months after grant approval | Production aggregator deployments operated by qualifying independent applications; public monitoring and verification evidence; final documentation; maintenance handoff; application integration support | Each qualifying application must satisfy the Production Adoption Requirements below and receive Tech & Ops Committee acceptance. | Up to 3,200,000 CC, paid at 320,000 CC per qualifying independent production application, for up to 10 applications |

Funding associated with a milestone will be forfeited if the milestone is not completed by its forfeiture deadline, unless an extension is approved in writing beforehand. Milestone 5 will be accepted incrementally, with any unearned funding forfeited 21 months after grant approval.

## Milestone 5 Production Adoption Requirements

Milestone 5 links funding directly to demonstrated production use of the open-source Multi-Oracle Aggregator on Canton MainNet. DIA may earn 320,000 CC for each qualifying independent production application accepted by the Tech & Ops Committee, for up to 10 applications and 3,200,000 CC.

For Milestone 5, each qualifying application must:

* be a named application operating in production on Canton MainNet;
* be operated by a company unaffiliated with DIA;
* not receive any grant funds or adoption payments from this proposal;
* use the aggregator within an active production workflow;
* operate with at least two live, authorized provider paths from distinct oracle providers; and
* provide sufficient evidence for the Tech & Ops Committee to verify the integration.

As an exception to the two-provider requirement above, where no equivalent feed from a second oracle provider is available for a Canton-native asset, a named production application using DIA as its sole live provider path may still qualify toward Milestone 5. The application must deploy and use the aggregator within an active production workflow, provide evidence of the coverage gap for Tech & Ops Committee review, and maintain a configuration that supports adding another authorized provider path when equivalent coverage becomes available.

For applications accepted under Milestone 5, the DIA-supported feeds used through the aggregator, including Canton-native feeds developed under the grant, will be provided without a separate commercial arrangement. Applications will remain responsible for applicable network fees.

Each independent application may qualify once for a payment of 320,000 CC. DIA will prioritize Featured apps where available and identify each application's Featured-app status in the submitted evidence.

Mock-provider activity, TestNet activity, inactive configurations, and configurations using only one live provider do not qualify for Milestone 5 funding. Payments may be accepted and released incrementally as applications satisfy these requirements. Any adoption funding not earned by the final deadline will be forfeited.

As an exception, a configuration using one live provider may qualify only under the documented Canton-native coverage-gap exception above.

## Funding breakdown

| Funding component | Amount |
| :---- | :---- |
| Milestones 1-4: specification, implementation, testing, reliability, and release | 4,650,000 CC |
| Milestone 5: qualifying independent production application adoption | Up to 3,200,000 CC (320,000 CC per qualifying application) |
| Maximum funding request | 7,850,000 CC |

The revised Milestone 4 does not include an external or independent audit. If a production adopter or the Tech & Ops Committee later requires an independent audit, DIA will submit a separate security-audit grant with a defined scope, budget, and reviewer.

## Volatility Re-evaluation

At nine months after grant approval, DIA and the Tech & Ops Committee may review the remaining unearned and unminted Milestone 5 funding in light of significant CC/USD volatility. Milestones 1-4 and any Milestone 5 payments accepted before that review will remain fixed and will not be subject to adjustment or clawback. Any adjustment will apply only to future Milestone 5 payments and require written agreement. If no adjustment is agreed, the original CC amounts will remain unchanged.

No portion of the grant is intended to subsidize a proprietary DIA-only aggregator. The funded aggregator contracts, provider interfaces, tests, deployment tooling, and documentation will remain usable by other oracle and data providers.

# Ecosystem Value and Measures of Success

The project will create ecosystem value in four ways:

* **Security and resilience:** applications gain explicit quorum, freshness, deviation, and provider-health controls rather than depending on a single feed path.  
* **Lower integration cost:** builders integrate one stable interface and reuse tested validation behavior across assets and applications.
* **Provider flexibility:** providers can be added, disabled, or replaced behind the aggregator, reducing switching costs and allowing applications to update their oracle configuration without changing the consumer-facing interface.  
* **Reusable controls:** Canton applications can reuse the same health states, monitoring events, and validation logic across supported feeds rather than rebuilding these controls independently.

Primary success metrics are:

* up to 10 qualifying independent applications operating in production on Canton MainNet;
* at least two live, authorized provider paths from distinct oracle providers for each qualifying application;
* a documented Canton-native coverage-gap exception where no equivalent feed from a second oracle provider is available;
* active production use of the aggregator by each qualifying application;
* sufficient evidence for the Tech & Ops Committee to verify each integration;
* identification of each qualifying application's Featured-app status;
* a demonstrated provider replacement without a consumer-interface migration;  
* at least three distinct input paths in testing, including DIA and two independent provider or test paths;  
* documented Temple market-data ingestion and at least one representative Canton-native feed configuration;
* public documentation, monitoring evidence, and reproducible deployment tooling.

# Differentiation and Cost Efficiency

Current Canton data proposals establish important building blocks, including common publication interfaces, reference-data standards, publisher toolkits, external-data access patterns, and use-case-specific attestations. These components improve how individual data points are brought on-ledger and consumed, but they do not provide a shared runtime policy for evaluating multiple oracle inputs and determining whether an application should accept, reject, or temporarily retain a value.

The Multi-Oracle Aggregator fills that gap. It is an application-layer decision and resilience component that can sit above compatible provider feeds and data standards. Instead of requiring every lending market, collateral workflow, or financial application to implement its own quorum, freshness, deviation, provider-health, and status logic, Canton developers can integrate one reusable control layer.

The proposal requests 4,650,000 CC for the specification, implementation, testing, reliability work, and release of the open-source Multi-Oracle Aggregator. Up to an additional 3,200,000 CC is earned only through verified production adoption, paid at 320,000 CC per qualifying independent application. This places approximately 40.8% of the revised grant behind measurable ecosystem use rather than software delivery alone.

Because the Aggregator is provider-neutral and released as open-source infrastructure, qualifying applications may combine DIA with any compatible oracle provider they are authorized to access. The adoption milestone therefore rewards the expansion of reusable multi-provider oracle infrastructure on Canton rather than exclusive use of DIA data.

The proposal should not be evaluated as a substitute for all provider-specific oracle work. Its value is that every existing and future provider integration becomes safer and easier to consume through a common Canton-native control layer.

# Sustainability and Operations

After the grant period:

* DIA will maintain the open-source aggregator, provider interfaces, DIA ingestion path, documentation, and monitoring components;  
* each adopting application will host and operate its own aggregator instance using provider paths it is authorized to access;
* DIA will not require access to an adopter's third-party provider credentials or rights;
* new transporter and source connectors can be contributed through the public repository; and  
* upgrades will follow semantic versioning, migration notes, CI testing, and a disclosed vulnerability process.

The project will publish a maintenance policy before MainNet launch. Access to the open-source software will not require a recurring fee. Any costs associated with third-party oracle or data sources configured as inputs to the contract, including live data access, managed hosting, or application-specific SLAs, will be separate and disclosed clearly to integrators.

For applications accepted under Milestone 5, the DIA-supported feeds used through the aggregator, including Canton-native feeds developed under the grant, will be provided without a separate commercial arrangement. Applications will remain responsible for applicable network fees.

# Security and Risk Management

The threat model and tests will cover:

* compromised or unauthorized proposers;  
* stale, replayed, malformed, and future-dated observations;  
* excessive divergence and ambiguous quorums;  
* last-good-value misuse after the staleness window;  
* unauthorized or unsafe governance changes, including enforcement of the configured time delay and cancellation window;  
* node, relayer, and indexer outages;  
* incorrect authorization or disclosure configuration; and  
* denial-of-service and update-frequency cost risks.

Production documentation will define the aggregator's operational assumptions and explain how applications should configure thresholds and respond to healthy and quorum-lost states.

# Open Source and Intellectual Property

All Daml contracts, provider interfaces, indexer components, SDK helpers, deployment scripts, tests, and documentation funded by this grant will be released under Apache License 2.0 in a public repository owned by DIA's diadata-org GitHub organization. The repository will include build instructions, contribution guidance, provider integration documentation, and conformance tests. The grant will not require Canton applications to purchase DIA data, use DIA as an oracle provider, or seek DIA's permission to implement the provider interface.

Third-party libraries and connectors will retain their applicable licenses. Any component that cannot be open-sourced because of upstream licensing will be excluded from the grant acceptance criteria or replaced with a documented open interface and test implementation.

# Dependencies

* Canton DevNet, TestNet, and MainNet access appropriate to each milestone.  
* Super Validator sponsorship for MainNet onboarding.  
* Global Synchronizer Foundation Tokenomics Committee approval, assumed to require approximately two weeks.  
* IP allowlisting for DevNet, TestNet, and MainNet separately, with an expected turnaround of two to seven days per environment.  
* Availability of Daml and Canton SDK capabilities needed for the selected authorization and disclosure design.  
* Availability of named, independent Canton applications for qualifying production integrations.
* Each adopter obtaining and maintaining the subscriptions, licenses, credentials, Canton permissions, and other rights required for every provider path it connects.
* Permission or publicly documented interfaces for any named third-party provider connector.

No change to the Canton protocol or Global Synchronizer is required.

# Co-Marketing and Ecosystem Adoption

Subject to Foundation and partner approval, DIA and Bit Dynamics will support:

* a technical launch article explaining the aggregator's trust model and Canton architecture;  
* a public integration workshop or developer session;  
* reference use cases for lending, collateral, tokenized funds, stablecoins, and structured products; and  
* direct onboarding support for the first Canton application integration.

# Team Capability

DIA has operated open-source oracle infrastructure since 2018 and price feeds since 2020. DIA supports more than 60 blockchain networks and has experience delivering transparent, customizable market and fundamental valuation feeds, including crypto prices, NAV, reserves, redemption values, exchange rates, Proof of Reserve, and verifiable randomness. For this Canton deployment, DIA's role will focus on direct data sourcing, configurable computation, transparent methodologies, and native delivery to the aggregator.

The DIA team involved in the integration will include:

* [Dillon Hanson](https://www.linkedin.com/in/dillonhanson), Chief Executive Officer;
* Samuel Brack, Co-founder and Chief Technology Officer;
* [Philipp Pade](https://de.linkedin.com/in/jan-philipp-pade), Lead Integrations Developer;
* [Nitin Gurbani](https://in.linkedin.com/in/nitin-gurbani-098229228), Senior Developer;
* [Zygis Marazas](https://lt.linkedin.com/in/zygimantas-marazas), Product Lead;
* [David D'Amario](https://ca.linkedin.com/in/david-d-amario-44838b1ab), Quality Assurance Lead;
* Arounen, Technical Product Manager; and
* [Joshua Bellerive](https://ca.linkedin.com/in/josh-bellerive-60585537b), Business Development Manager.

Bit Dynamics will serve as the proposal Champion and provide Canton ecosystem guidance and review support.

# Important Links

* **DIA Website:** [https://www.diadata.org/](https://www.diadata.org/)

* **DIA Documentation:** [https://docs.diadata.org/](https://docs.diadata.org/)

* **DIA GitHub Organization:** [https://github.com/diadata-org](https://github.com/diadata-org)

* **DIA Ecosystem and Integrations:** [https://www.diadata.org/ecosystem/](https://www.diadata.org/ecosystem/) 

* **Multi-Oracle Aggregator Specifications:** [Google Doc](https://docs.google.com/document/d/17keFpy18_ARV5L14Akqsv34dPXQhQxhLPBxeU1wnyHY/edit?usp=sharing)

* **Champion:** Bit Dynamics ([https://www.bitdynamics.cc/](https://www.bitdynamics.cc/))
