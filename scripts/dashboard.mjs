// Week 3, step 9: build the public dashboard. One static file, no server, no key.
// Reads live data from Arc and Circle, then writes dashboard/index.html.
import fs from "node:fs";
import path from "node:path";
import {
  requireEnv,
  loadEnv,
  readState,
  explorerAddress,
  explorerTx,
  ROOT,
  toMinor,
  formatUsdc,
  formatTzs,
  minorToTzs,
} from "./lib/config.mjs";
import { makeWalletClient, makeContractClient, usdcMinor, unitsBatch } from "./lib/circle.mjs";
import {
  OFFERING,
  TZS_PER_USDC,
  UNIT_TZS,
  UNIT_USDC,
  FLAT_VALUE_TZS,
  TOTAL_UNITS,
  TOKEN_ID,
} from "./lib/terms.mjs";

loadEnv();
requireEnv("CIRCLE_API_KEY", "CIRCLE_ENTITY_SECRET");

const wallets = readState("testnet-wallets.json");
const token = readState("demo-token.json");
const purchases = readState("purchases.json");
const distributions = readState("distributions.json") ?? { runs: [] };
if (!wallets?.deployer?.id || !token?.contractAddress) {
  console.error("Need the wallets and the demo token. Run `npm run wallets` and `npm run deploy`.");
  process.exit(1);
}

const blockchain = token.blockchain ?? "ARC-TESTNET";
const walletClient = makeWalletClient();
const contractClient = makeContractClient();

const addresses = wallets.investors.map((w) => w.address);
const units = await unitsBatch(contractClient, {
  blockchain,
  address: token.contractAddress,
  tokenId: TOKEN_ID,
  addresses,
});
const balances = [];
for (const investor of wallets.investors) balances.push(await usdcMinor(walletClient, investor.id));
const reserve = await usdcMinor(walletClient, wallets.deployer.id);

const runs = distributions.runs;
const paidLines = runs.flatMap((r) => r.lines.filter((l) => l.txHash));
const rentPaidMinor = paidLines.reduce((sum, l) => sum + toMinor(l.amount), 0n);
const unitsOutstanding = units.reduce((sum, n) => sum + BigInt(n), 0n);
const lastRun = runs.at(-1) ?? null;
const rentTzs = (run) => run.rentTzs ?? minorToTzs(toMinor(run.rent), run.tzsPerUsdc ?? TZS_PER_USDC);
const dustTzs = (run) => run.dustTzs ?? minorToTzs(toMinor(run.dust), run.tzsPerUsdc ?? TZS_PER_USDC);

function rentFor(address) {
  return paidLines
    .filter((l) => l.address.toLowerCase() === address.toLowerCase())
    .reduce((sum, l) => sum + (l.tzs ?? minorToTzs(toMinor(l.amount), TZS_PER_USDC)), 0);
}

const esc = (text) =>
  String(text).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const usdc = (minor) => `${formatUsdc(minor)} USDC`;
const short = (address) => `${address.slice(0, 6)}…${address.slice(-4)}`;
const month = (period) => {
  const [year, index] = String(period).split("-");
  const name = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][Number(index) - 1];
  return name ? `${name} ${year}` : String(period);
};

const offering = purchases?.offering ?? OFFERING;
const unitsSold = Number(unitsOutstanding);
const soldPercent = (unitsSold * 100) / TOTAL_UNITS;
const soldText = soldPercent === 0 ? "0" : soldPercent.toFixed(3);
const barWidth = soldPercent > 0 ? `max(6px, ${soldPercent.toFixed(3)}%)` : "0";

const holderRows = wallets.investors
  .map((investor, i) => {
    const line = lastRun?.lines.find((l) => l.address.toLowerCase() === investor.address.toLowerCase());
    return `        <tr>
          <td class="mono"><a href="${explorerAddress(investor.address)}" target="_blank" rel="noopener">${short(investor.address)}</a></td>
          <td class="num">${units[i]}</td>
          <td class="num">${formatTzs(rentFor(investor.address))}</td>
          <td class="num hide-sm">${usdc(balances[i])}</td>
          <td>${line?.txHash ? `<a class="tx" href="${explorerTx(line.txHash)}" target="_blank" rel="noopener">${short(line.txHash)}</a>` : "—"}</td>
        </tr>`;
  })
  .join("\n");

const runRows = runs
  .slice()
  .reverse()
  .map(
    (run) => `        <tr>
          <td>${esc(month(run.period))}</td>
          <td class="num">${formatTzs(rentTzs(run))}</td>
          <td class="num">${run.lines.length}</td>
          <td class="num hide-sm">${run.snapshotBlock}</td>
          <td class="num hide-sm">${formatTzs(dustTzs(run))}</td>
          <td>${run.lines.every((l) => l.txHash) ? '<span class="ok">paid</span>' : '<span class="warn">part paid</span>'}</td>
        </tr>`,
  )
  .join("\n");

const lastRunBlock = lastRun
  ? `<div class="kpis">
        <div><span>Rent this month</span><strong>${formatTzs(rentTzs(lastRun))}</strong></div>
        <div><span>Owners paid</span><strong>${lastRun.lines.filter((l) => l.txHash).length} of ${lastRun.lines.length}</strong></div>
        <div><span>Snapshot block</span><strong>${lastRun.snapshotBlock}</strong></div>
        <div><span>Dust to reserve</span><strong>${formatTzs(dustTzs(lastRun))}</strong></div>
      </div>`
  : `<p class="empty">No rent run yet. Run <code>npm run rent</code>.</p>`;

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${esc(offering)} · Fraestate</title>
<style>
  :root { color-scheme: light; --ink:#101828; --muted:#667085; --line:#e4e7ec; --accent:#155eef; --ok:#027a48; --warn:#b54708; }
  * { box-sizing: border-box; }
  body { margin:0; padding:40px 20px 60px; background:#f8fafc; color:var(--ink);
         font:15px/1.55 -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; }
  main { max-width: 960px; margin: 0 auto; }
  .top { display:flex; align-items:center; justify-content:space-between; gap:16px; margin-bottom:28px; }
  .brand { font-weight:700; letter-spacing:-0.01em; }
  .badge { font-size:12px; font-weight:600; color:var(--warn); background:#fffaeb; border:1px solid #fedf89;
           padding:4px 10px; border-radius:999px; }
  h1 { font-size:28px; line-height:1.25; margin:0 0 6px; letter-spacing:-0.02em; }
  .sub { color:var(--muted); margin:0 0 8px; }
  .rate { color:var(--muted); font-size:13px; margin:0 0 26px; }
  .grid { display:grid; grid-template-columns:repeat(auto-fit, minmax(150px, 1fr)); gap:14px; margin-bottom:30px; }
  .stat { background:#fff; border:1px solid var(--line); border-radius:12px; padding:16px 18px; }
  .stat span { display:block; font-size:13px; color:var(--muted); margin-bottom:8px; }
  .stat strong { font-size:22px; letter-spacing:-0.01em; }
  .split { display:grid; grid-template-columns:repeat(auto-fit, minmax(130px, 1fr)); gap:14px 16px; }
  .split div { padding:0; }
  .split span { display:block; font-size:12px; color:var(--muted); margin-bottom:6px; }
  .split strong { font-size:19px; font-variant-numeric: tabular-nums; }
  .barrow { display:flex; align-items:center; gap:12px; margin:20px 0 12px; }
  .bar { flex:1; height:12px; background:#eef2f6; border-radius:999px; overflow:hidden; display:flex; }
  .bar span { background:var(--accent); border-radius:999px; }
  .barpct { font-size:13px; color:var(--muted); white-space:nowrap; font-variant-numeric: tabular-nums; }
  .note { color:var(--muted); font-size:13px; margin:0; }
  .kpis { display:grid; grid-template-columns:repeat(auto-fit, minmax(150px,1fr)); border-top:1px solid var(--line); }
  .kpis div { padding:14px 18px 4px 0; }
  .kpis span { display:block; font-size:12px; color:var(--muted); margin-bottom:6px; }
  .kpis strong { font-size:17px; font-variant-numeric: tabular-nums; }
  section { background:#fff; border:1px solid var(--line); border-radius:12px; padding:20px 22px; margin-bottom:20px; }
  h2 { font-size:15px; text-transform:uppercase; letter-spacing:0.06em; color:var(--muted); margin:0 0 14px; font-weight:600; }
  .tbl { overflow-x:auto; -webkit-overflow-scrolling:touch; }
  table { width:100%; border-collapse:collapse; font-size:14px; }
  th { text-align:left; font-weight:600; color:var(--muted); font-size:12px; text-transform:uppercase;
       letter-spacing:0.05em; padding:8px 10px; border-bottom:1px solid var(--line); }
  td { padding:10px; border-bottom:1px solid #f2f4f7; }
  tr:last-child td { border-bottom:none; }
  .num { text-align:right; font-variant-numeric: tabular-nums; white-space:nowrap; }
  td .mono, td a { white-space:nowrap; }
  a { color:var(--accent); text-decoration:none; }
  a:hover { text-decoration:underline; }
  .mono { font-family: ui-monospace, "Cascadia Mono", Menlo, monospace; font-size:13px; }
  .ok { color:var(--ok); font-weight:600; }
  .warn { color:var(--warn); font-weight:600; }
  .empty { color:var(--muted); margin:0; }
  footer { color:var(--muted); font-size:13px; line-height:1.7; }
  footer code { background:#eef2f6; padding:1px 5px; border-radius:4px; }
  @media (max-width: 620px) {
    .hide-sm { display:none; }
    .top { flex-wrap:wrap; }
    .barrow { flex-wrap:wrap; }
    body { padding:24px 14px 40px; }
    h1 { font-size:22px; }
    section { padding:18px 16px; }
    .split strong { font-size:17px; }
    table { font-size:12.5px; }
    th { font-size:10.5px; letter-spacing:0.02em; }
    td, th { padding:8px 6px; }
    .mono, td a { font-size:11.5px; }
  }
</style>
</head>
<body>
<main>
  <div class="top">
    <div class="brand">Fraestate</div>
    <div class="badge">Arc Testnet · demo</div>
  </div>

  <h1>${esc(offering)}</h1>
  <p class="sub">The flat costs ${formatTzs(FLAT_VALUE_TZS)}. It is split into ${TOTAL_UNITS.toLocaleString("en-US")} units of ${formatTzs(UNIT_TZS)}. Anyone can buy a unit and own a part of the flat, and the rent comes back to every owner.</p>
  <p class="rate">Demo rate: 1 USDC = ${TZS_PER_USDC} TZS, so one unit is about ${UNIT_USDC} USDC. Every number on this page is read from Arc Testnet and Circle.</p>

  <section>
    <h2>The flat and the units</h2>
    <div class="split">
      <div><span>Flat price</span><strong>${formatTzs(FLAT_VALUE_TZS)}</strong></div>
      <div><span>Units in the whole flat</span><strong>${TOTAL_UNITS.toLocaleString("en-US")}</strong></div>
      <div><span>Price of one unit</span><strong>${formatTzs(UNIT_TZS)}</strong></div>
      <div><span>Units sold</span><strong>${unitsSold.toLocaleString("en-US")} of ${TOTAL_UNITS.toLocaleString("en-US")}</strong></div>
    </div>
    <div class="barrow">
      <div class="bar" title="${soldText}% of the flat is sold"><span style="width:${barWidth}"></span></div>
      <div class="barpct">${soldText}% sold</div>
    </div>
    <p class="note">${unitsSold} units are sold. That is ${soldText}% of the flat. When all ${TOTAL_UNITS.toLocaleString("en-US")} units are sold, the owners hold the whole flat.</p>
  </section>

  <div class="grid">
    <div class="stat"><span>Units held</span><strong>${unitsOutstanding} of ${TOTAL_UNITS.toLocaleString("en-US")}</strong></div>
    <div class="stat"><span>Owners</span><strong>${wallets.investors.length}</strong></div>
    <div class="stat"><span>Rent paid out</span><strong>${formatTzs(minorToTzs(rentPaidMinor, TZS_PER_USDC))}</strong></div>
    <div class="stat"><span>Payout wallet</span><strong>${usdc(reserve)}</strong></div>
  </div>

  <section>
    <h2>Last rent run${lastRun ? ` · ${esc(month(lastRun.period))}` : ""}</h2>
    ${lastRunBlock}
  </section>

  <section>
    <h2>Owners</h2>
    <div class="tbl">
    <table>
      <thead>
        <tr>
          <th>Wallet</th>
          <th class="num">Units</th>
          <th class="num">Rent<span class="hide-sm"> received</span></th>
          <th class="num hide-sm">USDC now</th>
          <th>Payout</th>
        </tr>
      </thead>
      <tbody>
${holderRows}
      </tbody>
    </table>
    </div>
  </section>

  <section>
    <h2>Rent runs</h2>
    <div class="tbl">
    <table>
      <thead>
        <tr>
          <th>Period</th>
          <th class="num">Rent</th>
          <th class="num">Owners</th>
          <th class="num hide-sm">Snapshot</th>
          <th class="num hide-sm">Dust</th>
          <th>State</th>
        </tr>
      </thead>
      <tbody>
${runRows || '        <tr><td colspan="6" class="empty">No run yet.</td></tr>'}
      </tbody>
    </table>
    </div>
  </section>

  <footer>
    <p>
      Unit token <a href="${explorerAddress(token.contractAddress)}" class="mono" target="_blank" rel="noopener">${short(token.contractAddress)}</a>
      · payout wallet <a href="${explorerAddress(wallets.deployer.address)}" class="mono" target="_blank" rel="noopener">${short(wallets.deployer.address)}</a>
    </p>
    <p>
      Testnet demo. The token has no transfer rules. A unit is not a share and this page is not an offer.
      Rent is test USDC, split by units held at the snapshot block. Each line is rounded down; the dust stays in the reserve.
    </p>
    <p>Page built ${new Date().toISOString().replace("T", " ").slice(0, 19)} UTC by <code>npm run dashboard</code>.</p>
  </footer>
</main>
</body>
</html>
`;

const dir = path.join(ROOT, "dashboard");
fs.mkdirSync(dir, { recursive: true });
const file = path.join(dir, "index.html");
fs.writeFileSync(file, html);

console.log(`Dashboard written: ${path.relative(ROOT, file)}`);
console.log(`  units held ${unitsOutstanding}, owners ${wallets.investors.length}, rent paid ${formatTzs(minorToTzs(rentPaidMinor, TZS_PER_USDC))}`);
console.log(`  last run: ${lastRun ? `${lastRun.id}, block ${lastRun.snapshotBlock}` : "none"}`);
console.log("Open it: dashboard/index.html");
