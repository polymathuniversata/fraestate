# 6. Money flows

Six flows. Each has one owner, one idempotency key, and one receipt.

## 6.1 Subscribe (investor buys shares)

```mermaid
sequenceDiagram
  participant I as Investor
  participant F as Fraestate
  participant C as Circle
  participant T as Token contract

  I->>F: Choose offering, amount
  F->>F: Check offering state, cap, minimum, KYC, accreditation
  F->>C: Get or create deposit address (dev-controlled wallet)
  I->>C: Send USDC, direct or via CCTP
  C-->>F: Webhook: inbound transfer
  F->>F: Screening check, then post to ledger
  F->>T: transfer shares from offering wallet to investor wallet
  T-->>F: Event: Transfer
  F->>I: Receipt, statement, cap table entry
```

Steps in words:

1. The investor picks a ticket. Minimum is set per offering.
2. We reserve the shares for 30 minutes. A reservation is a database row, not a token.
3. We show a deposit address and the exact amount, in USDC, plus a QR code.
4. On webhook, we check amount, sender, chain, and screening. If the amount is short, we
   credit part and open a top-up task. If long, we credit part and refund the rest.
5. Shares move from the offering wallet to the investor wallet. Gas is sponsored.
6. Ledger posts: debit cash, credit share liability, record cost basis.

Failure paths:

| Failure | Action |
| --- | --- |
| Minimum not reached by the deadline | Refund every subscription. Escrow never releases. |
| Investor fails KYC after paying | Hold funds, do not issue shares, refund after review, file a report |
| Chain reorg or a stuck tx | Wait for finality, retry with the same idempotency key |
| Overpayment | Credit the correct amount, refund the rest in a separate tx |

### 6.1.1 What the testnet demo builds today

The week 2 sprint script does steps 1, 3, 5 and 6 of the flow above, with demo
terms: one unit of a Sinza flat is 10,000 TZS, priced at 3.85 USDC at a fixed
demo rate of 2,600 TZS per USDC. One unit is one ticket.

| Step in the flow | What the script does | Where it lives |
| --- | --- | --- |
| 1. Ticket | Fixed at 1 unit per purchase, 10,000 TZS | `scripts/lib/terms.mjs` |
| 2. Reserve | Not built. No time limit is needed for a demo | — |
| 3. Deposit address | The offering wallet. One address, not one per investor | `offeringWallet` in `.state/purchases.json` |
| 4. Webhook | Not built. The script polls the transaction to `COMPLETE` | `waitForTransaction` in `scripts/lib/circle.mjs` |
| 5. Shares move | `mintTo` from the offering wallet, after the credit | `scripts/06-buy-units.mjs` |
| 6. Ledger post | One entry per purchase: cash, units, two transaction hashes | `.state/purchases.json`, `npm run receipts` |

A webhook, an escrow and a per-investor deposit address arrive in milestone 1.
See [14. Testnet sprint runbook](14-testnet-sprint-runbook.md) §14.8.

## 6.2 Rent distribution

The monthly flow. This is where we earn the distribution fee.

```mermaid
flowchart LR
  A[Manager wires rent] --> B[Circle Mint: fiat to USDC]
  B --> C[Payout wallet per offering]
  C --> D[Snapshot shares at block N]
  D --> E[Compute each line: shares x rate]
  E --> F[Compliance screening of all recipients]
  F --> G[Batch payout: SCA contract execution]
  G --> H[Webhook per transfer]
  H --> I[Reconcile, statements, tax pack]
```

Rules:

1. **Snapshot first, pay second.** Record the block number. Any transfer after that block
   does not change this payout.
2. Rate = distributable amount / total shares. Round down per line. The dust goes to the
   reserve, not to a person.
3. Screen every recipient before the batch. One hit pauses the whole batch, then we pay all
   clean lines and hold the flagged one.
4. Batch in groups of 50–100. One failed transfer must not fail the batch. Retry each line
   alone.
5. Do not mark paid from a 2xx. Mark paid from the webhook plus a balance check.
6. Send a receipt with: period, gross, fee, net, shares, tx hash.

Cost model per payout:

| Item | Estimate |
| --- | --- |
| Chain gas per transfer (Arc) | < $0.01 |
| Circle fee | Per current price sheet |
| Our fee | 15–25 bps of rent |
| Bank or Mint fee for fiat in | Per Circle price sheet |

At 500 holders, the chain cost is a few dollars. At 500 holders by ACH, it is a day of
manual work. That is the business case.

### 6.2.1 What the testnet demo builds today

`npm run rent -- <amount>` does steps 3 to 6 and 8 of the flow above, with five
holders. The manager wire, Circle Mint and the webhook are not in it.

| Step in the flow | What the script does | Where it lives |
| --- | --- | --- |
| 1. Rent in | Not built. The test USDC is already in the payout wallet | `wallets.deployer` |
| 2. Mint | Not built. No fiat in, no Circle Mint | — |
| 3. Payout wallet | The deployer wallet, one per demo, not one per offering | `payer` in `.state/distributions.json` |
| 4. Snapshot | Arc block from `eth_blockNumber`, then one `balanceOfBatch` read | `scripts/08-distribute-rent.mjs` |
| 5. Each line | `rent x units / total units`, rounded down, in TZS | same script |
| 6. Screening | Not built. Every holder is paid | — |
| 7. Batch | One transfer per holder from one command, one key per line | `scripts/08-distribute-rent.mjs` |
| 8. Webhook and reconcile | The script polls each line to `COMPLETE` and reads the balance back | `waitForTransaction`, `usdcMinor` |
| Receipt | One printout per holder, plus `npm run dashboard` | `scripts/dashboard.mjs` |

The dashboard reads the chain and Circle on each build, so it shows live units
and balances, not the ledger file. See
[14. Testnet sprint runbook](14-testnet-sprint-runbook.md) §14.13.

## 6.3 Exit: issuer redemption

The default exit in v1. No secondary market needed.

1. Holder requests redemption in the app. The request is signed by the holder's own wallet.
2. We check the lockup claim. If the lockup is live, we refuse and show the end date.
3. We check the offering's redemption window and the cash in the reserve.
4. Price = latest valuation per share, or the formula in the offering document. Both must
   match the disclosure.
5. Shares burn or return to the issuer wallet. USDC leaves the reserve in the same batch.
6. Ledger posts the gain or loss and issues a tax statement.

Redemption is first come, first served inside the window, up to the reserve. Never promise
instant liquidity. Say "up to X days".

## 6.4 Secondary transfer: holder to holder

Only if the offering allows it.

1. Seller lists shares at a price. Or accepts a bid.
2. Buyer must already be KYC'd, accredited if required, and in an allowed country.
3. The token's compliance contract checks both sides. If it says no, the trade never
   happens.
4. We settle atomically where we can: USDC and shares in one batch call.
5. We record the trade for the cap table and any regulatory report.

Do not build an order book in v1. Build a simple "list and accept" flow.

## 6.5 Fees

| Fee | When | From | To |
| --- | --- | --- | --- |
| Platform fee | Monthly | Issuer, by invoice or USDC | Treasury |
| Raising fee | On close | Escrow, on settlement | Treasury |
| Distribution fee | Each payout | Rent, before allocation | Treasury |
| AI task fee | Per task | Customer's agent wallet, x402 | Treasury Gateway balance |

Sweep to treasury daily. Keep one day of gas float in each payout wallet.

## 6.6 Refunds and reversals

- Refund to the same address that paid, when possible.
- If the address is blocked, hold and escalate. Never refund to a new address on request
  alone.
- Every refund gets its own ledger entry. Never edit an old one.
- Reconcile refunds weekly against the bank statement and the Mint statement.

## 6.7 The invariant list

These must hold at all times. Put them in a nightly job and page on a break.

1. Sum of shares in the ledger = total supply of the token.
2. Sum of investor wallet token balances = total supply held by investors.
3. Sum of payout lines = gross distribution − fee.
4. Sum of deposits − refunds = cash in the ledger.
5. Every chain tx in the ledger exists on chain, and has a final receipt.
6. No investor holds shares without a passed KYC and a valid accreditation claim.
7. Every payout line has one transaction id and one idempotency key, and its state is
   `COMPLETE` before we mark it paid.
