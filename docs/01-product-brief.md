# 1. Product brief

## 1.1 What Fraestate is

Fraestate is a platform that lets a property company sell small shares of a building
to many investors, pay them rent every month, and report to them in one place.

We sell it in two ways:

1. **SaaS** — the property company (our customer) uses our platform under its own brand.
   We charge a monthly fee and a fee per active investor.
2. **AI as a service** — our agents do the work: underwriting, document review, investor
   questions, payout exceptions, and reporting. The customer pays per task or per call.
   We bill in USDC with nanopayments.

## 1.2 Who pays us

| Customer | Job to be done | What they buy |
| --- | --- | --- |
| Small and mid-size real estate fund manager | Sell shares in one building to 100–2,000 investors without building a back office | SaaS + onboarding help |
| Real estate developer | Raise money for a project from accredited investors | Offering workspace |
| Family office / syndicator | Replace spreadsheets and ACH payouts | Rent distribution engine |
| Broker-dealer or crowdfunding portal | Run many issuers on one rail | White-label, API access |
| Investor (end user) | Buy, hold, track and sell a share | Free app, we earn from the platform fee |

## 1.3 The problem we remove

Today a small syndicator does this by hand:

- Collects subscriptions by wire and PDF.
- Runs KYC and accreditation in email.
- Keeps the cap table in Excel.
- Pays rent by ACH batch, with failures and no audit trail.
- Cannot support resale.

Each of these is a place where money is lost or a compliance file is missing. We make
them one workflow, with a ledger, and with a clear audit trail.

## 1.4 Why stablecoins

- **Settlement in seconds, not days.** A subscription or a rent payout lands the same day.
- **Programmable rules.** Transfer limits, lockups and investor caps live in the token,
  not in a PDF.
- **Lower cost per payout.** A payout costs cents, so a $4 monthly rent payment is viable.
- **One rail for many countries.** USDC is the same asset on every chain we use.
- **Global investors.** No correspondent bank in the middle.

## 1.5 Why Circle

Circle gives us regulated USDC, custody-free key management, audited contract templates,
and a fiat on and off ramp. We integrate APIs instead of building a custody stack, a
signing service, a bridge, and a token standard. That removes 6 to 9 months of work and
most of the security risk.

## 1.6 Pricing model (draft)

| Line | Price | Notes |
| --- | --- | --- |
| Platform fee | $1,500–$6,000 / month | By assets under administration |
| Per investor | $2 / month | Active holder only |
| Raising fee | 0.5–1.5% of raised capital | Paid by the issuer, not the investor |
| Distribution fee | 15–25 bps of rent paid out | Covers chain costs |
| AI tasks | $0.05–$2.00 per task | Metered, paid in USDC |
| AI subscription | $99–$999 / month | Included task quota |

Open question: do we take a share of the secondary market spread, or a flat fee per trade?

## 1.7 Non-goals for v1

- We do not become a broker-dealer.
- We do not hold customer fiat. Circle Mint and a partner bank do that.
- We do not list on a public exchange.
- We do not support short selling, margin or lending against shares.
- We do not do property management. We take data from the manager.

## 1.8 What "done" looks like for v1

1. An issuer signs up, passes KYB, and creates an offering.
2. An investor passes KYC and accreditation, funds with USDC or by wire, and gets shares.
3. The ledger shows the exact ownership at any block.
4. Rent arrives, and every holder is paid in one batch, with a receipt.
5. A holder can request an exit inside the rules of the offering.
6. The AI agent answers "what is my yield" and "when is the next payout" from real data.
7. An auditor can rebuild every number from the ledger.

## 1.9 Risks we track

| Risk | Effect | Our move |
| --- | --- | --- |
| Securities law changes | Offering model breaks | Keep the offering logic in configuration, not in code |
| Key compromise | Loss of funds | Circle MPC, no raw keys, policy engine on our side |
| Sanctions hit on an investor | Frozen transfer, report | Compliance Engine plus manual review |
| Chain congestion or outage | Payouts late | Gateway unified balance, retry queue |
| Token secondary market illiquidity | Investors cannot exit | Honest disclosures, redemption windows |
| Smart contract bug | Loss of trust | Audited templates first, custom code only when needed |
