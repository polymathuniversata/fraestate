# 8. Compliance and legal

> This document is a working note for the product team. It is not legal advice. Every
> rule below must be confirmed by securities counsel in each market before launch.

## 8.1 The core issue

A fractional share of a building with rental income is an investment contract. In the US it
is a security. So we need:

1. A registered offering, or a valid exemption.
2. A verified investor, with evidence kept.
3. Transfer restrictions that actually work.
4. Accurate, ongoing disclosure.
5. A record of who owns what, and a way to prove it.

## 8.2 Exemption routes (US)

| Route | Who can invest | Cap | Advertising | Burden |
| --- | --- | --- | --- | --- |
| **Rule 506(b)** | Accredited, plus up to 35 non-accredited in 90 days | No cap | **No general solicitation** | Form D |
| **Rule 506(c)** | Accredited only, verified | No cap | **Yes** | Form D plus real verification |
| **Regulation A Tier 2** | Anyone, non-accredited with a 10% limit | $75M in 12 months | Yes, after SEC qualification | Offering circular, audited financials, ongoing reports |
| **Regulation CF** | Anyone, with limits | $5M in 12 months | Yes, through a funding portal | Portal, disclosures |
| **Regulation S** | Non-US persons, outside the US | None | No US marketing | Depends on the buyer's country |

Recommended start: **Rule 506(c)** for accredited investors, with a clean verification flow.
It fits a platform that markets online. Add Reg A Tier 2 when retail demand is proven, and
Reg S for non-US investors.

### 506(c) verification

The issuer must take reasonable steps. Two accepted practices:

- Review documents: tax returns, bank and brokerage statements, a letter from a lawyer or
  CPA.
- Rely on a written representation **plus** a high minimum investment. In March 2025 the SEC
  staff accepted $200,000 for an individual and $1M for an entity as a minimum that supports
  reliance.

The high-minimum shortcut does nothing for a $500 ticket. For small tickets, use a vendor
that checks documents and keeps the evidence.

Our system must store, per investor: the method used, the evidence, the date, and who
approved it. Keep it for at least the life of the investment plus the retention period.

### Filings and deadlines

- **Form D** within 15 calendar days of the first sale, then amendments.
- Blue sky filings in each state where you sell.
- Reg A: qualification before any sale, then ongoing reports.

## 8.3 Investor limits and holder caps

| Rule | Limit | Effect on our system |
| --- | --- | --- |
| 3(c)(1) fund | 100 beneficial owners | Hard cap in the compliance contract |
| 3(c)(7) fund | 2,000 qualified purchasers | Hard cap |
| 12(g) registration | 2,000 holders of record, or 500 non-accredited | Warning at 80%, block at 100% |
| Reg A non-accredited | 10% of income or net worth | Cap check in onboarding |

The contract must refuse a transfer that breaks a cap. The UI must explain it in one
sentence.

## 8.4 The legal wrapper

Typical structure:

```text
Investor
  └─ holds token (ERC-3643)
       └─ issued by  PropCo LLC  (the SPV, owns the building)
            └─ managed by  Manager LLC  (our customer)
                 └─ platform  Fraestate (SaaS, no ownership)
```

Key choices:

1. **What the token represents.** An LLC interest, a share of common stock, or an OP unit.
   Pick one and state it in the offering document.
2. **Who keeps the holder record.** The issuer can keep its own record for a Reg D offering
   that is not registered under Section 12. Reg A and Reg CF paths need a registered transfer
   agent for the holder-count exclusions. Confirm with counsel.
3. **Where the master file lives.** On chain, or off chain with the token giving notice of
   transfers. SEC staff have described both models. Get a written opinion for the one we
   use.
4. **Who is the broker-dealer.** If we take transaction-based compensation for selling
   securities, we may be a broker-dealer. Safer v1: a licensed partner is the placement
   agent, and we sell software.
5. **Property manager duties.** We do not manage property. The customer does, under its own
   agreement with the SPV.

## 8.5 AML, KYC and sanctions

| Control | Who | When |
| --- | --- | --- |
| Identity check (document plus liveness) | KYC vendor | Before wallet creation |
| Sanctions and PEP screening | Vendor, plus Circle Compliance Engine | Onboarding, and on every transfer |
| Source of funds | Vendor or manual | Above a threshold |
| Ongoing monitoring | Vendor | Continuous |
| Transaction screening | Circle Compliance Engine plus our rules | Every outbound |
| Suspicious activity report | Compliance officer | On a hit that survives review |
| Record keeping | Us | 5 years minimum, longer per state |

Because we may hold customer assets in a custodial design, check the money transmitter rules
in each state. A design where Circle or a partner holds the funds and we only sign for a
user's own wallet is materially different. Take advice before launch.

## 8.6 Disclosures the app must show

Before an investor can buy:

1. What the token is, and what it is not.
2. The exemption and the investor limits.
3. The lockup, in plain words, with a date.
4. That there may be **no market** for the shares.
5. Fees, in dollars, on the ticket size they chose.
6. The risk factors from the offering document, in short form, with a link.
7. How valuation is set, and how often.
8. Who to contact, and how to complain.

After they buy: a confirmation with shares, price, fees, tx hash, and the lockup end date.

## 8.7 Privacy

- Collect the minimum. Wallet address, identity result, and evidence reference.
- Store personal data off chain, encrypted. Never put a name on chain.
- A wallet address is personal data in the EU. Treat it that way.
- Have a deletion policy that still keeps what securities law requires.

## 8.8 Open questions for counsel

1. Is a 506(c) offering with a $500 minimum defensible with document verification only?
2. Do we need a transfer agent for our first structure?
3. Is our SaaS fee a "commission" under broker-dealer rules?
4. Does a holder-to-holder transfer need a separate exemption or filing?
5. What is the position on the token being the official record of ownership?
6. Which markets outside the US are in scope for year one? (Reg S, MiFID II and the EU DLT
   Pilot Regime all differ.)

## 8.9 Sources

- SEC exempt offerings overview: https://www.sec.gov/resources-small-businesses/exempt-offerings
- Rule 506(c): https://ecfr.gov/current/title-17/section-230.506
- Regulation A: https://ecfr.gov/current/title-17/section-230.251
- ERC-3643: https://eips.ethereum.org/EIPS/eip-3643
- Circle compliance requirements: https://developers.circle.com/wallets/compliance-requirements.md
- Circle Compliance Engine: https://developers.circle.com/wallets/compliance-engine.md
