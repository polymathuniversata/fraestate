# 14. Testnet sprint runbook

Weeks 1 to 3 of the build sprint in [11. Grant strategy](11-grant-strategy.md).
Goals: a wallet set on Arc Testnet with five demo investors, a demo share
token deployed with Circle Contracts, units minted to the investors, a real
purchase on chain, and a rent run that pays every holder in one go, with a
public dashboard (week 3, §14.13).

Everything here is testnet only. No real money. No real share.

## 14.0 Setup from a fresh clone

A new clone has no `.env` and no `.state/`. Both are ignored by git. Do these
steps once, before any other command:

1. Check Node. Run `node --version`. It must be 22.18 or newer.
2. Run `npm install` in the repo root.
3. Copy the template: `cp .env.example .env`. On Windows use
   `copy .env.example .env`.
4. Open `.env` and fill two values:
   - `CIRCLE_API_KEY`: your testnet key. Circle Console → Developers → API keys.
   - `CIRCLE_ENTITY_SECRET`: 64 hex characters. If you have none, run
     `npm run entity-secret` to make one and register it. The script writes the
     value into `.env` for you.
5. Run `npm run preflight`. Every line must show `OK`, and the last line must
   say `Preflight passed.`

If preflight prints `FAIL CIRCLE_API_KEY set`, the key is missing from `.env`.
If it prints `HTTP 401`, the key is wrong or is a mainnet key. Make a testnet
key and try again.

`.state/` starts empty on a new clone. The scripts fill it as they run, so run
the steps in 14.1 in order.

## 14.1 What runs

| Step | Command | Output |
| --- | --- | --- |
| 1 | `npm run preflight` | Checks the API key and the network |
| 2 | `npm run entity-secret` | Entity secret, recovery file, `.env` |
| 3 | `npm run wallets` | Wallet set `fraestate-arc-testnet`, 1 deployer, 5 investors |
| 4 | Faucet | Testnet USDC on the deployer address |
| 5 | `npm run deploy` | ERC-1155 demo token on Arc Testnet |
| 6 | `npm run mint` | Creates token id 0 and mints the issuer's first unit |
| 7 | `npm run fund` | Tops each investor up to one unit plus gas (3.90 USDC) |
| 8 | `npm run buy` | A real purchase per investor: deposit 3.85 USDC for one unit of 10,000 TZS, then mint the unit |
| 9 | `npm run receipts` | One receipt per settled purchase, with both transaction links |
| 10 | `npm run rent` | A rent run in TZS: snapshot, split by units, one payout per holder, receipts |
| 11 | `npm run dashboard` | `dashboard/index.html`, the public page |
| — | `npm run status` | Addresses, explorer links and live balances |

Scripts are re-runnable. State lives in `.state/`, which is ignored by git.

## 14.2 What you must do by hand

Three things a script cannot do:

1. **Create the API key.** Circle Console → Developers → API keys → create a
   testnet key. Put it in `.env` as `CIRCLE_API_KEY`.
2. **Save the recovery file.** `npm run entity-secret` writes
   `recovery/recovery_file_<uuid>.dat` (the script prints the name). Copy it
   to two offline places. Without it, the entity secret cannot be recovered.
3. **Fund the deployer.** Open https://faucet.circle.com, choose **Arc Testnet**,
   paste the deployer address from `npm run wallets`.

The deployer needs about 5 USDC for gas and for the demo bank transfer in
step 7. A faucet request gives 20 USDC.

## 14.3 Network facts

| Item | Arc Testnet | Arc mainnet |
| --- | --- | --- |
| Chain ID | `5042002` | `5042` |
| RPC | `https://rpc.testnet.arc.io` | `https://rpc.mainnet.arc.io` |
| Explorer | `https://explorer.testnet.arc.io` | `https://explorer.arc.io` |
| Faucet | `https://faucet.circle.com` | none |
| CCTP domain | `26` | `26` |
| Circle blockchain id | `ARC-TESTNET` | `ARC` |
| Gas token | USDC, 18 decimals (native view) | same |
| USDC ERC-20 interface | `0x3600000000000000000000000000000000000000`, 6 decimals | same address |

Native USDC and the ERC-20 USDC are one pool, shown two ways. Gas uses the
18-decimal view. Balances, transfers and display use the 6-decimal view. Never
add the two. The rules behind this table are in
[15. Circle AI skills](15-circle-ai-skills.md).

Two decimals traps, both in [02. Architecture](02-architecture.md):
the gas balance is 18 decimals and the ERC-20 view is 6. Never mix them.

## 14.4 The demo token is not a share

The deploy uses Circle's ERC-1155 template
(`aea21da6-0aa2-4971-9a1a-5098842b1248`). It has no transfer rules.
It is a demo for the video and the wallet wiring only.

A real share needs ERC-3643, identity claims and a compliance module.
See [05. Security token design](05-security-token-design.md).
Never sell a unit of the demo token.

## 14.5 Week 1 video shot list for the evidence pack

Circle asks for a video of one integration. Record this, in this order:

| Shot | What to show |
| --- | --- |
| 1 | Circle Console: the wallet set and its six wallets |
| 2 | `npm run wallets` output, then the deployer address on the Arc explorer |
| 3 | Faucet request, then the USDC balance on the explorer |
| 4 | `npm run deploy`, then the contract status changing to `COMPLETE` |
| 5 | The token contract page on `explorer.testnet.arc.io` |
| 6 | `npm run mint`: token 0 created, then the issuer's 1 unit |
| 7 | `npm run status`, as the closing frame with all addresses |

Keep it under three minutes. Say the words "Circle Contracts", "Arc Testnet"
and "developer-controlled wallets" out loud. Those are the three things the
reviewer is checking for.

## 14.6 Week 1 evidence to save

- [ ] Screenshot of the wallet set in Circle Console
- [ ] Deployer address and its explorer page
- [ ] Contract address and its explorer page
- [ ] Deploy transaction hash
- [ ] The video from 14.5
- [ ] `npm run status` output, pasted into the grant notes
- [ ] `npm run mint` output: the issuer holds 1 unit and each investor holds 0

## 14.7 Mint details

- The mint call is `mintTo(address,uint256,string,uint256)`: to, token id, uri, amount.
- The first mint must pass `type(uint256).max` as the token id. That creates id 0.
  Every later mint passes `0`. The script reads `nextTokenIdToMint()` and works this out.
- The issuer mints one unit for itself. That is the call that creates token 0.
  Investors get no free unit: every investor unit has a payment behind it.
- Units are whole numbers. This template has no decimals. Do not show them as dollars.
- The script reads the chain balance before it mints, so a re-run mints nothing extra.
- A read returns `outputValues: null` and `outputData` as hex. The script decodes the hex.

## 14.8 Week 2: the subscription flow

One investor buys units in three steps. The scripts run all three.

| Step | What happens | Where it is recorded |
| --- | --- | --- |
| Deposit | The investor wallet sends 3.85 USDC to the offering wallet | `depositTxHash` in `.state/purchases.json` |
| Credit | We record the cash, the price and the units. Only after the transfer is `COMPLETE` | The same file, `depositTxId` |
| Mint | The offering wallet calls `mintTo` and sends the unit to the investor | `mintTxHash`, then `settledAt` |

Demo terms, in `scripts/lib/terms.mjs`:

| Term | Value |
| --- | --- |
| The offering | Sinza 2-bedroom flat (demo), Dar es Salaam |
| One unit | 10,000 TZS |
| Demo rate | 1 USDC = 2,600 TZS (fixed) |
| Price per unit in USDC | 3.85 USDC |
| Units per ticket | 1 |
| Gas float left in the investor wallet | 0.05 USDC |
| Offering wallet | The deployer wallet `0xa892…ac43` |

The offering wallet is also the deposit address. In production each investor
gets their own deposit address, and a webhook starts the credit. Here the script
reads the transaction state and the balances, so a reviewer can follow it.

The totals after the run: 5 subscriptions, 19.25 USDC received, 5 units issued,
and every investor holds 1 unit (10,000 TZS). The issuer holds 1 unit, so the
token supply is 6.

The demo rate is fixed at 2,600 TZS per USDC. A real product quotes the rate
from the bank or the payment provider, several times a day. Every screen says
"demo rate" next to the number.

Rules the script follows:

1. State goes to `.state/purchases.json` after every step. A re-run resumes a
   half-done purchase and skips a settled one.
2. Each write keeps its own idempotency key in the state file, so a retry
   returns the first result and never pays twice.
3. The script reads the units back from the token contract. It never trusts its
   own ledger.
4. A wallet with too little USDC is reported, and the script stops after the
   other investors, with exit code 1.
5. `npm run fund` records every send in `.state/funding.json`. A wallet with a
   completed send is skipped on every later run, even after it spends the money.

`npm run fund` sends 2.70 USDC from the deployer wallet to each investor. Here
the deployer stands in for the bank. It keeps 2 USDC for mint gas. On mainnet
the money comes from Circle Mint or a bank wire, never from a wallet we control.

The Circle faucet API (`requestTestnetTokens`) is not in the flow. On a test key
it answered `403 Forbidden`, then a rate limit error. Fill the deployer by hand
at https://faucet.circle.com instead.

## 14.9 Week 2 video shot list

### Step 0: reset the run before you record

A finished demo moves no money. `npm run fund` prints "already funded" and
`npm run buy` prints "already bought", so the video shows no movement. Move the
state files to the archive first. The scripts then start from an empty ledger.

```bash
mkdir -p .state/archive
mv .state/purchases.json .state/archive/purchases-run1.json
mv .state/funding.json .state/archive/funding-run1.json
```

Keep the two files. They are the evidence of the first run. Do not change the
wallets. Each investor holds 0 units and 0.05 USDC after the first run.

Expect these numbers in the recording: 3.90 USDC in each investor wallet after
shot 1, 0.05 USDC and 1 unit after shot 3, and about 19.7 USDC in the offering
wallet after shot 7.

| Shot | What to show |
| --- | --- |
| 1 | `npm run fund`: each investor wallet gets USDC |
| 2 | One investor address on the explorer, now holding USDC |
| 3 | `npm run buy`: the five deposits, then the five mints |
| 4 | The deposit transaction on the explorer: 3.85 USDC, from investor to offering wallet |
| 5 | The mint transaction on the explorer: 1 unit to the investor |
| 6 | `npm run receipts`: one receipt with the deposit link, the mint link and 10,000 TZS per unit |
| 7 | `npm run status`: five investors with 1 unit each, and 5 subscriptions settled |

Say "the investor pays in USDC, we credit the order, and the token is minted to
their wallet" while shot 3 runs. Keep it under three minutes.

## 14.10 Week 2 evidence to save

- [ ] Deposit transaction hash and its explorer page
- [ ] Mint transaction hash and its explorer page
- [ ] `npm run receipts` output, one full receipt
- [ ] `npm run status` output: five investors, 1 unit each
- [ ] The week 2 video

## 14.11 Known limits of these steps

- The token has no rules. It is a demo. A purchase here is not a sale.
- The offering wallet and the deposit address are the same wallet. A separate
  deposit address per investor, and the webhook that credits it, come with the
  service in milestone 1.
- The ledger is one JSON file. It is enough for a video, not for money. The
  database replaces it before any real investor.
- Gas Station is not on. It needs a user-controlled SCA wallet, and it arrives
  with investor onboarding in milestone 1. For now the deployer pays the mint
  gas and the investor pays a few cents of USDC for the deposit.
- There is no KYC, no accreditation claim and no lockup in the code. The demo
  token cannot enforce them.
- The deployer wallet is an SCA. Arc supports it, and it keeps one account type
  across the whole demo.

## 14.12 If a step fails

| Symptom | Cause | Fix |
| --- | --- | --- |
| `401` on preflight | Key is wrong or is a mainnet key | Make a testnet key |
| `Missing in .env` | `.env` not created | Copy `.env.example` to `.env` |
| Deploy stays `PENDING` | Deployer has no USDC for gas | Use the faucet, wait one minute |
| Deploy `FAILED` | Wrong template parameter | Check the response body, then re-run |
| `No deployer wallet` | Step 3 was skipped | `npm run wallets` |
| Circle error `175404` | A `TEST_API_KEY` on mainnet, or a `LIVE_API_KEY` on testnet | Match the key prefix to the network |
| Circle error `175004` | The contract is already deployed | Reuse the address in `.state/demo-token.json` |
| Circle error `175009` | The deploy is still running | Keep polling `getContract()` |
| `STUCK` on a transaction | The fee is below the chain rate | Cancel or accelerate the transaction |
| A wallet shows no balance | `getWallet` never returns a balance | Use `getWalletTokenBalance` |
| `fund` says the deployer is short | The deployer holds less than 4.70 USDC | Fill it at https://faucet.circle.com |
| `buy` says an investor has too little USDC | The wallet did not get its 2.70 USDC | Run `npm run fund` again |
| `buy` stops after one investor | That transaction failed. The reason is in the message | Fix the cause, then re-run. The settled purchases are skipped |
| `buy` refuses to start | You changed the price or the units in the script | Delete `.state/purchases.json`, or put the old values back |
| `rent` says the payout wallet is short | The deployer holds less than the rent plus 1 USDC | Run a smaller rent, or fill the deployer at https://faucet.circle.com |
| `rent` says no units held | `.state/purchases.json` has no settled purchase, or the token is gone | Run `npm run buy` first |
| `rent` says the run is already paid | The same amount and period ran before | Use another amount, or delete that run from `.state/distributions.json` |

## 14.13 Week 3: rent distribution

The monthly flow in [6. Money flows](06-money-flows.md) §6.2, with five holders.

`npm run rent` does these steps, in this order. The amount is in TZS: `npm run rent -- 300 1` for 300 TZS as run 1. With no amount it pays the rent due on the units held (60 TZS per unit).

1. **Snapshot.** Read the block number from the Arc RPC, then read every
   holder's units with one `balanceOfBatch` call. The block and the unit counts
   are saved before any money moves. A purchase after this point does not change
   this payout.
2. **Split.** Each line is `rent x units / total units`, rounded down. The
   remainder is the dust. It stays in the reserve, never goes to a person.
3. **Check the reserve.** The payout wallet must hold the rent plus 0.20 USDC
   for gas. The run stops before it sends anything if it does not.
4. **Pay.** One USDC transfer per holder, all from the payout wallet, with one
   idempotency key per line. Each line waits for `COMPLETE` before the next one
   starts.
5. **Read back.** The script reads each wallet's USDC after the transfer and
   stores the before and after values. It never trusts its own ledger.
6. **Receipt.** One small receipt per holder: period, units, rent paid, tx link.

The payout wallet is the deployer wallet `0xa892…ac43`. On mainnet this is the
offering's Gateway unified balance, filled by Circle Mint when the manager sends
the rent.

The run id is the month, the TZS amount and a label: `rent-2026-12-300tzs-1`.
A re-run of the same id prints "already paid" and sends nothing. A second run
for the same month needs a new label, `npm run rent -- 300 2`. The label is
what stops an accidental double payment.

The test run on 2026-12-11: 300 TZS (0.115385 USDC) over 5 units held by 5
owners, so 60 TZS each (0.023077 USDC). Snapshot block 76710414, dust 0 TZS.
The data is in `.state/distributions.json`.

`npm run dashboard` reads the chain and Circle again and writes
`dashboard/index.html`. It is one static file: no server, no API key, no
JavaScript. Open it in a browser or put it on any static host. It shows units
outstanding, holders, rent distributed, the payout wallet balance, the last run
with its snapshot block, one row per holder with their payout link, and every
run so far.

## 14.14 Week 3 video shot list

Record this after the week 2 video. Each owner holds 1 unit, 5 units in total,
so a 300 TZS rent pays 60 TZS to each owner.

| Shot | What to show |
| --- | --- |
| 1 | `npm run rent -- 300 2`: the snapshot block, the split, then five payouts |
| 2 | One payout transaction on the explorer: 60 TZS, from the payout wallet to an owner |
| 3 | The receipts block: one holder, the period, the units, the tx link |
| 4 | `npm run dashboard`: the page, top to bottom |

Say "rent arrives once, we snapshot who holds units, and every holder is paid in
the same run" while shot 1 runs. Say "this page needs no login" on shot 4.
Keep it under two minutes.

## 14.15 Week 3 evidence to save

- [ ] `npm run rent` output: snapshot block, five lines, receipts
- [ ] One payout transaction hash and its explorer page
- [ ] `dashboard/index.html`, or a screenshot of the page
- [ ] `.state/distributions.json`, copied out of the repo with the other evidence
- [ ] The week 3 video

## 14.16 Known limits of this week

- Five holders, not the 20 in the milestone. The demo wallet set is five.
- One unit per owner. Each demo wallet holds 0.05 USDC, so it cannot buy a
  second unit until the bank tops it up again.
- The demo rate is fixed at 2,600 TZS per USDC. A real quote moves every day.
- The run is one month and one amount. Two runs for the same month need two
  labels, so the state file never holds one run id twice.
- The rent is test USDC that already sits in the deployer wallet. No manager
  wire and no Circle Mint step. The flow starts at the payout wallet.
- The run is a loop of five transfers from one script. It is one command, one
  snapshot and one rate, but it is not one on-chain batch call. A batch
  contract needs an audit we do not have. The per-line keys give the same
  safety: one line can fail and be retried alone.
- The snapshot is a block number plus the unit balances read at that moment.
  There is no event index, so a transfer in the same block could be missed. A
  webhook and an indexer fix this in milestone 2.
- No screening step. Every holder is paid. The rules in §6.2 say one flagged
  holder pauses the batch; that needs a screening vendor.
- The dashboard is a static file. It is only as fresh as the last
  `npm run dashboard` and deploy. The page does not read the chain by itself.

## 14.17 Publish the dashboard

The dashboard is live at https://fraestate-dashboard.vercel.app. The landing
page is live at https://fraestate-landing.vercel.app. Each one is its own Vercel
project, in the `echain` scope. The update steps are in `site/README.md`.

What is uploaded:

| Path | Role |
| --- | --- |
| `dashboard/index.html` | The hub page. Made by `npm run dashboard`. Ignored by git |
| `dashboard/overview.html`, `owners.html`, `rent-runs.html`, `purchases.html` | The sub-pages. Also made by `npm run dashboard` |
| `dashboard/vercel.json` | Static config. No build step. Clean URLs are on |
| `landing/index.html`, `landing/img/` | The landing page and its images |
| `landing/vercel.json` | Static config. No build step |

A deploy is a snapshot. To update the live page: run a rent run if there is new
data, run `npm run dashboard`, then deploy again. Vercel serves `index.html` at
`/` by itself, so no redirect rule is needed.
