// Week 2, step 7: print one receipt per settled subscription. No network calls.
import { readState, explorerTx, explorerAddress, formatUsdc, formatTzs, toMinor, minorToTzs } from "./lib/config.mjs";
import { UNIT_TZS } from "./lib/terms.mjs";

const state = readState("purchases.json");
const settled = (state?.purchases ?? []).filter((p) => p.settledAt);
if (settled.length === 0) {
  console.log("No settled purchase yet. Run `npm run buy`.");
  process.exit(0);
}

for (const p of settled) {
  console.log(`Receipt — Demo Investor ${String(p.index).padStart(2, "0")}`);
  console.log(`  offering      ${state.offering}`);
  console.log(`  wallet        ${p.address}`);
  const rate = p.tzsPerUsdc ?? state.tzsPerUsdc;
  console.log(`  paid          ${formatUsdc(toMinor(p.usdcPaid))} USDC`);
  console.log(`  paid in TZS   ${formatTzs(minorToTzs(toMinor(p.usdcPaid), rate))} at ${rate} TZS per USDC`);
  console.log(`  price         ${formatTzs(p.unitTzs ?? UNIT_TZS)} per unit`);
  console.log(`  units bought  ${p.units}`);
  console.log(`  units held    ${p.unitsBalance}`);
  console.log(`  deposit tx    ${p.depositTxHash ? explorerTx(p.depositTxHash) : "not on chain yet"}`);
  console.log(`  mint tx       ${p.mintTxHash ? explorerTx(p.mintTxHash) : "not on chain yet"}`);
  console.log(`  date          ${p.settledAt}`);
  console.log("");
}

const usdc = settled.reduce((sum, p) => sum + toMinor(p.usdcPaid), 0n);
const units = settled.reduce((sum, p) => sum + BigInt(p.units), 0n);
console.log(`Total: ${settled.length} subscriptions, ${formatUsdc(usdc)} USDC, ${units} units.`);
console.log(`  (${formatTzs(minorToTzs(usdc, state.tzsPerUsdc ?? 2600))} at the demo rate)`);
console.log(`Offering wallet: ${explorerAddress(state.offeringWallet)}`);
