// Week 2, step 5: the testnet on-ramp. The deployer wallet acts as the bank and
// tops each investor up to one unit plus a gas float.
// On mainnet this money comes from M-Pesa or a bank payment, never from a wallet we control.
// Testnet only. Safe to re-run: a wallet that holds enough is skipped, and the
// send keeps its key and its target amount.
import { randomUUID } from "node:crypto";
import { setTimeout as sleep } from "node:timers/promises";
import {
  requireEnv,
  loadEnv,
  readState,
  writeState,
  explorerTx,
  toMinor,
  fromMinor,
  formatUsdc,
  USDC_ADDRESS,
} from "./lib/config.mjs";
import { makeWalletClient, usdcMinor, waitForTransaction } from "./lib/circle.mjs";
import { UNIT_USDC, GAS_FLOAT } from "./lib/terms.mjs";

loadEnv();
requireEnv("CIRCLE_API_KEY", "CIRCLE_ENTITY_SECRET");

const NEED = fromMinor(toMinor(UNIT_USDC) + toMinor(GAS_FLOAT)); // one unit plus gas
const NEED_MINOR = toMinor(NEED);
const KEEP_IN_DEPLOYER = toMinor("0.20"); // leave some USDC for mint gas
const STATE_FILE = "funding.json";

const wallets = readState("testnet-wallets.json");
if (!wallets?.investors?.length) {
  console.error("No investor wallets. Run `npm run wallets` first.");
  process.exit(1);
}

const walletClient = makeWalletClient();
const fee = { type: "level", config: { feeLevel: "MEDIUM" } };
const blockchain = wallets.blockchain ?? "ARC-TESTNET";
const state = readState(STATE_FILE) ?? { transfers: [] };
const short = [];

// Circle can show a balance a few seconds after the transaction is COMPLETE.
async function waitForBalance(walletId) {
  for (let attempt = 1; attempt <= 6; attempt++) {
    const balance = await usdcMinor(walletClient, walletId);
    if (balance >= NEED_MINOR) return balance;
    await sleep(5000);
  }
  return usdcMinor(walletClient, walletId);
}

for (const [i, investor] of wallets.investors.entries()) {
  const label = `Demo Investor ${String(i + 1).padStart(2, "0")}`;
  let balance = await usdcMinor(walletClient, investor.id);
  if (balance >= NEED_MINOR) {
    console.log(`${label}  ${investor.address}  ${formatUsdc(balance)} USDC  holds enough`);
    continue;
  }

  const topUp = NEED_MINOR - balance;
  const deployerBalance = await usdcMinor(walletClient, wallets.deployer.id);
  if (deployerBalance < topUp + KEEP_IN_DEPLOYER) {
    console.log(`${label}  ${investor.address}  needs ${formatUsdc(topUp)} USDC, the bank has ${formatUsdc(deployerBalance)}`);
    short.push(investor);
    continue;
  }

  // A send is recorded with its target. A later run with a new price tops up
  // again instead of skipping the wallet.
  let send = state.transfers.find((t) => t.address === investor.address && t.need === NEED);
  if (!send) {
    send = { address: investor.address, need: NEED, amount: formatUsdc(topUp) };
    state.transfers.push(send);
  }
  // Write the key before the call. A retry then returns the first result.
  send.idempotencyKey = send.idempotencyKey ?? randomUUID();
  writeState(STATE_FILE, state);

  if (!send.transactionId) {
    const res = await walletClient.createTransaction({
      walletId: wallets.deployer.id,
      tokenAddress: USDC_ADDRESS,
      blockchain,
      destinationAddress: investor.address,
      amount: [formatUsdc(topUp)],
      fee,
      idempotencyKey: send.idempotencyKey,
    });
    send.transactionId = res.data?.id;
    writeState(STATE_FILE, state);
  }

  const tx = await waitForTransaction(walletClient, send.transactionId, "funding transfer");
  send.txHash = tx.txHash ?? null;
  writeState(STATE_FILE, state);
  balance = await waitForBalance(investor.id);
  console.log(`${label}  ${investor.address}  added ${formatUsdc(topUp)} USDC  ${formatUsdc(balance)} USDC now`);
  if (send.txHash) console.log(`  ${explorerTx(send.txHash)}`);
  if (balance < NEED_MINOR) short.push(investor);
}

console.log("");
if (short.length > 0) {
  console.log(`These wallets are still short of ${formatUsdc(NEED_MINOR)} USDC:`);
  for (const investor of short) console.log(`  ${investor.address}`);
  console.log("Put more USDC on the deployer wallet: https://faucet.circle.com, Arc Testnet.");
  process.exit(1);
}

console.log("Every investor wallet holds enough for one unit. Next: npm run buy");
