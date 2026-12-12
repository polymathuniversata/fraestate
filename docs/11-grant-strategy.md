# 11. Grant strategy

Target: a Circle Developer Grant. Paid in USDC. Milestone based.

This doc says what we are building, how we tell the story, and how we win the grant.

## 11.1 The product, in one page

A person in Dar es Salaam cannot buy a flat. A two-bedroom flat in Sinza asks about 200
million shillings. A normal salary does not reach it, and a bank loan needs collateral the
person does not have.

So people rent forever, and the money leaves their hands.

Fraestate lets a person own a real part of a real flat:

1. We buy or co-own one building with a property partner.
2. We divide it into units. **One unit costs 10,000 TZS.** That is the smallest ticket. The
demo flat is 200 million shillings, so it has **20,000 units**.
3. A person buys one unit from a phone, pays with mobile money, and becomes an owner.
4. Rent arrives every month. We split it by units held, and pay every owner in one run. The
demo flat rents for 1,200,000 shillings a month, so one unit earns 60 shillings a month.
That is 7.2% a year before costs.
5. Every owner sees the same public page: the units, the rent, the payment, the link to the
   chain.

The owner never needs to know what a blockchain is. They see shillings in, shillings in
rent, and a record they can check.

**Why this needs a stablecoin rail.** Rent is small and repeats every month. Paying 500
owners by bank transfer costs more than the rent of some of them. On Arc, one transfer costs
a fraction of a cent, settles in under a second, and leaves a public record. The USDC moves
behind the scenes. The user sees shillings.

### Where the demo numbers come from

These are the figures we say out loud. A reviewer can check each one.

| Number | Value | Why it holds |
| --- | --- | --- |
| Flat price | **200,000,000 TZS** | Sinza sale ads ask 180m–550m ([The Africanvestor, 2026](https://theafricanvestor.com/blogs/news/dar-es-salaam-housing-prices)); Jiji Sinza, Dec 2026, has 12 ads at 170–290m and 20 at 290–480m. Sinza land is 1.8m–2.8m TZS per m², so a 100 m² flat sits near 200m. |
| Unit price | **10,000 TZS** | Our choice. 200m ÷ 10,000 = 20,000 units. |
| Rent | **1,200,000 TZS a month** | Sinza two-bedroom ads ask 400,000–1,600,000 a month ([MakaziMapya](https://makazimapya.com/en/property/2-bedrooms-apartment-for-rent-in-sinza-madukani-dar-es-salaam/7498b5bb-8949-42e4-a2af-5159f8caddb2); [Jiji](https://jiji.co.tz/sinza/houses-apartments-for-rent/2bdrm-apartment-in-sinza-for-rent-Y55J3ku8GiCXqesuCUF7Sgj.html)). |
| Rent per unit | **60 TZS a month** | 1,200,000 ÷ 20,000 units. 0.6% of the unit price. |
| Gross yield | **7.2% a year** | 14.4m rent ÷ 200m price. Numbeo gives 7.13% gross for Dar es Salaam city centre (Dec 2026); Knight Frank gives 6% (5–7% prime) for 2026. |

Say "gross". Costs come off the top before owners are paid: agent fee, repairs, vacancy,
and the platform fee. Net is lower than 7.2%.

When a real flat is signed, replace the flat price and the rent with the signed price and
the signed lease. Keep the 10,000 TZS unit. Then the unit count and the rent per unit
follow from the two signed numbers, not from us.

## 11.2 The programs we can use

| Program | What it gives | How to enter | Status |
| --- | --- | --- | --- |
| **Circle Developer Grants** | $10k–$100k USDC, paid per milestone. Co-marketing, technical help, introductions. | Portal: https://circle.questbook.app/ | Open, rolling. Cohort 2 of 2026 is open. |
| **Arc Microgrants** | 20 × 500 USDC for a small app already running on Arc mainnet | Arc House events page | Last round closed 14 Oct 2026. Watch for a new round. |
| **Arc Builders Fund** | Equity investment from Circle Ventures, plus support | Submit an investor deck: https://www.arc.io/builders-fund | "Coming soon." Use it after the grant. |
| Arc House | Hackathons, office hours, community | https://community.arc.io/ | Always on |

There is **one grant application**. There is no separate Arc grant. Put everything in it.

Note: the grants portal shows a cohort budget, but the number changes between pages and
snapshots. Do not plan around a pool size. Plan around the published award range.

## 11.3 The award is smaller than people think

From Circle's own FAQ:

- Range is **$10,000 to $100,000**.
- **Most grants land at $10,000 to $20,000.**
- **$25,000 or more** needs demonstrated traction and a wider scope.
- **$100,000** is exceptional.

So: ask for **$20,000**. A credible small ask with tight milestones beats a big ask with no
traction. We can apply again after the last milestone.

## 11.4 The three hard bars

Circle's FAQ names the minimum to submit:

1. **A working product.** Not an idea. Not a deck.
2. **A technical roadmap** that shows what Arc and Circle products do in our architecture.
3. **At least one Circle integration we can show on video.**

We now have the first one on testnet: wallets, a token, five real purchases, one rent run and
a public page. The grant work is still a build sprint, not a writing task.

## 11.5 How to tell the story

Lead with the owner, not with the chain.

**The first sentence, and the first slide:**

> "In Dar es Salaam, 10,000 shillings buys you a real part of a flat, and the rent comes to
> your phone every month."

Then the money rail:

> "We settle each subscription and each rent payment in USDC on Arc. That is what makes a
> 10,000 shilling owner possible: the transfer costs a fraction of a cent, and every payment
> is public."

Why this order: a grant reviewer funds a product that solves something real. The Circle
products are the reason it works, not the headline. Circle's own priority list is agentic
economic activity, stablecoin FX, peer-to-peer payments, treasury management, prediction
markets, lending. **Fractional ownership is not on that list.** So name their boxes too, but
second, and in their words:

| Their box | Our sentence |
| --- | --- |
| Treasury management | "Rent arrives as one USDC balance and goes out to every owner in one run, with a receipt per owner." |
| Agentic economic activity | "Our agents underwrite the flat, answer owner questions, and pay for their own data calls in USDC." |
| P2P payments and remittances | "The diaspora can own a piece of home and receive rent in USDC." |

### What not to say

| Do not say | Say instead |
| --- | --- |
| "We tokenize real estate" | "10,000 shillings buys a part of a flat in Dar es Salaam" |
| "Treasury management for RWA issuers" as the opening line | Say it second, as the reason the payout works |
| "We will be the next Fundrise" | "Here is one flat, five owners, one rent run, one public page" |
| "We need $100,000" | "We need $20,000 for three milestones" |
| "No competitor does this" | Name two, and say what we do differently |
| "Reg D 506(c) SPV" in the first paragraph | Mention compliance once, as a solved problem with a plan (doc 12.11) |

## 11.6 The build sprint — 4 weeks to a submittable product

Every item produces something a reviewer can click.

| Week | Build | Proof it exists |
| --- | --- | --- |
| 1 | Arc testnet setup. Developer-controlled wallet set. Create 5 owner wallets. Deploy Circle's ERC-1155 template as a demo unit token. | Contract address on the Arc explorer. Screenshot of wallets. |
| 2 | Subscription flow. An owner buys one unit of 10,000 TZS in USDC. We credit the unit and mint it to their wallet. | 2-minute video: payment → unit → balance, with TZS amounts. Tx hashes. |
| 3 | Rent distribution. One rent amount, split across owners by units, one payout per owner, a receipt each, and a public page. | One payout run. A public page anyone can open. |
| 4 | Agent + payment. One paid API route behind x402, paid by an agent wallet. One agent that drafts an underwriting note and pays for a data call. | A receipt from a real nanopayment. A short screen recording. |

Rules for the sprint:

1. Demo data is fine. Fake buildings, real flows. The flat is marked "demo".
2. Every screen must survive a reviewer clicking without us present.
3. Do not say "coming soon" on the demo page. Hide what is not built.
4. Record one clean video per milestone. Circle explicitly asks for a video.

## 11.7 Milestones we propose

Three milestones, $20,000 total, 90 days. Each is verifiable by a stranger.

### Milestone 1 — Buy a unit from a phone — $6,000

Ship:

- An offering page for one real Dar es Salaam flat, with the unit price, the rent history,
  the documents and the risks.
- Owner onboarding: mobile money in, Circle user-controlled wallet (SCA), Gas Station policy,
  KYC through a local vendor.
- A purchase: 10,000 TZS in, one unit minted, a receipt showing both amounts.
- The public page, with the contract address and the owner count.

Acceptance evidence:

- Unit token on Arc, verified.
- 10 completed purchases from 10 unique owners.
- A video of the full flow, under 3 minutes.
- A public dashboard URL.

### Milestone 2 — Rent to every owner — $7,000

Ship:

- A distribution run: snapshot, allocate by units, one payout per owner, per-owner receipt.
- Gateway unified balance for the rent reserve.
- Reconciliation report: token supply equals ledger units, line by line.

Acceptance evidence:

- One payout run to 20+ owners, with the transaction list.
- A public reconciliation page.
- A written runbook for a failed line.

### Milestone 3 — Agents that earn their keep — $7,000

Ship:

- A paid API route for underwriting, behind x402, settled through Gateway Nanopayments.
- One agent wallet with a daily cap, an allowlist and sanctions screening.
- Three external testers, each running at least one paid task.

Acceptance evidence:

- Nanopayment receipts, with volume and count.
- Logs of the spending policy refusing an over-limit request.
- A short case study, ready for Circle co-marketing.

### Why this shape

- It follows the owner's journey, and the owner's journey is why USDC is needed.
- Every milestone names a Circle product, so co-marketing is easy for them.
- The metrics are the ones they say they want: users, volume, wallets, integrations.

## 11.8 The metrics we report back

Circle funds things that grow USDC use. Track these from day one, in one public sheet:

| Metric | Why |
| --- | --- |
| Owners, and units sold | The product test: did a normal person buy? |
| Smallest and median ticket, in TZS | Proof that the 10,000 TZS door is real |
| USDC volume settled on Arc | The headline number |
| Rent paid per month, and per owner | Recurring utility, our strongest story |
| Average float held in USDC | Treasury value |
| Circle products live | Integration depth |
| Time from rent in to owner paid | The product's promise |

## 11.9 The evidence pack

Have these ready before we submit. A reviewer will ask.

- [ ] Live product URL, working without a login wall: https://fraestate-dashboard-hobuzq.freebuff.site
- [ ] 3-minute demo video, clear voice, no slides
- [ ] GitHub repo, public, with a real README
- [ ] Contract addresses, verified on the Arc explorer
- [ ] One signed pilot letter from a property manager (even unpaid)
- [ ] Team page with shipped work and links
- [ ] 6-month roadmap, tied to Circle products
- [ ] Our docs folder (01–10), as the architecture annex
- [ ] A one-page summary: problem, product, traction, ask, milestones

## 11.10 What could get us rejected

| Reason | Fix |
| --- | --- |
| No working product | The 4-week sprint above. This is the top risk, and testnet now covers part of it. |
| The pitch sounds like a token, not a home | Lead with the owner, the flat and the 10,000 shillings |
| Arc is a "nice to have" in our design | Make Arc the only chain in the core flow. Other chains are deposit doors only. |
| We look like a US securities product | Show the Tanzania route: one flat, local owners, the CMSA crowdfunding licence path |
| Compliance looks unresolved | Show the plan: ERC-3643 rules, KYC vendor, counsel engaged. Do not claim we are licensed. |
| Unclear milestones | Every milestone has a number and a URL |
| No team proof | Show repositories, shipped products, prior operating roles |

## 11.11 Order of operations

1. **Week 0:** stand up the Arc testnet wallet, deploy the demo token. (Done.)
2. **Weeks 1–4:** the build sprint. Record as we go.
3. **Week 4:** get one pilot letter. One friendly property manager is enough.
4. **Week 5:** submit through the portal. Ask $20,000.
5. **Weeks 6–9:** keep building. Reply fast to the review. A technical review goes better
   when the product changed since submission.
6. **After award:** ship M1 in 3 weeks, not 6. Speed is the second proof.
7. **After M3:** apply for a larger round, and send the Arc Builders Fund deck.

## 11.12 Owner list

| Task | Owner | Date |
| --- | --- | --- |
| Arc testnet + demo token | Buffy (scripts ready) | Dec 2026 |
| Subscription flow | Buffy (scripts ready, 5 testnet purchases of one unit) | Dec 2026 |
| Payout engine | Buffy (scripts ready, TZS rent run, public page) | Dec 2026 |
| x402 route + agent | | |
| Pilot letter | | |
| Application submit | | |
| Video edit | | |

Fill names in. An unowned task does not ship.

## 11.13 Sources

- Circle Grants page: https://www.circle.com/grant (awards $10k–$100k, most $10k–$20k, the 5-step process, the 6 focus areas)
- Grants portal: https://circle.questbook.app/
- First 2026 cohort announcement: https://www.circle.com/blog/announcing-the-first-circle-grant-recipients-in-2026
- Program relaunch: https://community.arc.io/home/blogs/circle-developer-grants-program-relaunches-2026-05-14
- Arc Microgrants: https://community.arc.io/public/events/arc-microgrants-f8tijfjhyq
- Arc Builders Fund: https://www.arc.io/builders-fund
