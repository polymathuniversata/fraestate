// Checks the things that block the sprint, before we spend time on them.
import { env, loadEnv } from "./lib/config.mjs";

loadEnv();

const checks = [];
const apiKey = env("CIRCLE_API_KEY");
const secret = env("CIRCLE_ENTITY_SECRET");

checks.push(["CIRCLE_API_KEY set", apiKey.length > 0]);
checks.push(["CIRCLE_ENTITY_SECRET set", secret.length === 64]);

let apiOk = false;
let apiNote = "not checked";
if (apiKey) {
  try {
    const res = await fetch("https://api.circle.com/v1/w3s/config/entity/publicKey", {
      headers: { Authorization: `Bearer ${apiKey}` },
    });
    apiOk = res.ok;
    apiNote = `HTTP ${res.status}`;
  } catch (error) {
    apiNote = error.message;
  }
}
checks.push(["Circle API reachable with this key", apiOk]);

for (const [name, ok] of checks) {
  console.log(`${ok ? "OK  " : "FAIL"}  ${name}`);
}
console.log(`\nCircle API: ${apiNote}`);

if (!apiOk) {
  console.log("\nNext: create the key in Circle Console, then put it in .env as CIRCLE_API_KEY.");
  console.log("Then run: npm run entity-secret");
  process.exit(1);
}
console.log("\nPreflight passed. Next: npm run entity-secret (skip if the secret is already set).");
