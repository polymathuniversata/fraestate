import fs from "node:fs";
import path from "node:path";

export const ROOT = process.cwd();
export const STATE_DIR = path.join(ROOT, ".state");

// Node 24 can load .env itself. A missing .env is not an error here.
export function loadEnv() {
  const file = path.join(ROOT, ".env");
  if (fs.existsSync(file)) process.loadEnvFile(file);
}

export function env(name) {
  return process.env[name]?.trim() ?? "";
}

export function requireEnv(...names) {
  const missing = names.filter((n) => !env(n));
  if (missing.length > 0) {
    console.error(`Missing in .env: ${missing.join(", ")}`);
    console.error("Copy .env.example to .env, then fill the values. See docs/14-testnet-sprint-runbook.md");
    process.exit(1);
  }
}

export function readState(file) {
  const p = path.join(STATE_DIR, file);
  return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, "utf8")) : null;
}

export function writeState(file, data) {
  fs.mkdirSync(STATE_DIR, { recursive: true });
  fs.writeFileSync(path.join(STATE_DIR, file), JSON.stringify(data, null, 2));
}

export function explorerAddress(address) {
  return `https://explorer.testnet.arc.io/address/${address}`;
}

export function explorerTx(hash) {
  return `https://explorer.testnet.arc.io/tx/${hash}`;
}

// Arc: USDC is one pool with two views. Money uses the ERC-20 view: 6 decimals.
export const USDC_ADDRESS = "0x3600000000000000000000000000000000000000";
export const USDC_DECIMALS = 6;

// "2.5" -> 2500000n. Exact, never through a float.
export function toMinor(decimal, decimals = USDC_DECIMALS) {
  const text = String(decimal).trim();
  const [whole = "0", fraction = ""] = text.split(".");
  if (fraction.length > decimals) throw new Error(`${text} has more than ${decimals} decimals`);
  return BigInt(whole || "0") * 10n ** BigInt(decimals) + BigInt(fraction.padEnd(decimals, "0") || "0");
}

// 2500000n -> "2.500000"
export function fromMinor(minor, decimals = USDC_DECIMALS) {
  const base = 10n ** BigInt(decimals);
  const whole = BigInt(minor) / base;
  const fraction = (BigInt(minor) % base).toString().padStart(decimals, "0");
  return `${whole}.${fraction}`;
}

// 10000 TZS at 2600 TZS per USDC -> 3846153n (USDC minor units, rounded down).
export function tzsToMinor(tzs, tzsPerUsdc) {
  return (BigInt(tzs) * 10n ** BigInt(USDC_DECIMALS)) / BigInt(tzsPerUsdc);
}

// 3846153n at 2600 TZS per USDC -> 10000. Rounded, because a USDC minor unit
// is smaller than a shilling: flooring showed 59 TZS for a 60 TZS line.
export function minorToTzs(minor, tzsPerUsdc) {
  return Math.round((Number(minor) / 10 ** USDC_DECIMALS) * tzsPerUsdc);
}

// 10000 -> "10,000 TZS".
export function formatTzs(tzs) {
  return `${Math.round(Number(tzs)).toLocaleString("en-US")} TZS`;
}

// 2500000n -> "2.50". For the screen and the receipts.
export function formatUsdc(minor) {
  const [whole, fraction] = fromMinor(minor).split(".");
  return `${whole}.${fraction.slice(0, 2)}`;
}
