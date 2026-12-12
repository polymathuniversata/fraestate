# 5. Security token design

## 5.1 The decision

A share in a building is a security. That means the token is not a collectible and not a
loyalty point. The token must enforce who may hold it.

| Option | Standard | Fit for us |
| --- | --- | --- |
| Plain fungible token | ERC-20 | **No.** Anyone can buy it, anywhere. Breaks the exemption. |
| Multi-token | ERC-1155 | Only for a first demo. No transfer rules. |
| Collectible per unit | ERC-721 | No. One token per share is expensive and clumsy. |
| Permissioned security token | **ERC-3643 (T-REX)** | **Yes.** Identity registry plus compliance rules inside `transfer`. |

Plan:

1. **Week 1–4:** deploy Circle's ERC-1155 template on Arc Testnet to test the flow, the
   wallet wiring and the events. Label it clearly as a demo.
2. **Then:** deploy an ERC-3643 token with a security counsel approved rule set. Deploy it
   with Circle Contracts by bytecode, from a developer-controlled wallet.

Do not sell a real share on the template token.

## 5.2 What ERC-3643 enforces

Every `transfer` checks:

1. The sender has enough free balance (balance minus frozen).
2. The receiver is whitelisted in the identity registry and holds valid claims.
3. The sender's wallet is not frozen.
4. The receiver's wallet is not frozen.
5. The token is not paused.
6. The compliance contract returns true for this transfer.

The "claims" are signed attestations about an investor: KYC passed, accredited, country,
lockup end date. We issue them from our onboarding service after the vendor says yes.

## 5.3 Rule set for v1 (US, Rule 506(c) offering)

| Rule | Where it lives | Example |
| --- | --- | --- |
| Only accredited investors | Identity claim `ACCREDITED` | Missing claim → transfer reverts |
| Only allowed countries | Country claim, allowlist | Country not on list → revert |
| 12-month lockup from purchase | Claim `LOCKUP_UNTIL` | Transfer before date → revert |
| Max holders per offering | Compliance module counter | 101st holder → revert |
| No transfers to a sanctioned address | Compliance Engine + blocklist | Match → revert and alert |
| Holder cap for the fund entity | Compliance module | Section 3(c)(1): 100 beneficial owners |

## 5.4 Holder caps — why they matter

These caps are legal, not technical. Get them from counsel, then put them in the contract.

| Limit | Number | Source |
| --- | --- | --- |
| 3(c)(1) fund, beneficial owners | 100 | Investment Company Act |
| 3(c)(7) fund, qualified purchasers | 2,000 | Investment Company Act |
| Section 12(g) registration trigger, holders of record | 2,000, or 500 non-accredited | Exchange Act |
| Reg A Tier 2 raise | $75M in 12 months | SEC |

If a transfer would break a cap, the contract must refuse it. Our UI must say why, in plain
words.

## 5.5 Contracts we deploy

| Contract | Job | Build |
| --- | --- | --- |
| Share token | ERC-3643 with our rule modules | Custom, audited |
| Identity registry | Claims per wallet | ERC-3643 standard, we write claims |
| Distribution vault | Holds rent USDC, pays by share, per period | Custom, small, audited |
| Offering escrow | Holds subscriptions until the minimum is met; refunds if not | Custom or template |
| Governance (later) | Holder votes on major decisions | Start with off-chain signed votes |

Keep each contract small. One job per contract. The smaller it is, the cheaper the audit.

## 5.6 Deploy with Circle Contracts

The template path is one call. The bytecode path is the same shape.

```js
import { initiateSmartContractPlatformClient } from "@circle-fin/smart-contract-platform";

const client = initiateSmartContractPlatformClient({
  apiKey: process.env.CIRCLE_API_KEY,
  entitySecret: await kms.get("circle/entity-secret"),
});

const res = await client.deployContract({
  name: "Fraestate Share Token — Sinza",
  blockchain: "ARC-TESTNET",
  walletId: process.env.DEPLOYER_WALLET_ID,
  abiJson: JSON.stringify(shareTokenAbi),
  bytecode: "0x…",
  constructorParameters: [registryAddress, complianceAddress, usdcAddress],
  fee: { type: "level", config: { feeLevel: "MEDIUM" } },
});
```

Template IDs, if we start with a template:

| Template | ID |
| --- | --- |
| ERC-20 Token | `a1b74add-23e0-4712-88d1-6b3009e85a86` |
| ERC-721 NFT | `76b83278-50e2-4006-8b63-5b1a2a814533` |
| ERC-1155 Multi-Token | `aea21da6-0aa2-4971-9a1a-5098842b1248` |
| Airdrop | `13e322f2-18dc-4f57-8eed-4bddfc50f85e` |

Use `POST /v1/w3s/templates/{id}/deploy` for a template, or
`POST /v1/w3s/contracts/deploy` for bytecode.

Rules for the call:

1. The `name` field holds letters and digits only. A space or a colon can fail the call.
2. The fee is always nested: `fee: { type: "level", config: { feeLevel: "MEDIUM" } }`.
3. Bytecode starts with `0x`, and the constructor types and order match the ABI exactly.
4. Poll `getContract()` until the status is `COMPLETE` or `FAILED`. The deploy call only
   starts the deploy.

These rules are from the `use-smart-contract-platform` skill. See
[15. Circle AI skills](15-circle-ai-skills.md).

## 5.7 Events we must subscribe to

| Event | Our reaction |
| --- | --- |
| `Transfer` on the share token | Update cap table, send receipt |
| `IdentityRegistered` / claim added | Allow the investor to buy |
| `TokensFrozen` | Block UI actions, open a case |
| `Paused` | Halt all offerings on that token |
| Distribution vault `Paid` | Mark payout line paid |
| Contract deploy confirmation | Store address, enable the offering |

Use Circle Contracts event monitors. Do not run our own indexer in v1.

## 5.8 Amounts and decimals

This is the number one bug source.

| Chain | USDC decimals |
| --- | --- |
| Arc | **18** |
| Base, Polygon, Ethereum, most others | 6 |

Always read decimals from the token contract, never from a constant. Store money in the
ledger as integer minor units plus a currency code and a chain id. Format at the edge.

Shares: use 18-decimal fixed point, and store the share class. A share is not a dollar.

## 5.9 Open questions

1. Do we become our own transfer agent, or use a registered one? Reg A and Reg CF paths
   need one for the holder-count exclusions.
2. Do we register the token's master holder file on chain, or keep it off chain and let the
   token give notice? Get this in writing from counsel.
3. Do we allow any secondary transfer in v1, or only issuer-mediated redemption?
4. Which chain is the long-term home? Arc first, but confirm the custodian and exchange
   support for the token.
