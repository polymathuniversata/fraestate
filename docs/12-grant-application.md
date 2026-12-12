# 12. Grant application — draft answers

This is the paste-ready draft for the Circle Developer Grants form
(https://circle.questbook.app/).

The order matters. Every answer starts with the owner and the 10,000 shillings, then explains
why the money rail is USDC on Arc. See [11. Grant strategy](11-grant-strategy.md) §11.5.

Placeholders are in `[BRACKETS]`. Fill them before submit. Keep answers short. A reviewer
reads many.

## 12.1 The basics

| Field | Answer |
| --- | --- |
| Project name | Fraestate |
| One line | Own a real part of a Dar es Salaam flat from 10,000 shillings, with rent paid in USDC on Arc. |
| Website | https://fraestate-dashboard-hobuzq.freebuff.site |
| Category | Treasury management; Agentic economic activity |
| Stage | Testnet demo live, mainnet within the grant |
| Amount requested | **$20,000 USDC** |
| Chain | Arc |
| Repo | `[GITHUB URL]` |
| Demo video | `[VIDEO URL]` |

## 12.2 Describe your project

> A two-bedroom flat in Sinza, Dar es Salaam asks about 200 million shillings. A teacher, a
> nurse or a driver will never own one. They rent their whole life and the money is gone.
>
> Fraestate divides one real flat into 20,000 units of 10,000 shillings. A person buys one
> unit from a phone, pays with mobile money, and becomes an owner. The flat rents for about
> 1.2 million shillings a month, so each unit earns 60 shillings a month. Every month that
> rent is split by units held and paid to every owner in one run. Each owner gets a receipt
> and can check the same public page as everyone else.
>
> The money rail is USDC on Arc. A rent payment of a few hundred shillings is only possible
> if the transfer costs a fraction of a cent and settles in under a second. That is why the
> product needs Arc, and why Arc is the only chain in the core flow.
>
> We earn a fee per payout and a monthly platform fee from the property partner.

## 12.3 What problem does it solve?

> Three problems, in the owner's words:
>
> 1. **"I cannot buy a flat."** The smallest real ticket today is a whole flat or a plot.
>    10,000 shillings is a ticket a normal person can pay this month.
> 2. **"My rent money disappears."** Rent is a cost, never an asset. As an owner, the same
>    monthly money becomes income.
> 3. **"I cannot check anything."** Owners get a public page: units, rent, the split, and a
>    link to each payment on chain. Nobody has to trust a spreadsheet.
>
> For the property partner, the problem is the payout. Paying 500 owners by bank transfer
> costs more than some of the payments. One USDC transfer on Arc costs a fraction of a cent,
> so small owners and small rent lines become possible.

## 12.4 What is live today?

> All on Arc Testnet, with real Circle wallets and real transactions:
>
> - A developer-controlled wallet set with six wallets: one issuer and five owners.
> - A unit token deployed with Circle Contracts: `0xc7a69086a1ae3f41c1071a311d50fb459aa5e352`
> - Five purchases of one unit each. Each owner pays 3.85 USDC, which is 10,000 TZS at the
>   demo rate of 2,600 TZS per USDC. The unit is minted to the owner's wallet.
> - One rent run: 300 TZS split by units held, one payout per owner, a receipt per owner.
> - A public page, no login: https://fraestate-dashboard-hobuzq.freebuff.site
>
> Not live yet: mainnet, mobile money, KYC, a signed building, and secondary transfers. The
> demo token is Circle's ERC-1155 template. It has no transfer rules and it is not a share.

Never write "we will build." Circle checks whether it runs.

## 12.5 How do you use Arc and Circle products?

> | Job | Product | How |
> | --- | --- | --- |
> | Owner wallet | Circle Wallets, user-controlled, SCA | Phone login, passkey approval, gas sponsored by Gas Station (milestone 1) |
> | Issuer and rent wallet | Circle Wallets, developer-controlled | Payouts from the server, entity secret in a KMS (live on testnet) |
> | Unit token | Circle Contracts | Deployed from the ERC-1155 template now; ERC-3643 for a real unit |
> | Rent reserve | Gateway | One USDC balance, spendable on Arc in under 500 ms (milestone 2) |
> | Money in from another chain or the diaspora | CCTP V2 | Burn and mint to Arc |
> | Screening | Compliance Engine | Every outbound payment screened before submission |
> | Agent tasks | Agent wallets + Gateway Nanopayments | The underwriting agent pays per data call over x402 (milestone 3) |
>
> Arc is the settlement layer for the whole flow: the ownership record, the purchase, and
> every rent payment. It is not a side chain for us.

## 12.6 Why Arc specifically?

> Three reasons, in order:
>
> 1. **USDC is the gas token.** An owner never buys a second asset. A person receiving 500
>    shillings of rent must not need ETH to receive it.
> 2. **Sub-second finality.** A rent run must finish and be provable the same minute.
> 3. **Stable, tiny fees.** Our model is many small payments. On a card or a wire rail, a
>    500 shilling rent line costs more than it pays.
>
> Arc also fits the asset: the design is stablecoin-native, and Contracts, Gateway and CCTP
> are already joined up.

## 12.7 Traction

> `[Pick what is true. Delete the rest.]`
>
> On Arc Testnet, with demo money:
>
> - 6 wallets, 5 owners, 5 completed purchases of one unit each.
> - 19.25 USDC (50,000 TZS) moved through the purchase flow.
> - One rent run paid 5 owners, 300 TZS in total, with a receipt per owner.
> - A public page with live balances: https://fraestate-dashboard-hobuzq.freebuff.site
> - Pilot: a letter of intent from `[Property manager]`, with `[N]` units and `[N]` owners
>   planned.
>
> Real money, real owners and a signed building are milestone 1. We have no revenue yet.

## 12.8 Proposed milestones

| # | Milestone | Deliverable | Amount |
| --- | --- | --- | --- |
| 1 | Buy a unit from a phone | 10 purchases from 10 owners, verified token, mobile money in, public page, 3-minute video | $6,000 |
| 2 | Rent to every owner | One payout run to 20+ owners with per-owner receipts, Gateway reserve, reconciliation page, failure runbook | $7,000 |
| 3 | Agents that earn their keep | x402 paid underwriting route, agent wallet with a spend cap, 3 external testers, nanopayment report | $7,000 |

Each milestone is checkable from a URL. No milestone depends on a promise.

## 12.9 How will this grow USDC use on Arc?

> Every flat we onboard creates a monthly USDC flow, not a one-time sale:
>
> - Rent arrives as USDC and sits in a Gateway balance until payout day. That is float.
> - Each payout is one transfer per owner. A 500-owner flat is 500 USDC transfers a month,
>   every month.
> - Each owner is a new wallet, often a first-time stablecoin user, who now holds and
>   receives USDC.
> - Every owner tells family abroad. The diaspora can own a piece of home and receive rent
>   in USDC, instead of paying 8.8% to send money.
>
> Our target for the grant period: `[N]` flats live, `[N]` owners, `[TZS]` rent paid per
> month, `[N]` payouts completed.

## 12.10 Team

> `[Name]` — `[role]`. Shipped `[thing]`, `[link]`.
> `[Name]` — `[role]`. `[N]` years in `[real estate operations / payments / security]`.
>
> What makes us fit: we are in Dar es Salaam, we know the buildings and the agents, and we
> have run the manual version of this process. We know where the money gets lost: the
> unmatched mobile money payment, the failed bank line, the rent ledger that does not agree
> with the bank.

Replace titles with shipped things.

## 12.11 Compliance position

Be direct. Circle says projects may serve regulated use cases, and the builder owns
compliance. Do not hide it, do not overclaim.

> A unit in a building is an investment. We treat it that way.
>
> - The first flat is in Tanzania, sold under the CMSA investment-based crowdfunding route.
>   Our application step is `[status]`, and counsel is `[engaged / in discussion]`.
> - While the Tanzanian virtual-asset rule is still in progress, no Tanzanian retail user
>   holds or sends crypto. Money enters and leaves in shillings through a licensed payment
>   provider. USDC settles behind the scenes, on an offshore issuer entity.
> - A real unit token is ERC-3643: identity claims, country, lockup and holder caps are
>   enforced in `transfer`, not in a document.
> - KYC runs through `[vendor]`, with evidence retained.
> - Every outbound payment is screened. A match blocks the payment.
> - If we take investors outside Tanzania, that offering uses Rule 506(c) or the local
>   equivalent, and counsel signs off first.
>
> We are not asking Circle to take on this risk. We are showing that we have a plan for it,
> and that the plan is local.

## 12.12 Risks and how we handle them

| Risk | Handle |
| --- | --- |
| Property, title and rent fraud | One partner, one building, title checked by counsel, rent paid into a controlled account |
| A person cannot afford the ticket | Start at 10,000 TZS. Never sell with credit. No promised return |
| A payout run fails partway | Per-line retry, no double payment, an invariant check that halts the run |
| Rent does not arrive | Reserve buffer of one month, published policy, owners told before payout day |
| Key or secret leak | Entity secret in a KMS, rotation every 90 days, two-person approval, kill switch |
| An agent is tricked into a bad payment | Agents cannot sign. Amount caps in code. Allowlist. Human approval for new recipients |
| Dependency on Circle | We keep the ledger, the owners and the workflow. Circle is the rail, not the product |

## 12.13 What happens after the grant

> Three months after the last milestone:
>
> - `[N]` flats live on Arc mainnet, `[N]` owners, `[TZS]` rent paid per month.
> - Revenue from the platform fee and the per-payout fee. The grant is seed, not a subsidy.
> - A second application for a larger round, and a deck to the Arc Builders Fund for equity.

Circle says they weight "a credible path to financial independence above continued reliance
on grants." Say this out loud.

## 12.14 Tanzania answers (use when the form asks about market, team or location)

> We build in Dar es Salaam, for Tanzania first.
>
> The gap is plain: 75.8 million active mobile money accounts, 2.18 million capital market
> investors, and almost no way for a normal person to own part of a building. A flat in Sinza
> is out of reach. 10,000 shillings is not.
>
> We are the local team with the licence path. Our route is the CMSA investment-based
> crowdfunding licence, with a parallel application to the Bank of Tanzania Fintech
> Regulatory Sandbox. Both are local, slow and personal. That is why a foreign team cannot
> copy this quickly.
>
> On the technology: users see shillings. Settlement is USDC on Arc, behind the scenes, with
> an offshore issuer entity. No Tanzanian retail user holds or sends crypto while the
> virtual-asset rule is still in progress.
>
> Why that matters to Circle: this is a new pool of USDC demand, in a market where sending
> money home costs about 8.8% of the amount. Rent paid in USDC is a recurring flow, not a
> one-off trade.

Do not claim a licence we do not hold. Say "licence path" and list the steps.

## 12.15 Submit checklist

- [ ] Every `[BRACKET]` is filled or deleted
- [ ] The first paragraph names the owner, the flat and the 10,000 shillings
- [ ] No claim we cannot show in the product
- [ ] The live URL opens in a private window with no login
- [ ] Video is under 3 minutes and has sound
- [ ] Contract address resolves on the Arc explorer
- [ ] Ask is exactly $20,000 and matches the milestone table
- [ ] One person reads it cold, out loud, and finds no jargon
