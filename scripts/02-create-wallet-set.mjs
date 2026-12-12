// Week 1, step 2: one wallet set on Arc Testnet, one deployer, five demo investors.
// Safe to re-run: it reads .state/testnet-wallets.json and adds only what is missing.
import { randomUUID } from "node:crypto";
import { initiateDeveloperControlledWalletsClient } from "@circle-fin/developer-controlled-wallets";
import { requireEnv, env, loadEnv, readState, writeState } from "./lib/config.mjs";

loadEnv();
requireEnv("CIRCLE_API_KEY", "CIRCLE_ENTITY_SECRET");

const STATE_FILE = "testnet-wallets.json";
const WALLET_SET_NAME = "fraestate-arc-testnet";
const INVESTOR_COUNT = 5;

const client = initiateDeveloperControlledWalletsClient({
  apiKey: env("CIRCLE_API_KEY"),
  entitySecret: env("CIRCLE_ENTITY_SECRET"),
});

const state = readState(STATE_FILE) ?? {
  blockchain: "ARC-TESTNET",
  walletSetId: null,
  deployer: null,
  investors: [],
};

if (!state.walletSetId) {
  const res = await client.createWalletSet({
    name: WALLET_SET_NAME,
    idempotencyKey: randomUUID(),
  });
  state.walletSetId = res.data?.walletSet?.id;
  if (!state.walletSetId) {
    console.error("No wallet set id in the response:", JSON.stringify(res.data, null, 2));
    process.exit(1);
  }
  writeState(STATE_FILE, state);
  console.log(`Wallet set created: ${state.walletSetId}`);
} else {
  console.log(`Wallet set already in state: ${state.walletSetId}`);
}

if (!state.deployer) {
  const res = await client.createWallets({
    walletSetId: state.walletSetId,
    blockchains: [state.blockchain],
    count: 1,
    accountType: "SCA",
    metadata: [{ name: "Fraestate Deployer", refId: "deployer" }],
    idempotencyKey: randomUUID(),
  });
  const wallet = res.data?.wallets?.[0];
  if (!wallet) {
    console.error("No wallet in the response:", JSON.stringify(res.data, null, 2));
    process.exit(1);
  }
  state.deployer = {
    id: wallet.id,
    address: wallet.address,
    accountType: wallet.accountType,
  };
  writeState(STATE_FILE, state);
  console.log(`Deployer wallet: ${wallet.address}`);
} else {
  console.log(`Deployer wallet already in state: ${state.deployer.address}`);
}

const missing = INVESTOR_COUNT - state.investors.length;
if (missing > 0) {
  const res = await client.createWallets({
    walletSetId: state.walletSetId,
    blockchains: [state.blockchain],
    count: missing,
    accountType: "SCA",
    metadata: Array.from({ length: missing }, (_, i) => ({
      name: `Demo Investor ${String(state.investors.length + i + 1).padStart(2, "0")}`,
      refId: `demo-investor-${state.investors.length + i + 1}`,
    })),
    idempotencyKey: randomUUID(),
  });
  for (const wallet of res.data?.wallets ?? []) {
    state.investors.push({
      id: wallet.id,
      address: wallet.address,
      accountType: wallet.accountType,
    });
  }
  writeState(STATE_FILE, state);
  console.log(`Investor wallets: ${state.investors.length} total`);
} else {
  console.log(`Investor wallets already in state: ${state.investors.length}`);
}

console.log("");
console.log("Wallet set:", state.walletSetId);
console.log("Deployer :", state.deployer.address);
for (const [i, w] of state.investors.entries()) {
  console.log(`Investor ${i + 1}:`, w.address);
}
console.log("");
console.log("Next: send testnet USDC to the deployer address.");
console.log("Faucet: https://faucet.circle.com (choose Arc Testnet)");
console.log("Then: npm run deploy");
