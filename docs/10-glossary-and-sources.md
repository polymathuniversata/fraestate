# 10. Glossary and sources

## 10.1 Terms

| Term | Plain meaning |
| --- | --- |
| **USDC** | A digital dollar issued by Circle. One USDC should equal one US dollar. |
| **EURC** | Circle's digital euro. Same idea. |
| **Wallet set** | A group of wallets under one Circle entity. Our unit of organisation. |
| **Entity secret** | The 32-byte secret that lets us sign for our own wallets. Circle does not keep it. |
| **MPC** | Multi-party computation. Key material is split, so no single party can sign alone. |
| **EOA** | A plain key-controlled account. |
| **SCA** | A smart contract account. Can batch calls and have gas sponsored. |
| **MSCA** | A modular smart contract account. A modular wallet with passkeys. |
| **Gas** | The fee a chain charges to run a transaction. On Arc you pay it in USDC. |
| **Gas Station** | Circle product that pays gas for our users, billed to our card. |
| **Paymaster** | A contract that lets a user pay gas in USDC instead of a native token. |
| **CCTP** | Circle's protocol that moves USDC between chains by burning and minting, with no bridge pool. |
| **Gateway** | Circle product that treats USDC on many chains as one balance. Transfers in under 500 ms. |
| **Nanopayment** | A USDC payment as small as $0.000001, settled in a batch. |
| **x402** | An open protocol that uses the HTTP `402 Payment Required` code so an agent can pay per request. |
| **Agent wallet** | A wallet for an AI agent, with spending limits and sanctions screening. |
| **SPV** | Special purpose vehicle. The legal entity that owns one building. |
| **ERC-3643 (T-REX)** | A token standard for regulated securities. It checks identity, country, lockup and caps inside `transfer`. |
| **Accredited investor** | A US investor who meets income or net worth tests set by the SEC. |
| **506(c)** | A US exemption that allows public marketing, but only to verified accredited investors. |
| **Lockup** | A period in which an investor may not sell. |
| **Cap table** | The record of who owns how many shares. |
| **Reconciler** | A job that compares our ledger with the chain and the bank, and flags gaps. |
| **Idempotency key** | A fixed id on a write, so a retry cannot create a second record or a second payment. |

## 10.2 Circle docs we read

| Page | URL |
| --- | --- |
| Docs index (llms.txt) | https://developers.circle.com/llms.txt |
| Wallets overview | https://developers.circle.com/wallets.md |
| Developer-controlled wallets | https://developers.circle.com/wallets/dev-controlled.md |
| User-controlled wallets | https://developers.circle.com/wallets/user-controlled.md |
| Modular wallets | https://developers.circle.com/wallets/modular.md |
| Gas Station | https://developers.circle.com/wallets/gas-station.md |
| Paymaster | https://developers.circle.com/paymaster.md |
| Compliance Engine | https://developers.circle.com/wallets/compliance-engine.md |
| Contracts | https://developers.circle.com/contracts.md |
| Contract templates | https://developers.circle.com/contracts/scp-templates-overview.md |
| Deploy by bytecode | https://developers.circle.com/contracts/scp-deploy-smart-contract.md |
| CCTP | https://developers.circle.com/cctp.md |
| Gateway | https://developers.circle.com/gateway.md |
| Gateway Nanopayments | https://developers.circle.com/gateway-nanopayments.md |
| Agent stack | https://developers.circle.com/agent-stack.md |
| Agent wallets | https://developers.circle.com/agent-stack/agent-wallets.md |
| Circle Mint | https://developers.circle.com/circle-mint.md |
| Circle Payments Network | https://developers.circle.com/cpn.md |
| Stablecoin payments | https://developers.circle.com/cpn/stablecoin-payments.md |
| API reference | https://developers.circle.com/api-reference |
| USDC contract addresses | https://developers.circle.com/stablecoins/usdc-contract-addresses.md |
| Arc docs | https://docs.arc.io/llms.txt |
| Arc EVM differences | https://docs.arc.io/arc/references/evm-differences.md |
| Circle skills (for coding agents) | https://developers.circle.com/ai/skills.md |
| Circle MCP server | https://api.circle.com/v1/codegen/mcp |

## 10.3 External sources

| Topic | URL |
| --- | --- |
| SEC exempt offerings | https://www.sec.gov/resources-small-businesses/exempt-offerings |
| Rule 506 | https://ecfr.gov/current/title-17/section-230.506 |
| ERC-3643 | https://eips.ethereum.org/EIPS/eip-3643 |
| ERC-1400 discussion | https://github.com/ethereum/EIPs/issues/1411 |
| Reg A | https://ecfr.gov/current/title-17/section-230.251 |
| Reg S | https://ecfr.gov/current/title-17/section-230.903 |
| EU DLT Pilot Regime | https://eur-lex.europa.eu/eli/reg/2022/858/oj |

## 10.4 Tactics we borrow from people who already ship this

1. **One property, one SPV, one token.** Never mix assets in one contract. A bad building
   must not infect the cap table of a good one.
2. **Accredited first, retail later.** Start with 506(c). Retail means Reg A, an SEC
   qualification, audits, and ongoing reports. Prove the operation at a small size.
3. **Permissioned token from day one.** Plain ERC-20 is the classic mistake. Retrofitting
   transfer rules after 800 holders is not possible.
4. **Put the lockup in the contract, not in the PDF.** If a person can transfer early, the
   filing is wrong the moment they do.
5. **Keep the master holder file boring and provable.** A clean off-chain file plus on-chain
   notice survives an audit better than a clever scheme.
6. **One chain per offering.** Cross-chain cap tables create double-count risk.
7. **Stablecoin in, stablecoin out, fiat at the edge.** Circle Mint does the conversion. We
   do not run a treasury desk.
8. **Batch the payout and snapshot first.** Deterministic, repeatable, auditable.
9. **Humans approve money.** The AI drafts, explains and flags. It does not sign.
10. **Instrument the invariants.** The six checks in doc 6 are the cheapest fraud detector
    you will ever build.

## 10.5 Changelog

| Date | Change |
| --- | --- |
| 2026-12-10 | First version of the docs set, based on the Circle docs read on this date |
| 2026-12-10 | Added grant strategy and grant application draft (docs 11 and 12) |
| 2026-12-10 | Added Tanzania home advantage note (doc 13): market facts, crypto rule, CMSA licence path |
| 2026-12-10 | Started the build sprint: sprint scripts and testnet runbook (doc 14) |
| 2026-12-10 | Added Circle AI skills and the build rules we adopt from them (doc 15) |
| 2026-12-10 | Minted demo units to the five investor wallets; added `npm run mint` to doc 14 |
| 2026-12-10 | Kept one copy of the Circle skills (`.agents/skills`), removed the duplicate; doc 15 says what to do with `skills-lock.json` |
| 2026-12-10 | Week 2 built: `npm run fund`, `npm run buy`, `npm run receipts`. Five real purchases on Arc Testnet: 12.50 USDC in, 25 units out. Doc 14 §14.8–14.11 and doc 06 §6.1.1 |
| 2026-12-11 | Week 2 flow simplified: the faucet API route is gone, `npm run faucet` is now `npm run fund`, and `fund` skips a wallet it already funded |
| 2026-12-11 | Week 3 built: `npm run rent -- <amount> <label>` (snapshot, split, one payout per holder, receipts) and `npm run dashboard` (static page). Doc 14 §14.13–14.16, doc 06 §6.2.1, two new rules in doc 15 |
| 2026-12-11 | Published the dashboard at https://fraestate-dashboard-hobuzq.freebuff.site. Site ID and update steps in `site/README.md`; doc 14 §14.17 |
| 2026-12-11 | Re-pointed the demo to the product idea: a Sinza flat in Dar es Salaam, one unit = 10,000 TZS at a fixed demo rate of 2,600 TZS per USDC, TZS shown on every screen. New token `0xc7a6…e352`, 5 purchases of one unit, rent run of 300 TZS |
