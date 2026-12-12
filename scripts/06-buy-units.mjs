// Week 2, step 6: a demo investor buys one unit of the flat with TZS-priced USDC.
// Deposit USDC, credit the order, mint the units. Testnet only. Never sell a unit.
// Safe to re-run: a settled purchase is skipped, and a half-done one resumes.
import { randomUUID } from "node:crypto";
import {
  requireEnv,
  loadEnv,
  readState,
  writeState,
  explorerAddress,
  explorerTx,
  toMinor,
  fromMinor,
  formatUsdc,
  formatTzs,
  USDC_ADDRESS,
} from "./lib/config.mjs";
import { makeWalletClient, makeContractClient, usdcMinor, waitForTransaction, queryWords } from "./lib/circle.mjs";
import {
  OFFERING,
  TZS_PER_USDC,
  UNIT_TZS,
  UNIT_USDC,
  UNITS_PER_TICKET,
  GAS_FLOAT,
  TOKEN_ID,
  METADATA_URI,
} from "./lib/terms.mjs";

loadEnv();
requireEnv("CIRCLE_API_KEY", "CIRCLE_ENTITY_SECRET");

const PRICE_PER_UNIT = UNIT_USDC; // USDC price of one unit, from terms.mjs
const STATE_FILE = "purchases.json";

const wallets = readState("testnet-wallets.json");
const token = readState("demo-token.json");
if (!wallets?.deployer?.id || !wallets?.investors?.length || !token?.contractAddress) {
  console.error("Need the wallets and the demo token. Run `npm run wallets` and `npm run deploy`.");
  process.exit(1);
}

const blockchain = token.blockchain ?? "ARC-TESTNET";
const ticketMinor = toMinor(PRICE_PER_UNIT) * BigInt(UNITS_PER_TICKET);
const ticket = fromMinor(ticketMinor);
const needMinor = ticketMinor + toMinor(GAS_FLOAT);

const state = readState(STATE_FILE) ?? {
  offering: OFFERING,
  blockchain,
  offeringWallet: wallets.deployer.address,
  pricePerUnit: PRICE_PER_UNIT,
  unitTzs: UNIT_TZS,
  tzsPerUsdc: TZS_PER_USDC,
  unitsPerPurchase: UNITS_PER_TICKET,
  ticket,
  purchases: [],
};
if (
  state.pricePerUnit !== PRICE_PER_UNIT ||
  state.unitsPerPurchase !== UNITS_PER_TICKET ||
  state.tzsPerUsdc !== TZS_PER_USDC
) {
  console.error(`State file uses ${state.pricePerUnit} USDC per unit at ${state.tzsPerUsdc} TZS per USDC.`);
  console.error("Delete .state/purchases.json, or put the old terms back in scripts/lib/terms.mjs.");
  process.exit(1);
}

const walletClient = makeWalletClient();
const contractClient = makeContractClient();
const fee = { type: "level", config: { feeLevel: "MEDIUM" } };

// `npm run mint` creates token id 0. Without it every mint below reverts.
const nextTokenId = (await queryWords(contractClient, {
  blockchain,
  address: token.contractAddress,
  signature: "nextTokenIdToMint()",
}))[0] ?? 0n;
if (nextTokenId === 0n) {
  console.error("Token id 0 does not exist yet. Run `npm run mint` first.");
  process.exit(1);
}

async function unitsOnChain(address) {
  const words = await queryWords(contractClient, {
    blockchain,
    address: token.contractAddress,
    signature: "balanceOf(address,uint256)",
    parameters: [address, TOKEN_ID],
  });
  return Number(words[0] ?? 0n);
}

const short = [];

for (const [i, investor] of wallets.investors.entries()) {
  const label = `Demo Investor ${String(i + 1).padStart(2, "0")}`;
  const entry = state.purchases.find((p) => p.address === investor.address);
  if (entry?.settledAt) {
    console.log(`${label}  already bought ${entry.units} unit for ${formatTzs(entry.unitTzs ?? UNIT_TZS)}`);
    continue;
  }

  if (entry) {
    console.log("");
    console.log(`${label}  ${investor.address}  resuming a part-done purchase`);
  } else {
    const balance = await usdcMinor(walletClient, investor.id);
    if (balance < needMinor) {
      console.log(`${label}  ${investor.address}  has ${formatUsdc(balance)} USDC, needs ${formatUsdc(needMinor)}`);
      short.push(investor);
      continue;
    }
    console.log("");
    console.log(`${label}  ${investor.address}  buys ${UNITS_PER_TICKET} unit for ${formatTzs(UNIT_TZS)}`);
  }

  // 1. Deposit: the investor sends USDC to the offering wallet.
  let purchase = entry;
  if (!purchase) {
    purchase = {
      index: i + 1,
      address: investor.address,
      walletId: investor.id,
      units: UNITS_PER_TICKET,
      usdcPaid: ticket,
      unitTzs: UNIT_TZS,
      tzsPerUsdc: TZS_PER_USDC,
      unitsBefore: await unitsOnChain(investor.address),
      createdAt: new Date().toISOString(),
    };
    state.purchases.push(purchase);
    writeState(STATE_FILE, state);
  }

  if (!purchase.depositTxId) {
    // Write the key before the call. A retry then returns the first result.
    purchase.depositIdempotencyKey = purchase.depositIdempotencyKey ?? randomUUID();
    writeState(STATE_FILE, state);
    const res = await walletClient.createTransaction({
      walletId: investor.id,
      tokenAddress: USDC_ADDRESS,
      blockchain,
      destinationAddress: state.offeringWallet,
      amount: [ticket],
      fee,
      refId: `fraestate subscribe ${purchase.index}`,
      idempotencyKey: purchase.depositIdempotencyKey,
    });
    purchase.depositTxId = res.data?.id;
    writeState(STATE_FILE, state);
  }
  const depositTx = await waitForTransaction(walletClient, purchase.depositTxId, "deposit");
  purchase.depositTxHash = depositTx.txHash ?? purchase.depositTxHash ?? null;
  writeState(STATE_FILE, state);
  console.log(`  deposit ${formatUsdc(ticketMinor)} USDC for ${formatTzs(UNIT_TZS * UNITS_PER_TICKET)}`);
  if (purchase.depositTxHash) console.log(`  ${explorerTx(purchase.depositTxHash)}`);

  // 2. Credit and 3. mint happen only after the deposit is COMPLETE.
  if (!purchase.mintTxId) {
    purchase.mintIdempotencyKey = purchase.mintIdempotencyKey ?? randomUUID();
    writeState(STATE_FILE, state);
    const res = await walletClient.createContractExecutionTransaction({
      walletId: wallets.deployer.id,
      contractAddress: token.contractAddress,
      abiFunctionSignature: "mintTo(address,uint256,string,uint256)",
      abiParameters: [investor.address, TOKEN_ID, METADATA_URI, String(UNITS_PER_TICKET)],
      fee,
      refId: `fraestate issue ${purchase.index}`,
      idempotencyKey: purchase.mintIdempotencyKey,
    });
    purchase.mintTxId = res.data?.id;
    writeState(STATE_FILE, state);
  }
  const mintTx = await waitForTransaction(walletClient, purchase.mintTxId, "mint");
  purchase.mintTxHash = mintTx.txHash ?? purchase.mintTxHash ?? null;

  // 4. Read the units back from the chain. Never from our own ledger.
  purchase.unitsBalance = await unitsOnChain(investor.address);
  purchase.settledAt = new Date().toISOString();
  writeState(STATE_FILE, state);
  console.log(`  mint ${purchase.units} unit  ${purchase.mintTxHash ? explorerTx(purchase.mintTxHash) : ""}`);
  console.log(`  units: ${purchase.unitsBefore} -> ${purchase.unitsBalance}`);
}

const settled = state.purchases.filter((p) => p.settledAt);
const totalUsdc = settled.reduce((sum, p) => sum + toMinor(p.usdcPaid), 0n);
const totalUnits = settled.reduce((sum, p) => sum + BigInt(p.units), 0n);
const offeringBalance = await usdcMinor(walletClient, wallets.deployer.id);

console.log("");
console.log(`Purchase ledger — ${state.offering}`);
console.log(`  offering wallet : ${state.offeringWallet}  ${formatUsdc(offeringBalance)} USDC`);
console.log(`  subscriptions   : ${settled.length} settled, ${formatUsdc(totalUsdc)} USDC in total`);
console.log(`  units issued    : ${totalUnits}  (${formatTzs(Number(totalUnits) * UNIT_TZS)} of the flat)`);

if (short.length > 0) {
  console.log("");
  console.log("Not funded yet. Run `npm run fund` first:");
  for (const investor of short) console.log(`  ${investor.address}`);
  process.exit(1);
}

console.log("");
console.log("Screenshot this for the grant evidence pack. Receipts: npm run receipts");
console.log("Offering wallet: " + explorerAddress(state.offeringWallet));
