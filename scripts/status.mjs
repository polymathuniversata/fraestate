// Shows what the sprint has built so far, with links for the evidence pack.
// Balances come from Circle and from the token contract, never from .state/.
import { requireEnv, loadEnv, readState, explorerAddress, formatUsdc, toMinor } from "./lib/config.mjs";
import { makeWalletClient, makeContractClient, usdcMinor, unitsBatch } from "./lib/circle.mjs";

loadEnv();
requireEnv("CIRCLE_API_KEY", "CIRCLE_ENTITY_SECRET");

const wallets = readState("testnet-wallets.json");
const token = readState("demo-token.json");
const purchases = readState("purchases.json");
if (!wallets) {
  console.log("No wallets yet. Run: npm run wallets");
  process.exit(1);
}

console.log("Wallet set:", wallets.walletSetId);
console.log("Deployer :", wallets.deployer.address, explorerAddress(wallets.deployer.address));
for (const [i, w] of wallets.investors.entries()) {
  console.log(`Investor ${i + 1}:`, w.address);
}
console.log("");
console.log("Unit token     :", token?.contractAddress ?? "not deployed yet");
if (token?.contractAddress) console.log("Explorer        :", explorerAddress(token.contractAddress));
console.log("");

const walletClient = makeWalletClient();
const contractClient = makeContractClient();
const blockchain = token?.blockchain ?? "ARC-TESTNET";

// One batch read for all five unit balances.
const units = token?.contractAddress
  ? await unitsBatch(contractClient, {
      blockchain,
      address: token.contractAddress,
      addresses: wallets.investors.map((w) => w.address),
    })
  : [];

const settled = (purchases?.purchases ?? []).filter((p) => p.settledAt);
const paid = settled.reduce((sum, p) => sum + toMinor(p.usdcPaid), 0n);

console.log("Live balances");
console.log(`  offering wallet  ${formatUsdc(await usdcMinor(walletClient, wallets.deployer.id))} USDC`);
for (const [i, investor] of wallets.investors.entries()) {
  const usdc = await usdcMinor(walletClient, investor.id);
  const held = units[i] ?? 0;
  const bought = settled.some((p) => p.address === investor.address);
  console.log(`  Investor ${i + 1}  ${formatUsdc(usdc)} USDC  ${held} unit${held === 1 ? "" : "s"}${bought ? "  (paid)" : ""}`);
}

console.log("");
console.log(`Subscriptions settled: ${settled.length}, ${formatUsdc(paid)} USDC`);
console.log("Receipts: npm run receipts");
