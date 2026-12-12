# Fraestate — rules for coding agents

Read `docs/README.md` first. The docs are the source of truth.

## Before you write Circle code

1. Find the job in the table in `docs/15-circle-ai-skills.md` §15.2.
2. Read that Circle skill file. It is in the repo at
   `.agents/skills/<skill>/SKILL.md`. If it is missing, read
   `https://raw.githubusercontent.com/circlefin/skills/master/plugins/circle/skills/<skill>/SKILL.md`.
   This client does not load skill folders by itself, so open the file yourself.
3. Read the rules in §15.3. They are not style choices.

## Hard rules

- Testnet first. Ask a person before any mainnet write or any fund movement.
- Never print, log or commit `CIRCLE_API_KEY`, `CIRCLE_ENTITY_SECRET` or a private key.
  `.env`, `recovery/` and `.state/` stay out of git.
- One UUID v4 `idempotencyKey` per write. Never reuse it for another request.
- A wallet object has no balance. Use `getWalletTokenBalance`.
- Poll `getContract()` and `getTransaction()` to a terminal state before you report success.
- On Arc, USDC has one pool and two views: native 18 decimals for gas, ERC-20 6 decimals at
  `0x3600000000000000000000000000000000000000` for money. Never add them.
- Keep scripts re-runnable. Keep state in `.state/`.
- Use plain English in docs: short sentences, active voice.

## Checks

`npm run preflight`, `npm run status`, `node --check scripts/*.mjs`.
