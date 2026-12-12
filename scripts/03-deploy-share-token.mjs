// Week 1, step 3: deploy the demo unit token with Circle Contracts on Arc Testnet.
// This is Circle's ERC-1155 template. It is a DEMO. It has no transfer rules.
// A real share needs ERC-3643. See docs/05-security-token-design.md.
import { randomUUID } from "node:crypto";
import { setTimeout as sleep } from "node:timers/promises";
import { initiateSmartContractPlatformClient } from "@circle-fin/smart-contract-platform";
import {
  requireEnv,
  env,
  loadEnv,
  readState,
  writeState,
  explorerAddress,
  explorerTx,
} from "./lib/config.mjs";

loadEnv();
requireEnv("CIRCLE_API_KEY", "CIRCLE_ENTITY_SECRET");

const ERC1155_TEMPLATE_ID = "aea21da6-0aa2-4971-9a1a-5098842b1248";
const STATE_FILE = "demo-token.json";
// Circle wants letters and digits only in this field. No spaces, no colons.
const CONTRACT_NAME = "FraestateDemoUnitsSinza";

const wallets = readState("testnet-wallets.json");
if (!wallets?.deployer?.id) {
  console.error("No deployer wallet. Run `npm run wallets` first.");
  process.exit(1);
}

let state = readState(STATE_FILE);
if (state?.contractAddress) {
  console.log(`Demo token already deployed: ${state.contractAddress}`);
  console.log(explorerAddress(state.contractAddress));
  process.exit(0);
}

if (!state) {
  state = { contractId: null, idempotencyKey: randomUUID(), transactionId: null };
  writeState(STATE_FILE, state);
}

const scp = initiateSmartContractPlatformClient({
  apiKey: env("CIRCLE_API_KEY"),
  entitySecret: env("CIRCLE_ENTITY_SECRET"),
});

if (!state.contractId) {
  const res = await scp.deployContractTemplate({
    id: ERC1155_TEMPLATE_ID,
    blockchain: "ARC-TESTNET",
    name: CONTRACT_NAME,
    walletId: wallets.deployer.id,
    templateParameters: {
      name: "Fraestate Demo Units — Sinza (demo)",
      defaultAdmin: wallets.deployer.address,
      primarySaleRecipient: wallets.deployer.address,
      royaltyRecipient: wallets.deployer.address,
      royaltyPercent: 0,
    },
    fee: { type: "level", config: { feeLevel: "MEDIUM" } },
    idempotencyKey: state.idempotencyKey,
  });

  const data = res.data ?? {};
  state.contractId = data.contractId ?? data.id ?? data.contractIds?.[0] ?? null;
  state.transactionId = data.transactionId ?? null;
  writeState(STATE_FILE, state);

  if (!state.contractId) {
    console.error("No contract id in the response:", JSON.stringify(data, null, 2));
    process.exit(1);
  }
  console.log(`Deploy started. Contract id: ${state.contractId}`);
}
if (state.transactionId) console.log(`Transaction: ${explorerTx(state.transactionId)}`);

const apiKey = env("CIRCLE_API_KEY");
for (let attempt = 1; attempt <= 40; attempt++) {
  const res = await fetch(`https://api.circle.com/v1/w3s/contracts/${state.contractId}`, {
    headers: { Authorization: `Bearer ${apiKey}` },
  });
  if (!res.ok) {
    console.error(`Status check failed: HTTP ${res.status}`);
    process.exit(1);
  }
  const contract = (await res.json()).data?.contract ?? {};
  console.log(`[${attempt}] status: ${contract.status ?? "unknown"}`);

  if (contract.status === "COMPLETE" && contract.contractAddress) {
    state = { ...state, contractAddress: contract.contractAddress, blockchain: contract.blockchain };
    writeState(STATE_FILE, state);
    console.log("");
    console.log("Demo unit token deployed.");
    console.log("Address :", contract.contractAddress);
    console.log("Explorer:", explorerAddress(contract.contractAddress));
    console.log("");
    console.log("Screenshot this for the grant evidence pack.");
    process.exit(0);
  }

  if (["FAILED", "CANCELLED", "DENIED"].includes(contract.status)) {
    console.error("Deploy did not complete. Check the wallet balance on Arc Testnet.");
    console.error("Faucet: https://faucet.circle.com");
    process.exit(1);
  }

  await sleep(6000);
}

console.error("Timed out waiting for the deploy. Re-run this script to check again.");
process.exit(1);
