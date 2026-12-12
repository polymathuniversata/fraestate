// Shared Circle calls for the demo flow. Rules come from docs/15-circle-ai-skills.md.
import { setTimeout as sleep } from "node:timers/promises";
import { initiateDeveloperControlledWalletsClient } from "@circle-fin/developer-controlled-wallets";
import { initiateSmartContractPlatformClient } from "@circle-fin/smart-contract-platform";
import { env, USDC_ADDRESS, toMinor } from "./config.mjs";

export function makeWalletClient() {
  return initiateDeveloperControlledWalletsClient({
    apiKey: env("CIRCLE_API_KEY"),
    entitySecret: env("CIRCLE_ENTITY_SECRET"),
  });
}

export function makeContractClient() {
  return initiateSmartContractPlatformClient({
    apiKey: env("CIRCLE_API_KEY"),
    entitySecret: env("CIRCLE_ENTITY_SECRET"),
  });
}

// A wallet object has no balance. Always read it with getWalletTokenBalance.
export function usdcAmount(tokenBalances, tokenAddress = USDC_ADDRESS) {
  const hit = (tokenBalances ?? []).find(
    (b) => (b.token?.tokenAddress ?? "").toLowerCase() === tokenAddress.toLowerCase(),
  );
  return hit?.amount ?? "0";
}

export async function usdcMinor(walletClient, walletId) {
  const res = await walletClient.getWalletTokenBalance({ id: walletId });
  return toMinor(usdcAmount(res.data?.tokenBalances));
}

const BAD_STATES = ["FAILED", "DENIED", "CANCELLED"];

// Wait for a terminal state. CONFIRMED is not the end.
export async function waitForTransaction(walletClient, id, label = "transaction") {
  for (let attempt = 1; attempt <= 60; attempt++) {
    const res = await walletClient.getTransaction({ id });
    const tx = res.data?.transaction ?? {};
    if (tx.state === "COMPLETE") return tx;
    if (BAD_STATES.includes(tx.state)) {
      throw new Error(`${label} ${id} ended as ${tx.state}. ${tx.errorReason ?? ""}`.trim());
    }
    if (attempt === 1 || attempt % 5 === 0) console.log(`  ${label}: ${tx.state ?? "unknown"}`);
    await sleep(3000);
  }
  throw new Error(`${label} ${id} did not finish in time. Re-run the script to check again.`);
}

// The current Arc block from the public RPC. The payout run records it before any transfer.
export async function arcBlockNumber(rpcUrl = "https://rpc.testnet.arc.io") {
  const res = await fetch(rpcUrl, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "eth_blockNumber", params: [] }),
  });
  const json = await res.json();
  if (!json.result) throw new Error(`Could not read the block number: ${JSON.stringify(json)}`);
  return Number(BigInt(json.result));
}

// Units for many wallets in one read. Same order as the addresses.
export async function unitsBatch(contractClient, { blockchain, address, tokenId = "0", addresses }) {
  const words = await queryWords(contractClient, {
    blockchain,
    address,
    signature: "balanceOfBatch(address[],uint256[])",
    parameters: [addresses, addresses.map(() => tokenId)],
  });
  // balanceOfBatch returns offset, length, then one word per balance.
  return words.slice(2, 2 + Number(words[1] ?? 0n)).map((v) => Number(v));
}

// queryContract returns outputData as hex and outputValues as null. Decode the hex.
export async function queryWords(contractClient, { blockchain, address, signature, parameters = [] }) {
  const res = await contractClient.queryContract({
    blockchain,
    address,
    abiFunctionSignature: signature,
    abiParameters: parameters,
  });
  const hex = (res.data?.outputData ?? "0x").replace(/^0x/, "");
  const out = [];
  for (let i = 0; i + 64 <= hex.length; i += 64) out.push(BigInt(`0x${hex.slice(i, i + 64)}`));
  return out;
}
