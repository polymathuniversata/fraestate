# 4. Wallets and keys

## 4.1 Which wallet for which job

We use all three wallet types. Each has one job.

| Wallet | Owner of keys | Used for | Account type |
| --- | --- | --- | --- |
| Developer-controlled | Fraestate, via entity secret | Treasury, minting, batch payouts, refunds, fee sweep | SCA |
| User-controlled | The investor, 2-of-2 MPC | The investor's own holding and transfers | SCA |
| Modular | The investor, passkey | Optional path for high-value investors | MSCA |
| Agent wallet | The agent, inside a policy we set | AI tasks and x402 payments | — |

Never create one wallet type and act like another. A developer-controlled wallet must not
hold investor shares. A user-controlled wallet cannot be signed by a cron job.

## 4.2 Why SCA and not EOA

Pick SCA when you create the wallet. You cannot change it later.

- Gas Station needs an SCA.
- SCA can batch: "approve and transfer" or "pay rent to 40 holders" in one call.
- SCA can be recovered and upgraded without changing the address.

Cost: slightly more gas per operation. Worth it for a consumer app.

## 4.3 The entity secret

The entity secret is a 32-byte secret that authorises signing for our
developer-controlled wallets. Circle never stores it.

Rules:

1. **Generate it once**, inside our KMS or HSM. It must never exist in a repo, a CI log or
   a chat message.
2. **Register the public key or the ciphertext** with Circle, then store the recovery file
   offline in two places.
3. **Rotate every 90 days** and on any staff change. Rotation is online and does not move
   funds.
4. The service that signs has one job. It reads the secret from the KMS at call time, signs,
   and drops it from memory.
5. Two-person approval for high-value transfers. The policy engine checks the request before
   the signer runs.

> Warning: dev-controlled wallets have **no built-in policy engine**. Limits, allowlists
> and multi-party approval are our code. Build the policy engine before the first real
> dollar moves.

## 4.4 Wallet topology

| Wallet set | Wallets | Purpose | Who can move funds |
| --- | --- | --- | --- |
| `treasury-prod` | 3 | Fee sweep, float, operating | Policy engine, 2 approvers |
| `payout-prod` | 1 per offering | Hold rent before distribution | Distribution engine only |
| `deposit-prod` | 1 per investor (or 1 per offering with memo) | Receive subscriptions | No outbound |
| `agent-prod` | 1 per agent | AI spend | Agent, inside spending policy |
| `test` | Mirror of all above | Arc Testnet | Anyone |

Keep one wallet set per environment. Never mix.

## 4.5 Deposit address design

Two options:

| Option | Pro | Con |
| --- | --- | --- |
| One address per investor | Easy match, clean audit | Many wallets, more gas to sweep |
| One address per offering, memo per investor | Cheap, one sweep | A missing memo is a manual fix |

Decision for v1: **one address per investor**. It removes the top support ticket. Use the
Arc memo contract later if wallet count becomes a cost problem.

## 4.6 Investor onboarding sequence

```mermaid
sequenceDiagram
  participant U as Investor
  participant F as Fraestate
  participant C as Circle
  participant K as KYC vendor

  U->>F: Sign up with email or Google
  F->>K: Start KYC and accreditation
  K-->>F: Result and evidence
  F->>C: Create user-controlled wallet (SCA)
  C-->>F: walletId, address
  F->>F: Store mapping, set limits from the offering
  F->>C: Gas Station policy for this wallet
  U->>F: Buy 10 shares
  F->>C: Contract execution: transfer shares, gas sponsored
  C-->>F: Webhook: transaction complete
  F->>F: Post to ledger, send receipt
```

Notes:

- Never create the wallet before KYC passes. An empty wallet for a blocked person is still a
  compliance finding.
- The wallet address is one per investor, per chain family. Circle gives the same address
  across EVM chains.
- If a user leaves, revoke the session and remove the mapping. Funds stay in their
  self-custodial wallet.

## 4.7 What we can and cannot do

| Action | Developer-controlled | User-controlled |
| --- | --- | --- |
| Create wallet for a user | Yes | Yes, after the user authenticates |
| Sign without the user | Yes | **No** |
| Recover a lost login | N/A | Circle recovery flow, or our support with KYC |
| Freeze a wallet | Contract-level freeze (token) | Contract-level freeze (token) |
| Move funds out | Yes, under policy | Only with the user's approval |

Because a user-controlled wallet cannot be signed by us, **redemptions must be user
initiated**. If a court order requires a freeze, we freeze at the token level, not the
wallet.

## 4.8 Key questions for the security review

1. Where does the entity secret live in each environment?
2. Who can call the signing service, and how is that identity proven?
3. What is the daily outbound limit per wallet, and who can raise it?
4. What happens when a webhook arrives twice?
5. What is the runbook for a lost entity secret?
6. Can an engineer with production read access move money? (Answer must be no.)
