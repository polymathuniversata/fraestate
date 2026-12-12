// Generates the entity secret, registers it with Circle, and saves the recovery file.
// Runs once per environment. Never overwrites an existing secret.
import fs from "node:fs";
import path from "node:path";
import { randomBytes } from "node:crypto";
import { registerEntitySecretCiphertext } from "@circle-fin/developer-controlled-wallets";
import { ROOT, env, loadEnv } from "./lib/config.mjs";

loadEnv();

const apiKey = env("CIRCLE_API_KEY");
if (!apiKey) {
  console.error("Set CIRCLE_API_KEY in .env first.");
  process.exit(1);
}

if (env("CIRCLE_ENTITY_SECRET")) {
  console.log("CIRCLE_ENTITY_SECRET is already set in .env. Nothing to do.");
  console.log("Rotate it only through the Circle Console.");
  process.exit(0);
}

// The SDK wants a folder here. It writes its own file name inside that folder.
const recoveryDir = path.join(ROOT, "recovery");
fs.mkdirSync(recoveryDir, { recursive: true });

const entitySecret = randomBytes(32).toString("hex");

await registerEntitySecretCiphertext({
  apiKey,
  entitySecret,
  recoveryFileDownloadPath: recoveryDir,
});

const recoveryFiles = fs
  .readdirSync(recoveryDir)
  .filter((name) => name.endsWith(".dat"))
  .map((name) => path.join(recoveryDir, name));

if (recoveryFiles.length === 0) {
  console.error("Circle did not return a recovery file. Stop and check the API key.");
  process.exit(1);
}
const recoveryFile = recoveryFiles[recoveryFiles.length - 1];

fs.appendFileSync(
  path.join(ROOT, ".env"),
  `\nCIRCLE_ENTITY_SECRET=${entitySecret}\n`,
);

console.log("Entity secret generated and registered.");
console.log(`Recovery file: ${path.basename(recoveryFile)}`);
console.log("CIRCLE_ENTITY_SECRET was added to .env.");
console.log("");
console.log("Do now, before anything else:");
console.log("  1. Copy the recovery file to two offline places.");
console.log("  2. Keep the secret out of git. .env and recovery/ are ignored.");
