# 9. Security ops and launch checklist

## 9.1 Secret inventory

| Secret | Where it lives | Rotation | Blast radius if leaked |
| --- | --- | --- | --- |
| Circle API key (testnet) | CI secret store | 90 days | Test funds only |
| Circle API key (mainnet) | KMS, signer service only | 90 days | Can request signatures; needs entity secret too |
| Entity secret | KMS, never in env | 90 days | **Critical.** Can sign for treasury. |
| Entity secret recovery file | Offline, two sealed copies | On rotation | Same as above |
| Webhook signing secret | App config, secret store | 180 days | Forged events |
| KYC vendor key | Secret store | 90 days | Data access |
| Database credentials | Secret store, short-lived | 30 days | Ledger access |

Rules:

1. No secret in a repo, a log, a screenshot, or a chat. Add a pre-commit secret scan.
2. The signing service is a separate deploy. It has no public route.
3. Production secrets never appear in staging.
4. Break-glass access needs two people and leaves an audit record.
5. The entity secret recovery file lives outside the repo folder, in two sealed copies.
   The repo is cloned and shared. A recovery file inside it is a leaked key.
6. No mainnet write runs without a person approving the network, the wallet and the amount.
   These rules come from the Circle skills. See [15. Circle AI skills](15-circle-ai-skills.md).

## 9.2 Webhooks

Almost every Circle operation is async. The webhook is the truth signal, not the API
response.

Build:

1. One endpoint per product family: wallets, contracts, gateway.
2. Verify the signature. Reject unsigned calls.
3. Store the raw payload and the event id **before** you process it.
4. Deduplicate on event id. A repeat must be a no-op.
5. Process out of order safely: use the object's state, not the arrival order.
6. Return `2xx` fast, then work in a queue.
7. Retry our own failures with backoff. Alert when a queue is older than 10 minutes.
8. Allowlist Circle's source IPs where the product supports it.

## 9.3 Idempotency

- Every write carries a stable key: `offering_id:investor_id:subscription_id:attempt`.
- Send it as `X-Request-Id` on Circle calls. A repeat returns `200` instead of `201`.
- Store the response against the key. On a repeat, return the stored response.
- Never generate the key from the current time.

## 9.4 Rate limits and pagination

- Paginate with `pageSize` and `pageAfter` until there is no `nextPageAfter`. A loop that
  stops at page one loses records silently.
- Cache chain config: USDC address, token decimals, chain id, contract addresses. Refresh
  daily.
- Back off on `429` with jitter.

## 9.5 Monitoring

| Signal | Threshold | Action |
| --- | --- | --- |
| Reconciler gap | Any | Page on-call, set `PAYOUT_HOLD` |
| Webhook lag | > 10 min | Page |
| Failed payout lines | > 1% of batch | Stop the batch |
| Signer calls | 3x daily baseline | Page security |
| Compliance Engine hits | Any | Alert the compliance officer |
| Entity secret access | Any, outside deploy | Alert security |
| Agent spend | > 80% of daily cap | Notify the customer |

## 9.6 Testnet to mainnet checklist

Do not skip a line. Each line has an owner and a date.

**Access**
- [ ] Mainnet API key created and stored in KMS
- [ ] Entity secret generated in KMS and registered with Circle
- [ ] Recovery file sealed, two locations, tested restore
- [ ] Compliance Engine access granted
- [ ] Circle Mint or CPN account approved
- [ ] Agent wallet created and funded with a small amount

**Contracts**
- [ ] Share token deployed on testnet, rules tested for pass and fail
- [ ] External audit complete, findings closed
- [ ] Contract admin is a multi-sig or a policy-controlled wallet, not one person
- [ ] Event monitors live for all events in doc 5
- [ ] Pause and freeze paths tested
- [ ] Addresses recorded in config per chain

**Money**
- [ ] End-to-end test on testnet: subscribe, distribute, redeem, refund
- [ ] Decimal handling tested on Arc (18) and Base (6)
- [ ] Reconciler runs green for 7 days
- [ ] Batch payout of 200 lines completes, with a retry test
- [ ] Refund path tested against a blocked address

**Compliance**
- [ ] Counsel sign-off on the exemption and the rule set
- [ ] Form D filed, or the calendar task set
- [ ] KYC and accreditation evidence stored with an audit trail
- [ ] Sanctions screening on every outbound, hard block
- [ ] Holder caps enforced on chain
- [ ] Disclosure screens reviewed and versioned
- [ ] Complaints and records policy published

**Product**
- [ ] AI writes never sign; every write has an approval step
- [ ] Kill switch tested for each agent
- [ ] Statements and tax packs generated from the ledger only
- [ ] Support runbook for a stuck transaction

**Ops**
- [ ] On-call rotation and paging tested
- [ ] Incident runbook: key leak, wrong payout, chain halt, vendor outage
- [ ] Backup and restore tested for the ledger database
- [ ] Insurance and custodian review done

## 9.7 Incident runbooks (short form)

**Wrong payout amount.** Freeze the batch, do not send more. Pull the snapshot, recompute,
compare with the token supply. Refund the difference or ask for a return, with a written
record. Tell the affected holders within the disclosure window.

**Entity secret suspected leak.** Rotate the entity secret now. Move treasury to a new wallet
set. Pause token transfers. Open a case with Circle. Preserve logs.

**Chain halt or extreme fees.** Pause payouts. Queue lines. Post a status note. Resume when
the chain is healthy; never pay twice.

**Sanctions hit on an investor.** Block the transfer, hold the funds, freeze the token
position, notify the compliance officer, do not tell the investor until review is complete.
