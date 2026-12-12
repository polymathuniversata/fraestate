# 15. Circle AI skills: the rules we build with

Circle publishes open skills: short instruction files for AI coding tools.
Each skill holds the correct calls, the order of the calls, and the known traps
for one Circle product. The page is
https://developers.circle.com/ai/skills; the files are in
https://github.com/circlefin/skills.

We use these skills as our build standard. This doc says which skill covers
which part of Fraestate, and which rules we adopt in our own code.

## 15.1 Install the skills

Claude Code:

```bash
/plugin marketplace add circlefin/skills
/plugin install circle-skills@circle
```

Any other machine with the Vercel skills CLI:

```bash
npx skills add circlefin/skills
```

We ran the CLI in this repo on 2026-12-10. It copied 20 skills into two
folders, `.agents/skills/` and `.claude/skills/`. Both held the same text, about
2.2 MB in total. We kept one copy.

| Path | Keep? | Why |
| --- | --- | --- |
| `.agents/skills/<skill>/SKILL.md` | **Yes** | The plain agent folder. No tool owns it, so any agent can read it |
| `.claude/skills/<skill>/SKILL.md` | No, removed | Only Claude Code reads this folder. We do not use it |
| `skills-lock.json` | **Yes, commit it** | Pins the source commit and a hash for each skill |

If we start to use Claude Code, add that copy back in one command. It reads the
same lock file, so it installs the same versions:

```bash
npx skills add circlefin/skills -a claude
```

It installed 20 skills, not only the Circle product skills. Some are for the
Circle CLI and agent wallets, which we do not use yet.

The Freebuff client does not load `.agents/skills` itself. It reads `AGENTS.md`.
So keep the read-by-URL step below.

No plugin? Read the skill file directly, from the repo copy or from the source.
Read it before you write Circle code, not after.

```
.agents/skills/<skill>/SKILL.md
https://raw.githubusercontent.com/circlefin/skills/master/plugins/circle/skills/<skill>/SKILL.md
```

Refresh the copies with `npx skills update`, or read the source file to be sure
it is current.

Pair the skill with the Circle MCP server for live SDK signatures, addresses
and chain ids:

```json
{ "mcpServers": { "circle": { "url": "https://api.circle.com/v1/codegen/mcp" } } }
```

## 15.2 Which skill for which job

| Fraestate job | Skill | Business logic it settles |
| --- | --- | --- |
| Treasury and investor wallets | `use-developer-controlled-wallets` | Who holds the keys, how we sign, how we wait for a transfer before we credit a ledger |
| Wallet type choice (investor app) | `use-circle-wallets`, `use-user-controlled-wallets`, `use-modular-wallets` | Custody model, and whether Gas Station can pay the investor's gas |
| Share token, vault, escrow | `use-smart-contract-platform` | Deploy from a template or bytecode; poll the contract; monitor events |
| Arc mainnet and testnet work | `use-arc` | Chain ids, USDC as gas, the two USDC views, CCTP domain 26 |
| Deposit from Base or Polygon | `bridge-stablecoin` | Burn-and-mint on CCTP V2; never V1 unless the chain forces it |
| One USDC balance across chains | `use-gateway` | When a treasury sweep is a transfer and when it is a Gateway balance move |
| USDC transfers and approvals | `use-usdc` | Read the balance, approve, transfer, in the right order |
| AI agent billing | `accept-agent-payments`, `use-gateway` | x402 and nanopayments |
| Not covered by a skill | EURC | Read https://developers.circle.com/stablecoins/what-is-eurc.md |

## 15.3 Rules we adopt in our code

These come from the skills. They are not style choices. Each one prevents a
bug we would otherwise ship.

| Rule | Why it matters to the business |
| --- | --- |
| Default to testnet. Ask before any mainnet write. | A mainnet mistake moves real investor money. |
| Never log, commit or print the API key, the entity secret or a private key. `.env*`, `recovery_file_*.dat` and `.pem` stay ignored. | One leaked secret empties the treasury wallets. |
| Keep recovery files outside the repo folder. | The repo gets cloned, zipped and shared. |
| One UUID v4 `idempotencyKey` per write, never reused across different requests. | A retry must not pay an investor twice. |
| `getWallet` and `listWallets` never return a balance. Use `getWalletTokenBalance`. | We once could show a funded wallet as empty. |
| Poll `getContract()` until `status` is `COMPLETE` or `FAILED`. Read `deploymentErrorReason` on failure. | The deploy call only starts the deploy. |
| Wait for a terminal transaction state (`COMPLETE`, `FAILED`, `DENIED`, `CANCELLED`) before we write to the ledger. `CONFIRMED` is not the end. | Ledger and chain must agree. |
| On Arc, USDC is one pool with two views: native 18 decimals for gas, ERC-20 6 decimals at `0x3600…0000` for money. Never add them. | Double counting. |
| `deployContract` `name` is letters and digits only. | A space or colon can fail the call. |
| Fee is `{ type: "level", config: { feeLevel: "MEDIUM" } }`. Never a flat `feeLevel`. | The call is rejected. |
| Bytecode starts with `0x`; constructor types and order match the ABI exactly. | A wrong order can deploy a broken contract. |
| Prefer an audited Circle template over custom bytecode. Say so when we use custom bytecode that has no audit. | Cheaper audit, less risk. |
| Page every list call with `pageSize` and `pageAfter` until there is no cursor. | A cap table read that stops at page one loses holders. |
| Use webhooks for state changes. Polling is the fallback. Act only on a terminal state, and verify `X-Circle-Signature`. | Fast credit, no double credit. |
| ABI function signatures have no spaces: `transfer(address,uint256)`. | A wrong signature reverts and burns gas. |
| `queryContract` returns `outputData` as hex, and `outputValues` can be `null`. Decode the hex. | A read that trusts `outputValues` shows every balance as empty. |
| On the ERC-1155 template, the first `mintTo` takes `type(uint256).max` as the id to create token 0. Later mints use `0`. | The first mint fails without this. |
| Use integer math for 18-decimal amounts: `10n ** 18n`. | Rounding loses money. |
| Keep the API key and entity secret on the server. | A browser can read anything it is given. |
| Read the units of many wallets with one `balanceOfBatch` call, not one call per wallet. Decide the address order before the call, because the answer has no names. | Five calls become one, and the payout snapshot matches the payment list. |
| A payout snapshot needs a block number. Take it from `eth_blockNumber` on the Arc RPC, and store it with the unit counts. `getTransaction` also returns `blockHeight`, for the receipt. | "Paid as of the latest block" is not a snapshot. |

## 15.4 How this changes our documents

| Doc | Change |
| --- | --- |
| 02. Architecture | Wallet reads use `getWalletTokenBalance`; wallet objects hold no balance |
| 05. Security token design | Deploy names are alphanumeric; template first, bytecode with audit |
| 06. Money flows | Every payout waits for a terminal state and carries one idempotency key |
| 09. Security ops | Secrets, recovery files and the testnet-first rule are launch blockers |
| 14. Testnet sprint runbook | Arc mainnet row, CCTP domain, Circle error codes |

## 15.5 The check before and after a Circle change

Before:

1. Name the Circle product and the skill.
2. Read the skill file, and the reference it points to for the task.
3. Say which network, which wallet and which amount.
4. For a mainnet write or a fund movement, get a person to approve it.

After:

1. Wait for a terminal state. Do not report success early.
2. Read the balance back from Circle, not from our own ledger.
3. Store the address, the transaction id and the contract id in `.state/` or
   the database.
4. Note any new trap in this doc.

Decision (2026-12-10): the skills live in the repo, and every task still reads
the `SKILL.md` file at the start. The install does not change how this client
works. `AGENTS.md` tells an agent where to look.

## 15.6 What to do with `skills-lock.json`

1. **Commit it.** It is small (about 7 KB), and it records the GitHub repo, the
   commit `a045767…`, the path and a hash for each skill. It is the receipt.
2. **Do not edit it by hand.** The CLI writes it.
3. **Restore on a new machine** with `npx skills install`. That writes the same
   copies into `.agents/skills/`. Delete the folder and run this to check.
4. **Refresh** with `npx skills update`. Then read the diff before you commit. A
   changed skill can change a rule in this doc.
5. **Commit the skill copies too.** They are 1.1 MB of text. A reviewer can read
   them offline, and the hash in the lock file proves they are the real files.

Keep `.agents/` out of any ignore rule. Never put a secret there.
