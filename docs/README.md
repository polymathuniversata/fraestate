# Fraestate docs

Fraestate is a fractional real estate platform. It is sold as SaaS and as an AI service.
This folder holds the product and engineering docs. It is the source of truth for scope,
architecture, Circle integration and compliance.

## Read in this order

| # | Doc | What it answers |
| - | --- | --- |
| 1 | [Product brief](01-product-brief.md) | Who buys it, what they get, how we earn money |
| 2 | [Architecture](02-architecture.md) | What we build, which parts Circle runs for us |
| 3 | [Circle integration map](03-circle-integration-map.md) | Which Circle product does which job |
| 4 | [Wallets and keys](04-wallets-and-keys.md) | Who holds keys, how we keep them safe |
| 5 | [Security token design](05-security-token-design.md) | How a property becomes transferable shares |
| 6 | [Money flows](06-money-flows.md) | Invest, rent, exit, fees — step by step |
| 7 | [AI layer](07-ai-layer.md) | The agent product, x402 and nanopayments |
| 8 | [Compliance and legal](08-compliance-and-legal.md) | Exemptions, KYC, SPV, disclosures |
| 9 | [Security ops and launch checklist](09-security-ops-and-launch-checklist.md) | Environments, webhooks, testnet to mainnet |
| 10 | [Glossary and sources](10-glossary-and-sources.md) | Terms, links, what we read |
| 11 | [Grant strategy](11-grant-strategy.md) | How we win Circle grant money, and what to build first |
| 12 | [Grant application](12-grant-application.md) | Draft answers for the Circle grant form |
| 13 | [Tanzania home advantage](13-tanzania-home-advantage.md) | Local market facts, the crypto rule, the licence path, local grants |
| 14 | [Testnet sprint runbook](14-testnet-sprint-runbook.md) | The week 1 commands: wallets, faucet, demo token, video shot list |
| 15 | [Circle AI skills](15-circle-ai-skills.md) | The Circle skills we build with, and the rules we adopt from them |
| 16 | [Landing page](16-landing-page.md) | The marketing home: where it lives, how it looks, how to run it |
| 17 | [Paid underwriting API](17-paid-api.md) | The Week 4 paid route: how to run it and how to test it |

## The short version

We do not build a blockchain. We build a workflow on top of Circle:

- **Circle Wallets** hold investor and treasury funds.
- **Circle Contracts** deploys the share token and the distribution contract.
- **Circle Mint** and **Circle Payments Network** move money between fiat and USDC.
- **CCTP** and **Gateway** move USDC between chains.
- **Agent Stack** and **Gateway Nanopayments** run the AI service and its billing.
- **Compliance Engine** screens transfers.

Our own code is the product: the onboarding, the offering engine, the rent
distribution ledger, the reporting, and the AI copilots.

## Rules for this folder

1. One idea per paragraph. Short sentences.
2. Every claim about Circle links to the page we read it on.
3. A decision gets a date and an owner.
4. If we are not sure, we write "Open question".
5. Before we write Circle code, we read the matching skill in doc 15.
