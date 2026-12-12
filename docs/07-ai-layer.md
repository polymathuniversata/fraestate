# 7. AI layer

## 7.1 Two products

| Product | User | What it does | How we charge |
| --- | --- | --- | --- |
| **Issuer copilot** | The property company staff | Underwrite a deal, draft the offering memo, check a rent roll, answer investor mail, flag payout exceptions | Subscription plus task fee |
| **Agent API** | The customer's own AI agent, or ours | Ask for data, run a task, get a signed result | Per call, x402, USDC |

## 7.2 Why Circle matters here

An agent that pays for its own tools needs three things: a wallet, a budget, and a receipt.

- **Agent wallets** give the agent a wallet with spending limits, recipient allowlists,
  contract blocklists, and sanctions screening. Key shares never reach the agent. The user
  keeps custody.
- **Gateway Nanopayments** lets us charge $0.002 for a task. On a normal chain the gas
  would cost more than the task.
- **x402** is the protocol. The server answers `402 Payment Required` with a price; the
  agent signs an EIP-3009 authorization off chain; we serve the result and settle in a
  batch.

## 7.3 The x402 flow we implement

```mermaid
sequenceDiagram
  participant Ag as Agent
  participant S as Fraestate API
  participant GW as Circle Gateway

  Ag->>S: POST /ai/underwrite
  S-->>Ag: 402 Payment Required, price 0.25 USDC
  Ag->>Ag: Sign EIP-3009 authorization, zero gas
  Ag->>S: Retry with signed authorization
  S->>S: Verify signature, run the task
  S-->>Ag: Result plus receipt
  GW->>GW: Batch settle net positions on chain
```

Rules:

1. Price per route, in the 402 response. No price discovery dance in v1.
2. Verify the signature and the amount before you run the task.
3. Idempotency: the same authorization must not buy two results.
4. Nanopayments need **EOA signatures**. ERC-1271 (smart contract wallets) is not
   supported for batched x402. Use a plain Gateway transfer for those customers.
5. Withdraw the Gateway balance to a payout wallet on a schedule.

The testnet scaffold, run steps and 402 check are in
[17. Paid underwriting API](17-paid-api.md).

## 7.4 Agent design

| Rule | Why |
| --- | --- |
| The agent never sees the entity secret | It is a customer of our API, not a signer |
| The agent gets its own wallet per customer | Clean limits, clean bills, clean audit |
| Spending policy: daily cap, per-call cap, allowlist | One prompt injection must not empty the wallet |
| Read tools and write tools are separate | Read is free. Write needs a human approval. |
| Every tool call is logged with input hash, output hash, cost | Audit, debugging, dispute handling |
| The model never computes a money number | Numbers come from the ledger, the model only explains them |

## 7.5 Tool surface (draft)

| Tool | Kind | Input | Output |
| --- | --- | --- | --- |
| `get_offering` | read | offering_id | terms, cap, price, lockup |
| `get_holding` | read | investor_id | shares, cost basis, yield to date |
| `get_distributions` | read | offering_id, period | gross, fee, lines |
| `underwrite_property` | paid | rent roll, expenses, comps, loan | value range, DSCR, risks |
| `draft_offering_memo` | paid | offering_id | draft memo, missing items |
| `review_document` | paid | document | findings, clause list |
| `flag_payout_exception` | read plus alert | distribution_id | flagged lines |
| `queue_refund` | **write, needs approval** | subscription_id | approval request |
| `schedule_distribution` | **write, needs approval** | offering_id, amount | draft batch |

## 7.6 The underwriting agent's data rules

1. Every number in the output must carry a source. No source, no number.
2. Say "I do not know" when a document is missing. Never fill a gap with a guess.
3. Show the range, not one point estimate.
4. Log the model, the prompt version, and the document hashes.
5. The output is a draft for a human. It is never an offering document until a person signs.

## 7.7 Cost and margin

| Task | Model cost (est.) | Price | Margin |
| --- | --- | --- | --- |
| Underwrite a small property | $0.08 | $0.25 | 68% |
| Review a 20-page document | $0.15 | $0.40 | 62% |
| Answer an investor question | $0.001 | $0.01 | 90% |

Add the settlement cost, which is close to zero with batched nanopayments.

## 7.8 Guardrails for agents touching money

This is the top risk in the whole product. A prompt injection that reaches a payout is a
fraud event.

1. **No direct signing.** The agent calls a tool. The tool writes an approval record. A human
   or a rule engine approves. Only then does the signer run.
2. **Amount caps in code**, not in the prompt. If the tool cannot express a $50,000 payout,
   the agent cannot ask for one.
3. **Allowlist recipients.** New beneficiary means a new approval.
4. **Kill switch** per agent, per customer, and global. One flag blocks all new spends.
5. **Sanctions screening** on every outbound before submission, with a hard block.
6. **Reconcile agent spend daily.** A mismatch stops the agent.

## 7.9 Open questions

1. Do we host the customer's model keys, or do they bring their own?
2. Do we publish our agents in the Circle agent marketplace as a seller?
3. Do we accept USDC on Arc only, or on Base and Polygon too?
4. What is the free tier? Free read tools, paid write and analysis tools is the current
   lean.
