# 3. Circle integration map

One table, one job. Each row names the Circle product, the Fraestate job, and the doc we
read.

## 3.1 The map

| Circle product | Fraestate job | Why it fits | Doc |
| --- | --- | --- | --- |
| **Wallets — developer-controlled** | Treasury, batch rent payouts, token minting, refunds | We sign from the server. No user is present. | [dev-controlled](https://developers.circle.com/wallets/dev-controlled.md) |
| **Wallets — user-controlled** | Investor account and personal USDC balance | Investor signs with Google, email OTP or PIN. 2-of-2 MPC. | [user-controlled](https://developers.circle.com/wallets/user-controlled.md) |
| **Wallets — modular** | Optional passkey login for large investors | Passkey, ERC-4337, gasless batches, recovery | [modular](https://developers.circle.com/wallets/modular.md) |
| **Gas Station** | Gasless investor actions | We pay gas by card. Needs SCA wallets. 5% of gas fee. | [gas station](https://developers.circle.com/wallets/gas-station.md) |
| **Paymaster** | Let an investor pay their own gas in USDC | Any ERC-4337 wallet, 10% of gas fee | [paymaster](https://developers.circle.com/paymaster.md) |
| **Contracts** | Share token, distribution contract, airdrop | Audited templates, deploy by API, event monitors | [contracts](https://developers.circle.com/contracts.md) |
| **Compliance Engine** | Screen every transfer and payout | Rules, allowlists, blocklists, alerts. Access by request. | [compliance](https://developers.circle.com/wallets/compliance-engine.md) |
| **Circle Mint** | Wire in, USDC out, USDC back to fiat | 1:1 mint and redeem, bank account linked | [mint](https://developers.circle.com/circle-mint.md) |
| **Circle Payments Network** | Pay rent in local currency, accept investor deposits | Payins and payouts, Address Book, Travel Rule | [cpn](https://developers.circle.com/cpn.md) |
| **CCTP V2** | Move investor USDC to the offering chain | Burn and mint, no bridge pool, fast transfer 8–20 s | [cctp](https://developers.circle.com/cctp.md) |
| **Bridge Kit** | Frontend bridge button | Wraps CCTP in a few lines | [cctp](https://developers.circle.com/cctp.md) |
| **Gateway** | One USDC balance across chains | Under 500 ms, non-custodial, 7-day trustless withdrawal | [gateway](https://developers.circle.com/gateway.md) |
| **Gateway Nanopayments** | Charge per AI task | x402, down to $0.000001, batched settlement | [nanopayments](https://developers.circle.com/gateway-nanopayments.md) |
| **Agent Stack** | Our AI agents hold a budget and pay for services | Agent wallets with spending policies and sanctions screening | [agent stack](https://developers.circle.com/agent-stack.md) |
| **Arc** | The chain the cap table lives on | USDC is gas, sub-second finality | [arc](https://docs.arc.io/arc-chain.md) |

## 3.2 CCTP or Gateway — pick one per job

| Need | Use | Reason |
| --- | --- | --- |
| Settle an investor deposit onto the offering chain, once | **CCTP V2** | Point to point, non-custodial, no float |
| Treasury that must spend on any chain within the same second | **Gateway** | One balance, under 500 ms |
| Frontend "move my USDC" button | **Bridge Kit** | Simple SDK on top of CCTP |
| Sub-cent AI billing | **Gateway Nanopayments** | Gas would cost more than the payment |

Rule: never use V1. V1 is legacy. Only Noble, Sui and Aptos still need it.

## 3.3 Deposits: which door does the money come in?

| Investor pays with | Path | Time | Cost |
| --- | --- | --- | --- |
| USDC on the offering chain | Direct transfer to a per-investor deposit address, then credit | Seconds | Network fee only |
| USDC on another chain | CCTP V2 burn and mint into the deposit address | 8–20 s fast | CCTP fee + gas |
| Bank wire (USD) | Circle Mint: fiat in, mint USDC, send to deposit address | Minutes to T+1 | Mint fee, bank fee |
| Card or local currency | CPN payin, or a PSP that settles to USDC | Minutes | PSP fee |

We do not credit an investor until the transfer is final and screening has passed.

## 3.4 Gas strategy

| User action | Who pays gas | Product |
| --- | --- | --- |
| Investor buys a share | We pay (by card) | Gas Station |
| Investor transfers a share to a friend | We pay, with a limit per month | Gas Station policy |
| Large investor with own USDC | They pay in USDC | Paymaster |
| Rent payout batch | We pay from treasury | Developer-controlled wallet with native balance |

Gas Station needs the wallet to be an SCA (smart contract account). Set
`accountType: "SCA"` when you create the wallet. You cannot switch later.

## 3.5 What needs a Circle account and an approval

| Product | Self-serve? | Action |
| --- | --- | --- |
| Wallets, Contracts, CCTP, Gateway | Yes | Create account, API key, entity secret |
| Compliance Engine | No | Request access through Circle |
| Circle Mint | No | Apply as an institution |
| CPN Stablecoin Payments | No | Ask Circle to activate |
| Agent Stack | Yes | Install Circle CLI |

Start the three access requests on day one. They take time.

## 3.6 Developer setup we do once

```bash
# Agent-friendly skills for our coding tools
npx skills add circlefin/skills

# Circle MCP server: live SDK signatures, addresses, chain IDs
# ~/.claude/mcp.json or equivalent
{"mcpServers":{"circle":{"url":"https://api.circle.com/v1/codegen/mcp"}}}
```

SDKs, in order of preference:

| Area | Package |
| --- | --- |
| Wallets | `@circle-fin/w3s-pw-web-sdk` (frontend), SDK for wallets on the server |
| Contracts | `@circle-fin/smart-contract-platform` |
| Bridge, frontend | `@circle-fin/bridge-kit` |
| Unified balance | `@circle-fin/unified-balance-kit` |
| x402 | `@circle-fin/x402-batching` |
| Python | `circle.web3` |

Prefer an SDK over a raw HTTP call. The SDKs handle auth, retries and errors.

## 3.7 API rules that apply to every call

1. Bearer token in `Authorization`. Testnet and mainnet keys are separate.
2. Send an `idempotencyKey` (a UUID v4) on every write. A repeat with the same key is
   idempotent. Never reuse one key for two different requests.
3. Paginate `pageSize` and `pageAfter` until no `nextPageAfter` comes back. Stopping at
   page one silently loses records.
4. Use webhooks for state changes. Almost every operation is async.
5. Never hardcode a USDC contract address or a chain ID. Read them from the docs and put
   them in config per environment.
6. A wallet object holds no balance. Read the balance with `getWalletTokenBalance`.
7. Read the Circle skill for the product before you write the call. The skills and the
   rules we take from them are in [15. Circle AI skills](15-circle-ai-skills.md).
