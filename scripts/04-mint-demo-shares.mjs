// Week 1, step 4: create token id 0 and mint the issuer's first unit.
// The issuer keeps one unit. Investors buy theirs in `npm run buy`, so every
// investor unit has a payment behind it. This is a DEMO token with no rules.
// Safe to re-run: it reads the chain balance and mints only the gap.
import { randomUUID } from "node:crypto";
import {
  requireEnv,
  loadEnv,
  readState,
  writeState,
  explorerTx,
} from "./lib/config.mjs";
import {
  makeWalletClient,
  makeContractClient,
  waitForTransaction,
  queryWords,
  unitsBatch,
} from "./lib/circle.mjs";
import { ISSUER_UNITS, TOKEN_ID, METADATA_URI } from "./lib/terms.mjs";

loadEnv();
requireEnv("CIRCLE_API_KEY", "CIRCLE_ENTITY_SECRET");

const STATE_FILE = "mint-demo-shares.json";
// The first mintTo must use this id. It creates token 0. Later mints use 0.
const MAX_UINT256 = "115792089237316195423570985008687907853269984665640564039457584007913129639935";

const wallets = readState("testnet-wallets.json");
const token = readState("demo-token.json");
if (!wallets?.deployer?.id || !token?.contractAddress) {
  console.error("Need the deployer wallet and the demo token. Run `npm run deploy` first.");
  process.exit(1);
}

const blockchain = token.blockchain ?? "ARC-TESTNET";
const walletClient = makeWalletClient();
const contractClient = makeContractClient();
const state = readState(STATE_FILE) ?? { issuerUnits: ISSUER_UNITS, tokenId: TOKEN_ID, mints: [] };

const nextTokenId = (await queryWords(contractClient, {
  blockchain,
  address: token.contractAddress,
  signature: "nextTokenIdToMint()",
}))[0] ?? 0n;

const [held] = await unitsBatch(contractClient, {
  blockchain,
  address: token.contractAddress,
  tokenId: TOKEN_ID,
  addresses: [wallets.deployer.address],
});
console.log(`nextTokenIdToMint: ${nextTokenId}. The issuer holds ${held} units.`);

const gap = ISSUER_UNITS - held;
if (gap > 0) {
  const res = await walletClient.createContractExecutionTransaction({
    walletId: wallets.deployer.id,
    contractAddress: token.contractAddress,
    abiFunctionSignature: "mintTo(address,uint256,string,uint256)",
    abiParameters: [
      wallets.deployer.address,
      nextTokenId === 0n ? MAX_UINT256 : TOKEN_ID,
      METADATA_URI,
      String(gap),
    ],
    fee: { type: "level", config: { feeLevel: "MEDIUM" } },
    idempotencyKey: randomUUID(),
  });
  const tx = await waitForTransaction(walletClient, res.data?.id, "issuer mint");
  state.mints.push({
    address: wallets.deployer.address,
    amount: gap,
    transactionId: res.data?.id,
    transactionHash: tx.txHash ?? null,
    createdAt: new Date().toISOString(),
  });
  writeState(STATE_FILE, state);
  console.log(`minted ${gap} unit to the issuer  ${tx.txHash ? explorerTx(tx.txHash) : ""}`);
} else {
  console.log("The issuer already holds its unit. Nothing to mint.");
}

const addresses = [wallets.deployer.address, ...wallets.investors.map((w) => w.address)];
const units = await unitsBatch(contractClient, {
  blockchain,
  address: token.contractAddress,
  tokenId: TOKEN_ID,
  addresses,
});
console.log("");
console.log(`Issuer      ${wallets.deployer.address}  ${units[0]} units`);
for (const [i, investor] of wallets.investors.entries()) {
  console.log(`Investor ${i + 1}  ${investor.address}  ${units[i + 1]} units`);
}
console.log("Screenshot this for the grant evidence pack. Next: npm run fund");
