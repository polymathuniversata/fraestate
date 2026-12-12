# 2. Architecture

## 2.1 Principle

Circle is our custody, chain and token layer. We own the workflow and the ledger.
We keep no raw private key. We keep no fiat balance.

## 2.2 System view

```mermaid
flowchart TB
  subgraph Client
    W[Web app - issuer and investor]
    A[AI copilots and agent API]
  end

  subgraph Fraestate core
    API[API gateway]
    OFF[Offering engine]
    KYC[Onboarding and KYC]
    LED[Ledger and cap table]
    DIST[Distribution engine]
    REP[Reporting]
    POL[Policy engine]
    Q[Job queue and webhook inbox]
  end

  subgraph Circle
    CW[Circle Wallets]
    CC[Circle Contracts]
    CM[Circle Mint / CPN]
    CCTP[CCTP V2]
    GW[Gateway and Nanopayments]
    CE[Compliance Engine]
  end

  subgraph External
    ID[KYC and accreditation vendor]
    BANK[Bank and wire rails]
    CHAIN[(Arc / Base / Polygon)]
    PG[(Postgres)]
  end

  W --> API
  A --> API
  API --> OFF --> LED
  API --> KYC --> ID
  API --> DIST --> POL
  POL --> CW
  CW --> CHAIN
  CC --> CHAIN
  LED --> PG
  DIST --> PG
  REP --> PG
  CM --> BANK
  CM --> CW
  CW --> CCTP --> CHAIN
  CW --> GW
  CE --> POL
  CHAIN --> Q --> LED
  CW -. webhooks .-> Q
```

## 2.3 Components

| Component | Owns | Does not own |
| --- | --- | --- |
| API gateway | Auth, rate limits, request IDs | Business rules |
| Onboarding and KYC | Identity, accreditation evidence, sanctions screening | Decisions on the offering |
| Offering engine | Terms, cap, lockup, minimum ticket, subscription state | Money custody |
| Ledger and cap table | Double-entry ledger, holdings, cost basis, audit trail | Token balances (those are on chain) |
| Distribution engine | Rent allocation, batch payout, retries, receipts | Bank rails |
| Policy engine | Limits, allowlists, approvals before any signing call | Key storage |
| Reporting | Statements, tax packs, issuer analytics, regulator exports | Price discovery |
| Webhook inbox | Idempotent handling of Circle events | Source of truth for money |

## 2.4 Source of truth

Two records exist for every holding: our ledger and the on-chain token balance.
We treat them as one system with a reconciler.

Rules:

1. The **ledger** is the accounting record. It holds money in, money out, and cost basis.
2. The **chain** is the settlement record. It holds who can transfer what, right now.
3. A **reconciler** runs every 5 minutes. It compares token balances and wallet balances
   against the ledger. Any gap opens a ticket and blocks new payouts for that offering.
4. We read a wallet balance from Circle with `getWalletTokenBalance`. The wallet object
   itself has no balance field. On Arc, read the 6-decimal ERC-20 USDC view and never add
   it to the 18-decimal gas view. See [15. Circle AI skills](15-circle-ai-skills.md).

## 2.5 Data model (core tables)

| Table | Key fields |
| --- | --- |
| `issuer` | id, legal name, KYB state, fee plan |
| `offering` | id, issuer_id, property_id, exemption, cap, price_per_share, lockup_days, token_contract, wallet_set_id |
| `investor` | id, kyc_state, accreditation_state, country, wallet_id, wallet_address |
| `subscription` | id, offering_id, investor_id, amount, status, payment_ref, chain_tx |
| `holding` | offering_id, investor_id, shares, cost_basis, acquired_at |
| `distribution` | id, offering_id, period, gross_amount, fee, status |
| `payout_line` | distribution_id, investor_id, shares, amount, status, chain_tx |
| `transfer` | offering_id, from, to, shares, rule_check_result, approval_id |
| `webhook_event` | event_id, type, payload, processed_at |
| `approval` | kind, payload_hash, approver, signed_at |

Every money table has `idempotency_key`, `created_at`, `external_ref` and `chain_tx`.

## 2.6 Chain choice

| Chain | Role in v1 | Why |
| --- | --- | --- |
| **Arc** | Primary ledger chain | USDC is the gas token, finality under 1 second, stable fees |
| **Base** | Secondary, for investors who already hold USDC there | Cheap, well known, CCTP and Gateway support |
| **Polygon PoS** | Accept deposits and x402 payments | Low cost, wide wallet support |

Rules:

- One offering lives on one chain. Never split one cap table across chains.
- Investors can **deposit** from any supported chain. We bridge with CCTP V2 and credit
  the offering chain.
- Never hardcode a USDC address. Read it per chain from Circle's address page.

### Arc differences that will bite us

Arc is EVM, but not Ethereum:

- USDC is the gas token. There is no ETH.
- USDC uses **18 decimals** natively on Arc. It uses 6 on other chains. Our amount
  formatter must be per chain. This is the top source of bugs.
- `maxFeePerGas` has a 20 Gwei floor.
- A transfer to `address(0)` reverts.
- All USDC `Transfer` events are also logged by the system emitter.

Read the Arc EVM differences page before any code that touches balances, history or gas.

## 2.7 Environments

| Env | Chain | Keys | Data |
| --- | --- | --- | --- |
| `local` | Arc Testnet, Base Sepolia | Test API key | Fake investors, seed script |
| `staging` | Arc Testnet | Staging API key, staging entity secret | Copy of masked production data |
| `production` | Arc Mainnet | Production key, rotated entity secret | Real |

Testnet and mainnet use different API keys and may use different base URLs.
Never point staging at mainnet contracts.

## 2.8 Failure behaviour

1. Every Circle call is wrapped with a retry on 5xx and a timeout.
2. Every write carries an idempotency key. A repeat returns the first result.
3. No payout is marked paid from an API 2xx. Wait for the webhook, then reconcile.
4. If the reconciler finds a gap, the offering enters `PAYOUT_HOLD`. Money is safe, the
   workflow stops, and a human is paged.
5. If a chain is down, payout lines queue in `PENDING` and the batch retries. No double pay,
   because the line's key is stable.

## 2.9 What we build vs what we buy

| Job | Build | Buy |
| --- | --- | --- |
| KYC, KYB, accreditation | — | Vendor |
| Wallet custody and signing | — | Circle Wallets |
| Token contract | — | Circle Contracts template, then audited custom |
| Fiat on and off ramp | — | Circle Mint / CPN |
| Bridging | — | CCTP V2 / Gateway |
| Screening | Policy on top | Circle Compliance Engine |
| Ledger, offering logic, reporting | Yes | — |
| AI agents and tools | Yes | Circle Agent Stack for wallet access |
