## Development Fund Proposal

**Organization:** Hawkrel Inc. (BVI) — grant recipient, index methodology and IP
**Issuer party:** Vantara International Ltd. (BVI 2213692) t/a Lanthic — issues and redeems ARU and the single-metal instruments
**Reserve holder:** Acua Reserve Foundation (Panama) — legal title, named client on custody
**Author / Primary Contact:** Christoph Richter (Co-founder, ARU)
**Website:** [www.arureserve.com](https://www.arureserve.com)
**Status:** Submitted
**Created:** 2026-03-14 (revised 2026-12-03)
**Proposal Type:** RFP-aligned
**RFP:** **RFP-12 — RWA Standards**, sub-area 12.2 *Daml and Institutional RWA Workflow
Standards*. Secondary: **RFP-11 — Public verifiability**.
**Roadmap Category:** Financial Markets, Standards & Verification
**SIGs:** Token Standards / Asset Standards (primary); Decentralized Attestor Pools /
DAOs and MultiSig (secondary — RFP-11 names decentralized attestor pools directly, and
reserve attestation is that pattern applied to physical custody)
**Champion:** Evan Varsamis (Temple Digital Group, @evarsamis)
**Total Scope Value:** $260,000 USD (fixed at submission; CC derived)
**Development Fund Request:** 3,449,000 CC — $240,000 build, $20,000 adoption
**Hawkrel Co-investment:** work already delivered at own cost, plus ongoing operations
**Project Duration:** 23 weeks build track (~5.3 months); adoption milestones are undated
**Labels requested:** `rfp-12:rwa-standards`, `rfp-11:public-verifiability`

---

## Abstract

Canton settles tokenized treasuries, bonds, money market funds and deposit tokens, and spot
tokenized gold and silver now trade on Canton venues. What is missing is an open, reusable
way to **issue and redeem** tokens backed by physically custodied assets, with supply
provably capped by independently attested reserves.

**This is not a theoretical proposal.** The core contracts are written, tested and
deployed, and have run on a Canton DevNet validator since 2026-07 and a TestNet validator
since 2026-09. A dual-control mint has executed, holdings have been read back through both
token standard interfaces, and transfers have been instructed and accepted over each. The
ledger refused the negative cases — a reserve holder executing an unapproved mint, a sender
accepting her own transfer. All of it was built at Hawkrel's cost before any grant.

**The contracts are asset-agnostic.** On
2026-10-05 a second instrument was issued on TestNet alongside the basket: **ARU-CU**, a
single-metal copper token of the shape a venue listing asks for, issued by Vantara under
its **Lanthic** brand. One Daml package, one transfer factory, two instruments,
distinguished only by the attestations they are minted against, and nothing per-instrument
on the ledger at all. **ARU** itself is a diversified basket of physical metals across
three sleeves, set by a published rules-based index methodology. Neither shape is
privileged in the contracts, which is the point: a basket is a configuration, not a
different token.

**The primitive is wider than a metals token:** supply capped by what an independent party
attests is there, redemption enforced by the ledger rather than by a back office. Neither
the token nor the controller knows what the asset is — which is why the same contracts reach
custodied equities and attested credit pools as well as metal. §1 sets out who that serves
and what each asset class still needs.

**The full issue-and-redeem lifecycle is closed, and the supply cap is a ledger
invariant.** Both were built at our own cost, and neither is in this request at any
price. They are co-investment.

This grant funds the distance between a working single-issuer system and infrastructure
anyone else can use: multi-party signer governance in place of our fixed pair, a provider-agnostic attestation interface with multiple attestors, allocations
against DA's V2 interfaces, the public verifiability layer published on-ledger rather than
served from our host, an independent security audit, and documentation sufficient for an
unrelated issuer to deploy without us.

---

## Specification

### 1. Objective

Provide a reusable, audited issuance and redemption standard for physically backed assets
on Canton, so that any issuer can mint only against attested reserves and any venue,
lender, or counterparty can verify that backing.

Today every such issuer on Canton would build this from scratch:

1. **No issuance/redemption workflow for custody-backed tokens.** CIP-56 defines holdings
   and transfers, but not how supply of a custody-backed asset is created and destroyed
   under multi-party control. CIP-56 intentionally leaves this out.
2. **No standard reserve attestation interface.** Venues and counterparties lack a common
   way to check that token supply is covered by independently attested physical reserves.
3. **No public verifiability of the aggregate.** An aggregate published by the issuer is
   the issuer's own assertion. RFP-11 states the problem precisely: *"an aggregate value
   published by an issuer might not be trusted by the market."* Separating the attestor
   from the issuer is how that is answered.

#### Who this serves

Running on the deployed contracts today, with metals:

- **Warehoused inventory as on-chain collateral.** A trader or merchant tokenizes metal it
  already holds in allocated storage, the cap tied to the custodian's attestation, and
  finances against it.
- **Producer-issued instruments.** A refiner or miner issues against its own inventory
  without building an issuance platform first.
- **Listable single-commodity and basket products.** An asset manager wraps one metal, or a
  rules-based basket, in the shape a venue asks for — both already run on TestNet as the
  same contracts.
- **Custodian-issued receipts.** A vault operator offers its own clients tokenized receipts
  that are redeemable on-ledger.

Copper is live; gold, silver and the wider industrial and critical metals are configuration
rather than a code change.

**Beyond commodities, the same contracts reach two more asset classes:**

- **Custodied equities.** A custodian holding shares attests a quantity of a named
  instrument exactly as a vault attests tonnes — fungible, countable, capped at what is
  held, redeemable for the underlying. The same ledger invariant, a different asset class.
  *Needs corporate actions:* splits, dividends and mergers change the quantity behind each
  token, or create an entitlement against it.
- **Receivables, factoring and private credit.** The mechanics are the same wherever an
  administrator or auditor attests to what backs the units: a third party attests, the
  issuer prices, neither mints alone, and the cap is a ledger invariant instead of a
  monthly report. *Needs a value-based attestation:* our cap binds on an attested
  quantity of an eligible asset class, where a credit pool's binds on an attested value that
  amortizes as it is collected.

**Neither is in this request.** Both attach at the provider-agnostic attestation interface
this grant funds.

In every case the new issuer supplies a configuration entry, an attestation and a mint — no
Daml to write and no fork to maintain. Documentation good enough to do that **unaided** is
what this grant delivers and what A1 is accepted against; today it still takes us in the
room.

### 2. What already exists vs. what is net-new

What exists is a **minimal implementation**: it works, it is deployed, and it serves one
issuer with one reserve structure. Built are the first three modules of §3 — the token
(holdings, transfers, privacy, on both V1 and V2 of the standard), the mint and redeem
controller (every supply change under multi-party approval, the supply cap a ledger
invariant), and reserve attestation (quantity, asset class, as-of time, freshness window).
Issue and redeem are closed end to end. All of it was built at our own cost and none of it
is charged to this grant.

What is missing is, disproportionately, the part that serves anyone but us. One issuer with
one attestor and one reserve holder needs no N-of-M signer sets, no multi-attestor
consensus, no provider-agnostic interface, no conformance suite a stranger can run, no
aggregation across custodians, and no documentation that works without us in the room.
Those are the three extensions this grant funds — **other issuers, diverse custodians,
bilateral OTC settlement** — and the Funding section prices each.

**What a reviewer can check today.** The package is live on DevNet and TestNet, and a
package id is the hash of the compiled code, so the fingerprint of what is deployed is
independently observable. The registry responds publicly and validates against the token
standard's own API documents. The economic-event rule and its evidence are published at
`apcanton.arureserve.com/markers`. **The source is not public until B3**, after the audit. Until
then, what the contracts contain rests on our word. Two things limit what that costs a
reviewer: the delivered core is not invoiced, and the extension work publishes with the
repository, so every funded line is checkable at acceptance.

| Component | Status today | Net-new under this grant |
|---|---|---|
| **CIP-56 token** — holdings, transfers, sub-transaction privacy | Built, on both V1 and V2 of the standard. Deployed on DevNet and TestNet. | Upgrade compatibility across versions; conformance suite published as a reusable artifact |
| **Dual-control mint** — attestor signs what is held, issuer approves NAV, reserve holder executes | Built. Both negative cases refused by the ledger on a live network. | N-of-M signer sets with on-ledger rotation; batch windows; an issuer-side NAV deviation band |
| **Reserve attestation** — quantity, asset class, as-of time, freshness window | Built. Allocated metal is distinguished from pending procurement, and a mint outside the window fails. | Provider-agnostic attestation interface; multi-attestor consensus; assurance-firm attestations alongside oracle feeds |
| **On-ledger supply accounting** | Built. A mint that understates the prior supply is refused by the ledger. | — |
| **Redemption and settlement** | Built. An AP roster either side can exit; the redeemer sets its own price floor and deadline; the issuer prices and the reserve holder settles, neither alone; burn-on-redeem in the same transaction; the settlement asset is configuration. | Allocations against DA's V2 interfaces, so settlement executes against an allocation rather than a direct transfer |
| **Transfer factory and instructions** | Built. One factory serves every instrument. | — |
| **Registry service** — metadata, supply, and the disclosed contracts a wallet needs | Built. Read-only, and holds no key that can move an asset. | Public aggregate endpoints; registry conformance published as a reusable check |
| **Operator view** | Built. Access-controlled, read-only. | — |
| **Economic-event derivation and marker claiming** | Built and public, reproducible by a third party from public ledger data without our cooperation. | **Offered upstream: the derivation**, which depends only on the standard's event shapes. The weight table is calibrated per instrument against a physical unit and stays ours |
| **Token Standard V2 event log** | Built. Our pre-deployment review found it implemented but **not advertised**, so no V2 wallet would have followed an ARU balance. | — |
| **Live-ledger acceptance suite** | Built. Run against the deployed package on a real network, including the case where the issuer attests to its own reserves, approves its own NAV, and the ledger refuses the mint. | Published as a conformance suite a third-party issuer can run against their own deployment |
| **Public verifiability (RFP-11), on-ledger** | Partly. Published today as a served view rather than a contract, so the aggregate a third party reads is our server's statement. **No on-ledger aggregate at broad visibility.** | Reserves, supply, collateralization, per-asset breakdown and last-attestation time, on-ledger at broad visibility, with **no holder positions** |
| **Multi-custodian reserves** | Not built. One reserve holder, and an attestation carries a single custody reference. | Reserves split across custodians, each attesting its own holding, the cap computed against the **aggregate**, freshness enforced per custodian |
| **Bilateral OTC settlement** | Not built. Nothing in the package expresses a quote or an acceptance. | Quote and acceptance with a request / accept / expire lifecycle, settling against an allocation so delivery and payment move together. **Carries an external dependency** — see B2 |
| **Independent security audit** | Not done. | Full audit of the Daml contracts, findings and fixes published |
| **MainNet** | Never deployed. | Both reference instruments deployed against live custody, price feeds and attestation |
| **Third-party deployability** | Not proven. | Documentation sufficient for an unrelated issuer to deploy unaided, with that deployment as an acceptance criterion |

### 3. Implementation Mechanics

Keep the token contract minimal. Move complexity into surrounding modules. Require
multi-party approval for every supply change.

```
                   ● built   ◐ partly built   ○ net-new

    ┌─────────────────────────────────────────────────────────────┐
    │   Module 5: Interfaces   ● operator  ○ AP  ○ public view    │
    └────────┬──────────────────┬──────────────────┬──────────────┘
    ┌────────▼────────┐  ┌──────▼─────────┐  ┌─────▼──────────────┐
    │ 1: Token        │  │ 2: Mint/Redeem │  │ 4: NAV + Reserve   │
    │   (CIP-56 V1+V2)│  │    Controller  │  │    Attestation     │
    │ ● transfer      │  │ ● dual control │  │ ● attestation      │
    │ ● balance       │  │ ● supply cap,  │  │ ● asset class      │
    │ ● privacy       │  │   as a ledger  │  │ ● freshness        │
    │ ● V2 event log  │  │   invariant    │  │ ○ oracle iface     │
    │ ○ allocations   │  │ ● redeem/burn  │  │ ○ multi-attestor   │
    │                 │  │ ○ N-of-M sigs  │  │ ○ public aggregate │
    │                 │  │ ○ batch window │  │ ○ multi-custodian  │
    └────────▲────────┘  └──┬──────▲──────┘  └────────┬───────────┘
             │  mint/burn   │      │ reserve + NAV    │
             │         ┌────▼──────┴──────────────────▼──┐
             └─────────┤ 3: AP queue  ●   bilateral OTC ○│
                       │    requests, lock, lifecycle    │
                       └─────────────────────────────────┘
```

**Module 1 — CIP-56 token (built).** Transfer, balances, sub-transaction privacy. No
asset-specific code, so a single-metal token and a basket use the same template.

It implements the standard on **both V1 and V2**, as Amulet does. V1 is not optional: the
token standard's own tooling and the featured-app proxies filter on the V1 interface, so a
V2-only instrument is invisible to all of it.

*Net-new: allocations, against DA's V2 interfaces.*

**Module 2 — mint and redeem controller (built).** Every supply change goes through a batch
contract requiring multi-party authorization, using Daml's own authorization rules rather
than an application-level multisig.

The attestor signs what is held. The issuer approves the NAV and never moves reserves. The
reserve holder executes, and never without an approval. Both negative cases are refused by
the ledger on a live network.

A mint fails unless post-mint supply is covered by a current attestation of an eligible
asset class. That cap is a **ledger invariant**: the supply record is consumed and
recreated by every mint and every burn, so an understated declaration is refused by the
contracts rather than by our tooling. Redemption burns and recreates supply in the same
transaction. Proceeds record the supply figure they were priced against, and execution is
refused if supply has moved since.

If data is stale, anomalous or disputed, signers do not sign and nothing settles. There is
no admin mint and no bypass of the queue.

*Net-new: N-of-M signer sets with on-ledger rotation; batch accumulation windows; an
issuer-side NAV deviation band.*

**Module 3 — AP queue (built) and bilateral settlement (net-new).** Registered APs submit
redemption requests. The AP sets its own floor on proceeds and its own deadline. The amount is locked
rather than taken, so a stalled request returns to the AP instead of needing recovery.
Lifecycle states — pending, priced, settled, rejected, withdrawn, expired — are all
on-ledger. The settlement asset is configuration, not code: USDCx at launch, any CIP-56
settlement asset later without a contract upgrade.

*Net-new: bilateral OTC settlement.* An AP queue is sufficient while the issuer is the only
counterparty that matters. It is not sufficient for a trade between two holders, which today
goes through a venue or settles off-ledger and is reported back — the first adds a
counterparty to a trade already agreed, the second gives up atomicity. The extension is a
quote, an acceptance, and one transaction in which the metal token and the settlement asset
change hands or neither does. The lifecycle is the same shape as `RedeemRequest`'s
request / accept / expire, and the settlement leg is the same allocation machinery. **One
half of it is not ours to deliver** — atomic delivery-versus-payment needs the settlement
asset's own registry to implement allocations, and we cannot make USDCx allocatable from
our side. B2 states what that means for the deliverable.

**Module 4 — NAV and reserve attestation (bare minimum built).** An attestation carries
quantity, asset class, custody reference, as-of time and attestor signature. Allocated metal
is distinguished from pending procurement, a mint executes only against the eligible class,
and freshness is enforced per batch. That covers one issuer, one attestor and one custodian
holding one kind of asset. Extending it is what lets the same contracts take **any asset
from any attestor**, and it is where most of this grant goes.

*Net-new:*

- **Attestation interface.** Provider-agnostic, so the same shape accepts an oracle network
  and an independent assurance firm. An issuer can require both.
- **Multi-attestor consensus.** The decentralized attestor pool pattern RFP-11 names,
  applied to physical custody.
- **Multi-custodian reserves.** Today one reserve holder signs, and an attestation names a
  single custody reference. Reserves actually sit with several custodians under allocated
  storage, which the ledger cannot currently distinguish. The extension lets each custodian
  attest its own holding, computes the supply cap against the aggregate, and enforces
  freshness per custodian — so a stale attestation from one custodian neither blocks
  issuance against the others nor drops silently out of the cap.
- **Oracle interface.** Provider-agnostic. The reference integration is a **RedStone CAPS**
  root capsule, rather than a price feed we invent.
- **Public aggregate.** Reserves, supply, collateralization, per-asset breakdown and last
  attestation time, published as a Daml contract at broad visibility — **with no holder
  positions.** It is credible because the quantity in it is signed by an attestor who is not
  the issuer and does not benefit from overstating it. It carries a reference back to the
  attestations it was computed from, following the lineage pattern CAPS establishes.

**Module 5 — interfaces (one of three built).** The surfaces each party uses to reach the
ledger: an **operator view**, built and deployed; an **AP view**, through which an
Authorized Participant submits and tracks mints and redemptions; and a **public view** over
the Module 4 aggregate, where a venue, lender or counterparty reads whether supply is
covered.

Both net-new views are core, not front ends. The public view **is** the RFP-11 deliverable:
§1's third gap is that an aggregate published by an issuer is the issuer's own assertion,
and this is where the attested one becomes readable — coverage, and no holder table. The AP
view is how an issuer with no relationship to us operates the system at all, which is what
A1 is accepted against. Every rule stays in the contracts, so a third party can rebuild
either interface without reimplementing one, and assets move only by signed ledger
transaction.

### 4. Architectural Alignment

- **RFP-12.2 — RWA workflow standards.** Reusable Daml models for issuance, transfer,
  redemption and cancellation, with conformance tests. The requirement that proposals
  "support multiple issuers and applications rather than a single proprietary
  implementation" is already demonstrated: one package, one factory, two instruments of
  different shapes, nothing per-instrument on the ledger.
- **RFP-11 — Public verifiability.** Reserve and supply aggregates the market can rely on
  without breaking holder privacy. The attestor is separate from the issuer, so the
  aggregate is not merely the issuer's own claim.
- **CIP-56 / CIP-112.** Both V1 and V2, so the instruments work with existing wallets,
  registries and venues.
- **Privacy and atomicity.** Holder positions are visible to holder and issuer, AP flows to
  AP and issuer, batches to signers and auditors. Only aggregates are public. Collateral
  transfer, NAV check, attestation check and mint execute in one Daml transaction, so a
  venue can reference the current attestation in the same transaction in which it accepts
  the token.

### 5. Relationship to adjacent Dev Fund work

This consumes work the Fund has already backed. It does not compete with it.

- **Token Standard V2** (DA, 12,000,000 CC) — we implement it, on both versions.
  Allocations here means implementing their interfaces, not designing allocation semantics.
- **Ecosystem Stack** (OpenZeppelin, 28,378,378 CC) — DEX, lending, stablecoin
  orchestration, launchpad. None of them custody-backed issuance. Where they ship audited
  CIP-56 primitives we intend to adopt them rather than maintain parallel code. Their
  lending RI contemplates "multiply attested" vaults, which is what a reserve-backed
  commodity token is.
- **CAPS** (RedStone, 15,775,000 CC) — price fixing, not proof-of-reserves. No overlap. Our
  NAV consumes a CAPS root capsule as the canonical fixing.
- **Data Standard** (Kaiko, 900,000 CC) — consumable through the same oracle interface.
- **Extractor Canton Monitor** (Hacken, $125,000) — ships a Proof of Reserves Monitor their
  own proposal marks as "conceptually valid if PoR attestations are pulled into a Canton
  smart contract". A funded Canton security product waiting on exactly what this builds.

### 6. Backward Compatibility

*No impact.* All deliverables are new Daml packages and tooling. No existing contracts or
protocols change.

Within our own packages, upgrades follow Daml's rules. A package id is the hash of the
compiled code, so every change carries a new version and an explicit `upgrades:`
declaration that turns on the compiler's compatibility check. Once real holdings exist they
are upgraded in place rather than reissued, which is why that discipline is in scope rather
than assumed.

---

## Ownership and maintenance after the grant

The Fund asks who maintains the software once the grant ends. Three answers, in descending
order of weight.

**1. We run on it.** These contracts are not a reference implementation written beside a
product; they are the product. Lanthic issues and redeems against them, the Foundation
holds title to the reserve they cap, and the validators are ours. If the contracts rot, our
own issuance stops working. This is the only maintenance commitment that does not depend on
goodwill.

The separation is visible on the ledger, not only in a corporate chart. Every issuance
names the issuer and the reserve holder as two distinct parties, so the party that prices
an issuance cannot be the party that settles it.
Hawkrel, which receives this grant and holds the methodology and the IP, is neither, and
takes no operating role.

**2. Named maintainer and a public contribution path.** Christoph Richter is the named
maintainer for the grant period and 24 months after final acceptance. The repository
publishes under Apache 2.0 at B3, after the audit, with its full history; thereafter issue
templates, a contribution guide, and a security contact with a private disclosure path. Triage: 5 working days for a correctness or security issue, 15 for
everything else, stated in the repository so it can be held against us.

**3. Upstreaming the generic half.** The attestation interface, the public aggregate shape
and the conformance tests are what other issuers need and we do not need to own. We will
propose them for Splice or as a CIP, following the route Kaiko's Data Standard took. The
commodity-specific configuration stays in our repository.

**If the group stops operating**, the Apache 2.0 licence, the public history and the
documentation are sufficient for a third party to continue — and the acceptance criteria
require an unrelated issuer to have deployed from that documentation unaided, which is the
only real test of the claim.

---

## Direction after this grant — stated, not funded by it

None of this is in the milestones, the acceptance criteria or the costs. The Fund asks what
happens to software after a grant ends. The honest answer is that we will be depending on
these contracts, and here is what we intend to build on them.

**Production OTC at volume, and DvP venue listing.** The templates and the issuer-side path
are in the build track above; what is not in it is the counterparty side. Atomic DvP needs
the settlement asset's registry to implement allocations, and a venue listing needs the same
machinery at its third use plus a counterparty conversation. Both open when others' halves
land, which is why the ask funds the primitive rather than the outcome.

**Position netting.** An issuer settling many bilateral trades a day cares about the net
change in each counterparty's position, not the gross count. The accounting exists; netting
per participant per period does not. Which netting is correct is a real open question:
netting globally collapses a legitimate dealer chain, netting pairwise keeps it but misses
a circular one. OTC settling bilaterally on our own node is the pairwise case.

**Intraday settlement.** Settlement moves off a daily NAV onto an intraday cadence. The
decision is taken, and the whitepaper amendments are in train. It lands on the contracts
above rather than beside them: the time machinery today is the attestation freshness window
and the execution deadline, and intraday settlement is those tightening plus a NAV fixing
per window.

**Reserve-backed instruments as collateral.** OpenZeppelin's funded lending RI contemplates
vaults that are "multiply attested". A token whose supply cap is a ledger invariant and
whose reserves carry an independent attestor is that collateral. It needs no new contracts
from us — only the public aggregate this grant funds, which is what a lending protocol
would read to price a haircut.

**Further single-metal instruments.** Each additional metal is a configuration entry, an
attestation and a mint. That is business work, not protocol work, which is why it is not a
milestone here.

---

## Milestones and Deliverables

Funding is split **$240,000 build, $20,000 adoption** — 92% of the request is development,
documentation and audit, gated on work we deliver. One adoption milestone carries a
payment; the other two are commitments with no money attached, because the Fund's merged
proposals almost never pay on third-party adoption. We should not price a milestone we
cannot cause.

```
  BUILD  $240,000 / 3,184,000 CC             ADOPTION  $20,000 / 265,000 CC
  ┌──────────┬──────────────┬──────────┐     ┌──────────┬──────────┬──────────┐
  │ B1 spec  │ B2 implement │ B3 audit │     │ A1 third │ A2 venue │ A3 sus-  │
  │ + review │ + TestNet    │ + MainNet│     │ party    │ listing  │ tained   │
  │ 3 wks    │ 14 wks       │ 6 wks    │     │ deploy   │ (unpaid) │ (unpaid) │
  │ $20K     │ $125K        │ $80K     │     │ $20K     │   —      │   —      │
  │ 205K CC  │ 1,284K CC    │ 821K CC  │     │ 205K CC  │   —      │   —      │
  └──────────┴──────────────┴──────────┘     └──────────┴──────────┴──────────┘
  Wk 1     3  Wk 4       17  Wk 18    23     after B2    after B3   B3 + 8 wks
```

Target start on approval; the build track completes ~23 weeks later. Adoption milestones
have no fixed date: they are claimed when the evidence exists, and expire 12 months after
B3 acceptance if it does not.

### Delivered already, at our own cost — **$0 requested**

Two items are complete and are **not milestones in this request**: the full redemption and
settlement path, and the supply cap as a ledger invariant. §2 describes both.

The Foundation has authorized retroactive payment in other grants — Digital Asset's OSS
validator, indexer and PQS proposal carries a clause for milestones whose Definition of
Done was met before the effective date. **We are not invoking it.** These two items are
done, they are ours, and they stay co-investment. The $95,000 they were priced at as
planned work is withdrawn from the request rather than claimed, so the
committee funds only work that has not happened yet and that it can check at acceptance.

### Build track — $240,000 / 3,184,000 CC

**B1 — Specification published (3 weeks, $15,000 / 199,000 CC)**

- Public specification for all six modules and the settlement, oracle and attestation
  interfaces, written against the contracts as deployed rather than as intended. This is
  the document A1 depends on: an unrelated issuer cannot deploy unaided without it.
- Submitted to the Token Standards and Decentralized Attestor Pools SIGs and opened for
  public comment, with every response answered in the repository.

  *Again scoped to what we control.* We commit to publishing, submitting and answering —
  not to how many ecosystem participants engage, which is not ours to promise. Responses
  received and our answers to them are the record.

**B2 — Extension: other issuers, diverse custodians, OTC (14 weeks, $185,000 / 2,454,000 CC)**

- N-of-M signer sets with on-ledger rotation and configurable approval policy, replacing
  the fixed issuer/reserve-holder pair.
- Provider-agnostic attestation interface and multi-attestor consensus, so an issuer can
  name several attestors and an assurance firm alongside an oracle feed.
- Allocations against DA's `splice-api-token-allocation-*-v2` interfaces, with the existing
  redemption path switched to settle against an allocation. This is the settlement leg that
  OTC and any venue listing both depend on.
- **Multi-custodian reserves:** per-custodian attestation, the supply cap computed against
  the aggregate, and freshness enforced per custodian, with tests covering a stale
  custodian neither blocking issuance against the others nor dropping out of the cap.
  **The item with no equivalent on Canton today.**
- **Bilateral OTC settlement:** quote-and-acceptance templates with a request / accept /
  expire lifecycle, settling against an allocation. **This is what lets large orders
  trade.** A block that would move the price on a venue order book is agreed privately
  between two parties on size and price, then delivery and payment settle in a single
  transaction, which is how commodity blocks are dealt today.
- Infrastructure for both networks through the grant period, **at our own cost**.

  *The deliverable is scoped to what we control.* Atomic DvP additionally requires the
  settlement asset's registry to implement allocations, which is not ours to build. The
  milestone is met when the issuer-side path is complete and demonstrated end-to-end on
  TestNet against an allocation-implementing settlement asset. If no counterparty registry
  implements allocations inside the grant period, the deliverable is the templates plus that
  demonstration against an allocation-implementing test asset — **not** a claim that
  production OTC is live. We would rather state the dependency now than discover it at
  acceptance.
- Public aggregate live on TestNet **on-ledger at broad visibility**, with the holder table
  demonstrably absent.
- Reference integration against a RedStone CAPS root capsule for NAV.
- Both reference shapes completing full mint and redeem cycles against USDCx on TestNet.
- Tests extended to signer rotation, multi-attestor disagreement, allocation-settled
  redemption and aggregate correctness, each tested to the same standard as the rest.
- Documentation sufficient for a third-party issuer to deploy without our assistance.

**B3 — Audit and MainNet (6 weeks, $40,000 / 531,000 CC)**

- Independent security audit of **the contracts that can move value or change supply** —
  the mint and redeem controller, the redemption path, the supply cap and the OTC and
  allocation settlement templates. Findings and fixes published, no unresolved critical or
  high findings. The read-only interfaces are out of scope because they hold no key and
  exercise no choice; assets move only by signed ledger transaction.
- MainNet deployment of the reference instruments against live custody, price feeds and
  attestation.
- Public reserve and collateralization view live on MainNet data.
- Contribution guide, issue templates, security contact and the maintenance commitments
  published in the repository.

### Adoption track — $20,000 / 265,000 CC

**Only A1 carries a payment.** The Fund's own merged proposals almost never pay on
third-party adoption. The two that do — Unlockit's external adoption milestone and
RedStone's CAPS production-usage milestone — keep it small beside a development-funded
core. A2 and A3 are commitments with no money attached.

Each milestone can be evidenced **any one of three ways**, so it can be met without
publishing holder positions or confidential custody terms: **(a)** verifiable MainNet
transaction hashes or public repository evidence; **(b)** a formal Letter of Dependency
submitted privately to the committee by the adopting party; or **(c)** a joint public
announcement.

**A1 — Independent third-party deployment ($20,000 / 265,000 CC).** An issuer with no
commercial relationship to Hawkrel or ARU deploys a new instrument from the public
documentation, unaided, on TestNet or MainNet. This is the milestone that proves the Public
Good claim; it is deliberately the one we cannot satisfy ourselves, and it is the only
adoption outcome we ask to be paid for.

**A2 — Venue listing or integration (no payment requested).** At least one Canton venue
lists or integrates an instrument issued with these contracts, with the attestation checked
as part of its acceptance path rather than trusted out of band. Reported to the committee
as evidence that the work is in service; **no funds attach**.

**A3 — Sustained usage (no payment requested).** Twelve consecutive weeks with at least two
distinct issuers or venues transacting, a minimum of 200 settled batch or transfer events,
and a continuously maintained attestation and published aggregate throughout — the
infrastructure in service, not demonstrated once.

---

## Acceptance Criteria

The Tech & Ops Committee will evaluate completion on:

- Specification published, submitted to both named SIGs and opened for public comment,
  with every response received answered in the repository (B1).
- Supply governed by **N-of-M signers with on-ledger rotation**, and reserves attested by
  **more than one attestor**, with disagreement refused rather than resolved in the
  issuer's favour (B2). *The ledger invariant capping supply against attested reserves is
  already in force and is not a criterion for this grant — see §2.*
- Both reference shapes complete mint and redeem cycles on TestNet **settling against an
  allocation rather than a direct transfer** (B2), and are live on MainNet (B3).
- Public aggregates readable by any observer **on-ledger at broad visibility**, containing
  reserves, supply and coverage, and verifiably containing no holder-level data (B2, B3).
- An independent issuer deploys a new instrument from the documentation unaided, evidenced
  by a party independent of Hawkrel (A1).
- At least one Canton venue lists or integrates an instrument, with attestation checked in
  its acceptance path (A2) — **reported, not gating**: no payment attaches to it, so it
  should not hold final acceptance either.
- Independent audit completed with no unresolved critical or high findings (B3).
- **Repository public under Apache 2.0 with its full commit history (B3)**, which also
  makes the already-delivered core described in §2 checkable after the fact.

---

## Funding

**Total scope value: $260,000 USD**, fixed at submission so the committee can assess the
scope against a stable reference rather than a moving token price. The CC amounts are
derived from it, not the other way round.

**Our contribution is the system that already exists; the grant funds the work that does
not.** The core contracts, the full issue-and-redeem path, the supply cap, the registry,
the operator view, the economic-event derivation and three validators were built and are
operated at our own cost. Priced as planned work those build items came to **$95,000**, and
**no retroactive payment is sought for any of them** — a committee approving this is
extending a working deployment rather than funding one from zero.

**Nothing further is carved out of the request.** Every net-new line is in it, because every
net-new line is reusable by any issuer once the repository publishes at B3. Infrastructure
for both networks through the grant period stays ours, two of the three adoption milestones
carry no payment, and the development lines are priced below the Fund's own per-FTE
comparable — see Basis.

**Reserves sit with several custodians, and nothing on Canton can tell them apart.**
A single custodian is the exception in this asset class, not the rule: allocated metal sits
across several warehouses, treasuries across several agents. A design that cannot tell one
custodian's holding from another's therefore does not match how reserves are held. It is
unsolved on Canton today, and unavoidable for any issuer whose reserves sit in more than
one place.

**Development Fund request: 3,449,000 CC** — $240,000 build, $20,000 adoption. **92% of it
is development, documentation and audit**, gated on work we deliver rather than on a third
party's decision. Converted at **$0.0754/CC**, the rate on 2026-12-03. The USD scope value is fixed and the
CC figures are derived from it, so they are restated if the rate has moved at submission.

**Basis.** The build track is costed bottom-up from the lines below, on the per-FTE basis
RedStone states for CAPS: 9,850,000 CC for 9 FTE over 6 months, at their $0.1160 baseline,
is **$21,159 per FTE-month**. **2.1 FTE of Daml and backend engineering across the 23-week
build track** implies about **$235,000**. The development lines here total **$200,000**, so
the engineering is priced roughly **$35,000 under the Fund's own comparable** and we absorb
the difference. The rest of the ask is the audit and the specification.

For calibration: Kaiko's Data Standard was approved at 900,000 CC for a specification, with
no audit, no MainNet deployment and no redemption path. At the upper end, DA's Token
Standard V2 is 12,000,000 CC and RedStone's CAPS 15,775,000 CC. At 3,449,000 CC this sits
near the lower band while carrying a full audit, a MainNet deployment and a working
redemption path.

On the audit specifically: the Fund has funded security review directly and at scale. DA's
*Security Reviews of Core Canton Network Components* is 6,420,000 CC to DA plus a budget of
up to 3,850,000 CC for eleven third-party auditors, with payment released per milestone
**on completion of the audit and remediation of all high-severity findings** — the same
condition B3 is written against. At 531,000 CC, ours is about **one and a half** of that
proposal's eleven third-party audit budgets.

### Cost breakdown

Every line is funded in full, and the milestones map onto them directly: **B1** is the
specification line, **B2** the six extension lines, **B3** the audit. Milestone amounts are
gates on cumulative progress rather than per-item reimbursements.

| Item | Amount | What it makes possible |
|---|---:|---|
| Independent security audit of the value-moving contracts, findings and fixes published | $40,000 | Redemption and OTC both move value out of the reserve. Nothing a lender or venue relies on should rest on our own testing |
| Daml: bilateral OTC — quote/acceptance templates, allocation-settled | $60,000 | **Size.** A large order cannot cross a thin order book without moving the price against itself, so blocks are dealt bilaterally: two parties agree quantity and price privately, then delivery and payment settle in a single transaction. This is how commodity volume actually trades, and without it a tokenized reserve is retail-only |
| Daml: allocations against `splice-api-token-allocation-*-v2` | $25,000 | The settlement leg that OTC and any venue listing both run on, built to the published interface rather than a private path, so a counterparty's registry can meet it |
| Daml: multi-custodian reserves — per-custodian attestation, aggregate cap | $40,000 | Reserves in this asset class sit across several warehouses. Without per-custodian attestation the ledger cannot tell one holding from another, and a single stale custodian stalls issuance against all of them |
| Daml: N-of-M signer governance and on-ledger rotation | $20,000 | A fixed pair of signers is a single point of failure that cannot be changed without redeploying. Any issuer with more than two principals, or one whose custodian resigns, needs this before it can go live |
| On-ledger public aggregate at broad visibility (RFP-11) | $20,000 | An aggregate served from our own host is our own assertion. On-ledger it is the attestor's, and a counterparty can check coverage without asking us for anything |
| Oracle and attestation interfaces — CAPS integration, multi-attestor consensus | $20,000 | Lets an issuer name its own attestors and price source instead of inheriting ours — the seam every further asset class attaches at, equities and credit pools included |
| Specification, documentation, conformance tests, SIG and community review | $15,000 | What makes a third party able to deploy unaided, which is the only thing A1 is accepted against |
| **Total** | **$240,000** | |

Infrastructure is **not** a line here. The co-investment table already commits to running
both validators at our own cost through the grant period, and billing $5,000 on top would
count it twice.

**The audit is scoped to the code that moves value, which is why it is $40,000 and not
more.** A full-package review would cost roughly twice that. The paths that can move value
or change supply are the ones a lender or venue actually relies on, and they are what the
fee covers; the read-only interfaces hold no key, so auditing them buys assurance nobody
needs. It is also the one line our own engineering cannot absorb — everything else can take
more of our time, and an audit cannot. For scale, Hacken's own Dev Fund proposal prices its
entire product build at $125,000.

Adoption track, $20,000: a single milestone, A1, paid against the evidence described above
once an unrelated issuer has deployed from the documentation. A2 and A3 are reported but
carry no payment.

Delivered before approval, $0: the redemption path and the supply cap are done and are
not priced into this request at all. **No retroactive payment is sought**, although the
Foundation has authorized it elsewhere.

**Total: $260,000 / 3,449,000 CC** — 3,184,000 (build) + 265,000 (adoption). Every dollar
in it funds work that has not been done yet, and 92% of it is gated on our own delivery
rather than on someone else's decision.

### Co-investment

The Fund expects an applicant to share the cost rather than transfer it. Hawkrel's
contribution is not a promise; much of it is already spent.

| Hawkrel co-investment | Form |
|---|---|
| Core contracts, registry service, operator view and test suites | Built at own cost |
| The full issue-and-redeem path, and the supply cap | Built at own cost. Priced at $95,000 as planned work and **not claimed retroactively** |
| **Engineering priced below the Fund's own comparable** | The development lines total $200,000 where the per-FTE basis cited above implies about $235,000 |
| **Venue listing (A2) and sustained usage (A3)** | Delivered and reported as milestones with **no payment requested** |
| Economic-event derivation, the marker rule and its public evidence page | Built at own cost; the generic half offered upstream |
| DevNet validator (since 2026-07) and TestNet validator (since 2026-09) | Operated at own cost, including through the grant period — **no infrastructure line is billed** |
| MainNet validator and the CIP-0116 featured-issuer lock | Own capital and financing; **not requested from the Fund** |
| Custody, assurance, compliance, index methodology, business development | Funded entirely separately |
| Maintenance for 24 months after final acceptance | Committed above |

The Fund is asked to fund only the open-source deliverables in §2's net-new column. It is
not asked to fund ARU's product, its reserves, its validators or its listing economics.

### Volatility stipulation

The build track is under 6 months. Should it extend beyond 6 months because of
Committee-requested scope changes, remaining milestones are renegotiated against the fixed
USD scope value. Adoption milestones, which have no fixed date by design, are denominated
against the same fixed reference.

---

## Co-Marketing

Upon release, the implementing entity will collaborate with the Foundation on:

- Joint announcement of open issuance infrastructure for physically backed assets on
  Canton.
- Technical blog post on attestation-capped minting and on publishing a verifiable
  aggregate without disclosing holder positions.
- Developer case study: deploying a new commodity instrument from the repository.
- Demo at a Canton ecosystem call or event, together with the listing venue.

---

## Motivation

**Demonstrated venue demand, on the public record.** Temple Digital Group launched spot
tokenized gold and silver on Canton in July 2026. Commenting on this proposal on
2026-09-01, Temple stated they would *"plan to list tokenized spot commodity assets issued
by ARU"* ([PR #87](https://github.com/canton-foundation/canton-dev-fund/pull/87)). Their
requirement is that tokens are minted only against fully allocated metal — which is the
attestation-capped mint, and the reason the asset class on an attestation is enforced
rather than advisory.

**Who benefits.** Any issuer of custody-backed assets on Canton — metals first, and with
the same interface any physically held RWA. Any venue, lender or counterparty that must
verify backing before accepting such a token, because the check becomes a contract
reference in the same transaction rather than a bilateral diligence exercise. And a funded
Canton security product whose Proof of Reserves Monitor is contingent on these attestations
existing on-ledger.

**Network activity.** Each deployment generates recurring on-ledger activity: batch
settlements, NAV updates, attestations, aggregate publications and AP flows. Attestation
and aggregate publication continue whether or not the instrument trades.

**Collateral diversification.** Commodity tokens settling atomically against USDCx extend
Canton's collateral universe beyond financial instruments, and give the DeFi reference
implementations the Fund is backing a non-financial collateral type to work with.

---

## Rationale

**Why Daml-native, not bridged?** A bridged ERC-20 cannot compose atomically with Canton
settlement assets, cannot reference Canton-side attestations in the same transaction, and
does not inherit Canton's privacy model. ARU's EVM token continues to exist separately;
this builds the Canton-native issuance path.

**Why extend CIP-56 rather than define a new standard?** The token is plain CIP-56, so it
works with existing wallets and venues, and the standard's own V2 work is DA's grant. The
new work is the issuance, redemption and attestation layer around it, which CIP-56
intentionally does not define.

**Why a batch window with multi-party approval?** Physical assets do not settle instantly,
and attestation data can be stale or wrong. A batch gives operators time to cross-check
custody confirmations before supply changes, and makes "do nothing" the safe default
without a pause switch or an admin key.

**Why separate the attestor from the issuer?** Because RFP-11 is right that an issuer's own
aggregate may not be trusted. The attestor signs what is held and cannot mint. The issuer
approves value and cannot move reserves. The reserve holder executes and cannot execute
unapproved. An aggregate signed by a party with no incentive to overstate it is worth more
than the same number published by the issuer.

**Why two reference shapes?** A single-metal token and a basket exercise different
configuration paths. Building both is what prevents the contracts being shaped around one
issuer — and it is already done, which is why the asset-agnostic claim is evidence rather
than intention.

**A flaw in our own code, published before it was fixed.** The mint guard compared against
a supply figure the issuer asserted rather than one the ledger derived, so an understated
figure would over-mint. We disclosed it because a reviewer who finds a flaw like that after
approval has reason to doubt everything else. The supply cap has since closed it, and the
line item that would have funded the fix is gone from the request.

**Alternatives considered.** *Specification only* — rejected; venues need deployable,
audited code, and a specification would not have surfaced the V1/V2 conformance details or
the supply gap. *Gold-only token* — rejected; spot gold already trades on Canton, and
demand is for other metals and baskets. *Automated real-time minting* — rejected; it
creates a gap between issuance and physical allocation. *Admin-key issuer* — rejected;
single-key minting is the main failure mode for reserve-backed tokens. *Waiting for
OpenZeppelin's library* — rejected as a blocker, adopted as a dependency; none of it
addresses custody attestation, which is the half nobody else is building.
