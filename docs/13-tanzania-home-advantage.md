# 13. Tanzania home advantage

Built in Tanzania, by Tanzanians. This doc says where that is a real advantage, where it is
not, and how to use it without breaking a rule.

## 13.1 The advantage, in one line

We have the market knowledge, the local trust, the language, and the regulator relationships
that a foreign team cannot rent. That is a real moat for **distribution and licensing**.

It is **not** a licence to run a USDC product for Tanzanian retail investors today. The law
does not allow that yet. Sections 13.3 and 13.4 cover this.

## 13.2 The numbers that make the case

All from Bank of Tanzania, CMSA, World Bank and IFAD sources. See 13.10.

| Fact | Value | Why it matters to us |
| --- | --- | --- |
| Active mobile money accounts | **75.8 million** (2025) | The payout rail already exists in every pocket |
| Mobile money agents | **2.0 million** | Cash in and cash out reaches villages |
| Telecom subscriptions | **106.9 million** | More SIMs than people |
| National ID coverage | **21.2M IDs, ~81% of adults** | Digital KYC is possible at scale |
| Capital market investors | **2.18 million** (2025), up from 1.06M | The retail investor base doubled in a year |
| Mobile money transaction value | TZS 177 trillion (2024/25) | Massive flow, mostly not invested |
| Diaspora remittances | **~$1.12B in 2024**, ~1.4% of GDP | Money that wants a home, not just a wallet |
| Cost to send a remittance | **8.8% of the amount** (2023) | A cheaper path is a real product |
| Formal credit use by MSMEs | **5%** | Almost nobody can borrow. Equity is the door. |
| Licensed e-money issuers | 6 (M-Pesa, Tigo Pesa, Airtel Money, Halopesa, T-Pesa, AzamPesa) | Pick partners, not a single monopoly |

The story writes itself: **75 million wallets, 2 million investors, and almost no way to own
a piece of a building.**

## 13.3 The hard part: the crypto rule

Read this before any deck.

| Question | Answer today |
| --- | --- |
| Is crypto legal tender in Tanzania? | **No.** The shilling is the only legal tender. |
| Is crypto banned? | **Not legally prohibited**, but not licensed or recognised. |
| Can a payment provider touch it? | **No.** BOT restricts payment system providers from crypto issuance, distribution and settlement. The 2015 Payment Systems Licensing Regulations are the hook. |
| Does the FX law cover it? | **No.** The Foreign Exchange Regulations 2022 do not provide for virtual currencies. |
| Is there a VASP licence? | **Not yet.** No licensing regime is in force. |
| Is one coming? | **Yes.** In July 2026 BOT said it finished a virtual-assets assessment and a regulatory concept, and sent it to the Ministry of Finance. |
| Is there a way to test legally? | **Yes.** The BOT Fintech Regulatory Sandbox. From 2026 the intake is continuous, and blockchain and AI are in scope. |
| Has a stablecoin been in the sandbox? | **Yes.** nTZS, a shilling stablecoin, started a 3-month pilot in May 2026. 1:1 backed, not legal tender. |
| Who is coordinating? | FIU, TRA, TCRA, CMSA, DCI, MoF, and BOT. A national risk assessment on virtual assets is done. |

What this means, in plain words:

1. **Do not sell USDC to Tanzanian retail users.** Not yet.
2. **Do not let a Tanzanian payer send USDC** through a product we run locally.
3. **Do test inside the sandbox.** That is the sanctioned door, and it is open now.
4. **Watch the Ministry of Finance.** A bill is the unlock. Our docs must be ready for it.

## 13.4 The legal structure: three doors, use them in this order

### Door A — Fiat at the edge, USDC in the back office (start here)

The Tanzanian user pays in **shillings**, through mobile money or a bank. The settlement
layer behind it is ours, and it is not visible to the user.

```text
Tanzanian investor  --TZS via M-Pesa-->  licensed PSP or bank  --fiat-->  our platform
                                                                          |
                                          offshore issuer SPV  <--USDC----+
                                                                          |
                                          share token on Arc  -----------+
```

- No Tanzanian user holds or sends crypto.
- The USDC leg sits between our platform and an **offshore** issuer entity.
- We need a partner that is licensed to collect and settle. We do not become a payment
  provider.

This door is open now. It is slower and less exciting. It is legal.

### Door B — CMSA crowdfunding licence (the real moat)

If we want to pool money from Tanzanian retail investors for property, CMSA already has a
rulebook. The **Investment-Based Crowdfunding Guidelines, 2023** cover almost exactly our
product.

Known requirements:

| Requirement | Detail |
| --- | --- |
| Entity | Company limited by shares, **incorporated in Tanzania** |
| Licence | **Required** before any offering. Operating without one is an offence. |
| Money | Investor funds in a **trust account** at an authorised custodian bank |
| Board | At least 3 directors, at least one third independent |
| People | Two certified responsible persons, with the CMSA securities course |
| Documents | AML manual, client agreement, operating rules, ICT and DR policy, investment policy |
| Retail limits | **USD 500 per issuer**, **USD 5,000 per 12 months** per retail investor |
| Issuer cap | A per-issuer raise limit applies. Read the guideline for the current figure. |
| Sophisticated | Higher limits for sophisticated, professional and institutional investors |

Why this is the moat: the licence is **local, slow, and personal**. A foreign competitor
cannot get one quickly. We can.

### Door C — BOT sandbox (the bridge to USDC)

The Fintech Regulatory Sandbox Regulations 2024 allow a fintech to test a product that the
current law does not cover, under supervision. Intake is continuous from 2026.

Our sandbox application should test exactly one thing: **a shilling-denominated rent payout
to real holders, settled on chain behind the scenes.** Not a token sale. Not a wallet for
consumers. One narrow, measurable test with a licensed partner.

Sequence: Door A now → Door C in parallel → Door B when we have volume and a track record.

## 13.5 The other Tanzania-specific rule: land

Land in Tanzania is public land held under a **right of occupancy**. There is no freehold to
sell. A token cannot give a holder a piece of land directly, and a foreigner cannot hold a
right of occupancy.

So the token must represent an interest in a **company or trust** that holds the right of
occupancy, not the land itself. That is the same wrapper as everywhere else, but here it is
not optional. Get the unit-title and SPV structure checked by Tanzanian counsel before the
first offering.

Open question: does the CMSA route need a trustee separate from the manager? The CIS rules
say the manager and the trustee must be independent. Plan for two entities.

## 13.6 How this wins the Circle grant

Circle's grant page and blog talk about real-world financial flows and dollar access. A team
that has actually lived the problem is a stronger bet than another deck from San Francisco.

Use these lines, in this order:

1. **"75 million mobile money wallets, 2 million capital market investors, and no way to own
   a building."** That is the gap, in one sentence.
2. **"We are the local team with the licence path."** CMSA route, sandbox entry, local
   counsel. Name the steps and the dates.
3. **"We settle in USDC on Arc, but the user sees shillings."** Show the compliance design as
   a strength, not a caveat.
4. **"Rent is a recurring dollar flow into a market with an 8.8% remittance cost."** That is
   the Circle value: more USDC volume, more wallets, more real use.

What not to say:

| Do not say | Say instead |
| --- | --- |
| "We bring crypto to Tanzania" | "We bring ownership to Tanzanians, and we settle in USDC" |
| "Tanzania has no crypto rules, so we are free" | "Tanzania has a sandbox and a rulebook in progress. We are working inside it." |
| "Regulation is not our problem" | "Our licence path is the moat" |
| "We will onboard 1 million users in year one" | "One licensed operator, three buildings, 500 holders" |

Circle does not take on the compliance risk. They fund the team that has a plan for it. Our
plan is the differentiator.

## 13.7 The moat, ranked by strength

| Asset | Strength | Copyable? |
| --- | --- | --- |
| CMSA licence and regulator relationship | High | Slow and local. Hard to copy. |
| Swahili-first product and support | High | Easy to copy, but only locals do it well |
| Mobile money integration and agent logic | Medium | Medium |
| Local property pipeline and manager trust | High | Not copyable from abroad |
| The code | Low | Anyone can copy it. Do not call it the moat. |
| Being first on Arc in East Africa | Medium | Time-limited. Use it for co-marketing now. |

## 13.8 Tanzanian money we can also win

Circle is not the only funder. These are local and we have an edge.

| Programme | What it gives | Fit | Watch out |
| --- | --- | --- | --- |
| **FUNGUO** (EU, UK FCDO, Finland, UNDP) | Catalytic grants and technical help for Tanzanian ventures. 88 ventures supported. Round 5 announced. | Good | Youth-led and impact framing help |
| **UNCDF PesaTech** | Catalytic investment grants for **post-revenue** fintechs, plus investor readiness | Good once we have revenue | Post-revenue only |
| **FSDT MSME Impact Grant Fund** | Non-repayable grants up to TZS 30 million | Weak | Only women- and youth-owned MSMEs in named regions |
| **COSTECH / NFAST** | Credit guarantee for Tanzanian-owned innovation startups with an MVP | Medium | Guarantee, not cash |
| **Innovation Week Tanzania** | Showcase, and new funding windows each year | Use it for visibility | Annual |

Rule: apply to Circle for the build money, and to FUNGUO or PesaTech for the local operating
cost. Do not double-fund the same milestone. Say in each application where the other money
goes.

## 13.9 Risks, and the honest answer

| Risk | Honest answer |
| --- | --- |
| The law changes against us | It is moving our way: a BOT concept is at the Ministry of Finance. Keep the fiat door open so a bad turn does not kill us. |
| A licence takes 12–18 months | Door A earns money before the licence. Start the licence file now, not later. |
| A big telco or bank copies us | They need the property pipeline and the token layer. Partner with one instead of fighting it. |
| Local investors are too small | USD 500 per issuer is a real limit. Use sophisticated and institutional investors for the first buildings. |
| FX and capital controls | Keep the USDC leg offshore. Convert at a licensed partner. |
| We look like a crypto scheme | Never market yield. Market ownership and rent. Show the licence. |

## 13.10 Sources

- BOT, National Payment Systems Annual Report 2025: https://www.bot.go.tz/Publications/Regular/Annual%20Report/en/2026060211494565.pdf
- BOT, Annual Financial Inclusion Report 2025: https://www.bot.go.tz/Publications/Regular/Annual%20Report/en/2026072316300213.pdf
- BOT, Payment Systems Annual Report 2024 (crypto posture, regulation 23(2)(d)): https://bot.go.tz/Publications/Regular/Annual%20Report/en/2025032515311662.pdf
- BOT Fintech Regulatory Sandbox Regulations 2024: https://www.bot.go.tz/Publications/Acts%2C%20Regulations%2C%20Circulars%2C%20Guidelines/Regulations/en/2024092416104214.pdf
- OECD, Africa Capital Markets Report 2026, crypto section: https://www.oecd.org/en/publications/2026/11/africa-capital-markets-report-2026_a5928b5c/full-report/developments-in-crypto-asset-and-stablecoin-markets-in-africa_a5934f7c.html
- CMSA, Investment-Based Crowdfunding Guidelines 2023: https://www.cmsa.go.tz/uploads/publications/en-1717514412-GN%20NO.%20732%20OF%202023.pdf
- CMSA, Collective Investment Schemes Regulations 2010 (real estate, REITs): https://www.cmsa.go.tz/uploads/publications/en-1576060924-REALESTATE%20RULES.pdf
- CMSA, REIT page: https://www.cmsa.go.tz/pages/reits
- Clyde & Co, REIT in Tanzania (management company, TZS 1bn): https://www.clydeco.com/en/insights/2024/05/real-estate-investment-trust-in-tanzania
- World Bank, personal remittances received, Tanzania: https://data.worldbank.org/indicator/BX.TRF.PWKR.CD.DT?locations=TZ
- UNCDF, Tanzania remittance diagnostic (8.8% cost): https://www.uncdf.org/article/8852/tanzania-crossborder-remittance-policy-diagnostic
- FUNGUO: https://funguo.org/funding
- FSDT Impact Grant Fund: https://www.fsdt.or.tz/igf
- UNCDF PesaTech: https://www.uncdf.org/article/9279/pesatech-accelerator-building-tanzanias-next-generation-of-investable-fintechs
- COSTECH credit guarantee: https://cgs.costech.or.tz/
