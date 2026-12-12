// Week 3, step 8: one rent run, priced in TZS. Snapshot the units, split the
// rent, pay each holder. The payout wallet is the deployer (the offering wallet).
// On mainnet it is a Gateway balance, filled when the manager sends the rent.
// Testnet only. Safe to re-run: a paid line is skipped and a part-done line resumes.
//
// Usage: npm run rent -- 300 1     (rent in TZS, then a run label)
// The label is the guard against a double payment: a second run needs a new label.
import { randomUUID } from "node:crypto";
import {
  requireEnv,
  loadEnv,
  readState,
  writeState,
  explorerTx,
  explorerAddress,
  toMinor,
  fromMinor,
  formatUsdc,
  formatTzs,
  tzsToMinor,
  minorToTzs,
  USDC_ADDRESS,
} from "./lib/config.mjs";
import {
  makeWalletClient,
  makeContractClient,
  usdcMinor,
  waitForTransaction,
  arcBlockNumber,
  unitsBatch,
} from "./lib/circle.mjs";
import { OFFERING, TZS_PER_USDC, RENT_PER_UNIT_TZS, TOKEN_ID } from "./lib/terms.mjs";

loadEnv();
requireEnv("CIRCLE_API_KEY", "CIRCLE_ENTITY_SECRET");

const RENT_ARG = process.argv[2]; // rent for this run, in TZS
const LABEL = process.argv[3] ?? "1";
const PERIOD = "2026-12";
const KEEP_IN_RESERVE = toMinor("0.20");
const STATE_FILE = "distributions.json";

const wallets = readState("testnet-wallets.json");
const token = readState("demo-token.json");
if (!wallets?.deployer?.id || !wallets?.investors?.length || !token?.contractAddress) {
  console.error("Need the wallets and the demo token. Run `npm run wallets` and `npm run deploy`.");
  process.exit(1);
}

const blockchain = token.blockchain ?? "ARC-TESTNET";
const walletClient = makeWalletClient();
const contractClient = makeContractClient();
const fee = { type: "level", config: { feeLevel: "MEDIUM" } };

const state = readState(STATE_FILE) ?? { runs: [] };

let run = null;

// 1. Snapshot first, pay second. Record the block before any money moves.
const addresses = wallets.investors.map((w) => w.address);
const units = await unitsBatch(contractClient, {
  blockchain,
  address: token.contractAddress,
  tokenId: TOKEN_ID,
  addresses,
});
const totalUnits = units.reduce((sum, n) => sum + BigInt(n), 0n);
if (totalUnits === 0n) {
  console.error("No units held by the investors. Run `npm run buy` first.");
  process.exit(1);
}

const rentTzs = RENT_ARG ? Number(RENT_ARG) : RENT_PER_UNIT_TZS * Number(totalUnits);
const rentMinor = tzsToMinor(rentTzs, TZS_PER_USDC);
const runId = `rent-${PERIOD}-${rentTzs}tzs-${LABEL}`;

run = state.runs.find((r) => r.id === runId);

if (run?.lines.every((l) => l.txHash)) {
  console.log(`Run ${runId} is already paid: ${run.lines.length} holders, ${formatTzs(rentTzs)}.`);
  console.log(`For a new run, use another label: npm run rent -- ${rentTzs} ${Number(LABEL) + 1}`);
  process.exit(0);
}

if (!run) {
  const reserve = await usdcMinor(walletClient, wallets.deployer.id);
  if (reserve < rentMinor + KEEP_IN_RESERVE) {
    console.error(`The payout wallet holds ${formatUsdc(reserve)} USDC.`);
    console.error(`This run needs ${formatUsdc(rentMinor + KEEP_IN_RESERVE)} USDC. Run a smaller rent.`);
    process.exit(1);
  }

  const snapshotBlock = await arcBlockNumber();
  const lines = [];
  let paid = 0n;
  for (const [i, investor] of wallets.investors.entries()) {
    // Round down per line. The dust stays in the reserve.
    const minor = (rentMinor * BigInt(units[i])) / totalUnits;
    paid += minor;
    lines.push({
      index: i + 1,
      address: investor.address,
      walletId: investor.id,
      units: units[i],
      amount: fromMinor(minor),
      tzs: minorToTzs(minor, TZS_PER_USDC),
      usdcBefore: formatUsdc(await usdcMinor(walletClient, investor.id)),
    });
  }

  run = {
    id: runId,
    period: PERIOD,
    offering: readState("purchases.json")?.offering ?? OFFERING,
    payer: wallets.deployer.address,
    rent: fromMinor(rentMinor),
    rentTzs,
    tzsPerUsdc: TZS_PER_USDC,
    totalUnits: Number(totalUnits),
    snapshotBlock,
    dust: fromMinor(rentMinor - paid),
    dustTzs: minorToTzs(rentMinor - paid, TZS_PER_USDC),
    createdAt: new Date().toISOString(),
    lines,
  };
  state.runs.push(run);
  writeState(STATE_FILE, state);

  console.log(`Rent run ${runId}`);
  console.log(`  rent        ${formatTzs(rentTzs)} (${formatUsdc(rentMinor)} USDC)`);
  console.log(`  units       ${totalUnits} held by ${lines.length} wallets, ${formatTzs(RENT_PER_UNIT_TZS)} per unit`);
  console.log(`  snapshot    block ${snapshotBlock}, before any transfer`);
  console.log(`  dust        ${formatTzs(run.dustTzs)} stays in the reserve`);
  console.log("");
} else {
  console.log(`Rent run ${runId} is part done. Finishing it.`);
  console.log("");
}

// 2. Pay each line from one run. One key per line, so a retry never pays twice.
for (const line of run.lines) {
  const label = `Investor ${String(line.index).padStart(2, "0")}`;
  if (line.txHash) {
    console.log(`${label}  ${line.address}  already paid  ${formatTzs(line.tzs)}`);
    continue;
  }

  line.idempotencyKey = line.idempotencyKey ?? randomUUID();
  writeState(STATE_FILE, state);

  if (!line.txId) {
    const res = await walletClient.createTransaction({
      walletId: wallets.deployer.id,
      tokenAddress: USDC_ADDRESS,
      blockchain,
      destinationAddress: line.address,
      amount: [line.amount],
      fee,
      refId: `fraestate rent ${run.period} #${line.index}`,
      idempotencyKey: line.idempotencyKey,
    });
    line.txId = res.data?.id;
    writeState(STATE_FILE, state);
  }

  const tx = await waitForTransaction(walletClient, line.txId, `rent line ${line.index}`);
  line.txHash = tx.txHash ?? null;
  line.blockHeight = tx.blockHeight ?? null;
  line.paidAt = new Date().toISOString();

  // 3. Read the money back from Circle, not from our own ledger.
  line.usdcAfter = formatUsdc(await usdcMinor(walletClient, line.walletId));
  writeState(STATE_FILE, state);
  console.log(`${label}  ${line.address}  ${line.units} unit  pays ${formatTzs(line.tzs)}`);
  console.log(`  balance ${line.usdcBefore} -> ${line.usdcAfter} USDC`);
  if (line.txHash) console.log(`  ${explorerTx(line.txHash)}`);
}

// 4. One receipt per holder.
const totalPaid = run.lines.reduce((sum, l) => sum + toMinor(l.amount), 0n);
console.log("");
console.log(`Rent receipts — ${run.period} — ${run.offering}`);
for (const line of run.lines) {
  console.log(`  Receipt ${run.period} / holder ${line.index}`);
  console.log(`    ${line.address}`);
  console.log(`    ${line.units} unit of the flat`);
  console.log(`    rent ${formatTzs(line.tzs)} (${formatUsdc(toMinor(line.amount))} USDC)`);
  console.log(`    ${line.txHash ? explorerTx(line.txHash) : "not paid yet"}`);
}
console.log("");
console.log(`Paid ${formatTzs(minorToTzs(totalPaid, TZS_PER_USDC))} to ${run.lines.length} holders, dust ${formatTzs(run.dustTzs)}.`);
console.log(`Snapshot block ${run.snapshotBlock}. Payout wallet: ${explorerAddress(run.payer)}`);
console.log("Next: npm run dashboard");
