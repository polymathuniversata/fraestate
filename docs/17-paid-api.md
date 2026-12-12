# 17. Paid underwriting API

The Week 4 testnet scaffold. One paid route, `POST /ai/underwrite`, behind
Circle Gateway Nanopayments. It returns a simple DSCR and value range.

This is a demo. It does not call a model, and it does not move money by itself.
It is testnet only.

## 17.1 What runs

| File | Role |
| --- | --- |
| `server/index.mjs` | Express app and the paid route |
| `server/underwrite.mjs` | DSCR and value-range math |
| `server/gateway-errors.mjs` | Tells a Gateway outage from a real server bug |
| `server/test/` | Tests for the math and the error mapper |
| `server/package.json` | Server dependencies and start script |
| `.env` | `SELLER_ADDRESS` and `API_PORT` |

The route accepts only Arc Testnet (`eip155:5042002`). The price is $0.25 USDC
per call. The middleware reads the Gateway network list on each request. If the
Gateway API cannot be reached, the route returns `503 Service Unavailable` with
`{"error":"Payment service unavailable"}` instead of `402`. Any other server
fault still returns `500`.

The middleware catches its own errors. It writes the reply with `res.end` and
has no error hook. So the wrapper in `server/index.mjs` watches that one call
and swaps a Gateway outage reply for `503`. It removes the watch before the
route handler runs.

## 17.2 Setup

From the repo root:

```bash
cp .env.example .env
```

Set `SELLER_ADDRESS` in `.env` to a public Arc Testnet address. The deployer
address is the default. Do not put a private key in this file.

Install the server packages:

```bash
cd server
npm install
cd ..
```

The server needs Node.js 22.18 or later.

## 17.3 Run

From the repo root:

```bash
npm run server
```

The server prints `Fraestate paid API on :3000`. It reads the root `.env`
through dotenv.

To use another port, set `API_PORT` in `.env`.

## 17.4 Test without payment

The route must answer `402 Payment Required` when the caller sends no payment.

```bash
curl -i http://127.0.0.1:3000/ai/underwrite \
  -X POST \
  -H "Content-Type: application/json" \
  -d '{"rentRoll":{"annualGrossRent":120000},"expenses":{"annual":40000},"comps":{"capRate":0.07},"loan":{"annualDebtService":50000}}'
```

Check these parts of the response:

| Part | Expected |
| --- | --- |
| Status line | `HTTP/1.1 402 Payment Required` |
| `PAYMENT-REQUIRED` header | Base64 JSON with the price and the Arc Testnet USDC asset |
| Body | `{}` |

The health check is free:

```bash
curl http://127.0.0.1:3000/health
```

It returns `{"ok":true}`.

## 17.5 Test with payment

A paid call needs a buyer with a Gateway balance. Use the buyer client from the
Circle quickstart, or a test wallet with testnet USDC.

The request body has four optional parts:

| Field | Meaning |
| --- | --- |
| `rentRoll.annualGrossRent` | Gross rent for one year, in the same currency as the other numbers |
| `expenses.annual` | Operating expenses for one year |
| `comps.capRate` | Cap rate as a decimal, for example `0.07` for 7% |
| `loan.annualDebtService` | Loan payments for one year |

The result has:

| Field | Meaning |
| --- | --- |
| `netRent` | Gross rent minus operating expenses |
| `dscr` | Net rent divided by annual debt service. `null` when no loan is given |
| `valueRange` | Net rent divided by the cap rate, plus and minus one point |
| `risks` | Short warnings about missing or weak inputs |
| `sources` | The input fields used for the numbers |

The receipt shows the price, the payer and the amount in atomic USDC units
(6 decimals). A `250000` amount is $0.25.

## 17.6 Run the tests

From the repo root:

```bash
npm test
```

This runs the files in `server/test/` with the Node test runner. It needs no
network, no wallet and no `.env` values. The tests cover the DSCR, the value
range, the risk notes and the mapper that turns a Gateway outage into a `503`.

## 17.7 Known limits

- There is no model. The numbers come from the input and simple arithmetic.
- A paid call is not tested in this repo yet. Only the 402 response is checked.
- The route does not store an idempotency key. A real paid route must reject a
  reused payment authorization.
- There is no database and no audit log. Add both before a public launch.
- The cap rate band is fixed at plus or minus one point. It is a demo range,
  not an appraisal.

## 17.8 If it fails

| Symptom | Cause | Fix |
| --- | --- | --- |
| `Missing SELLER_ADDRESS in .env` | The key is absent or empty | Add it to `.env` |
| `EADDRINUSE` | Another process holds the port | Stop it, or set another `API_PORT` |
| `Cannot find package` | Server packages are not installed | Run `npm install` in `server/` |
| `404` on `/ai/underwrite` | Wrong method or path | Use `POST` |
| `503` with `Payment service unavailable` | The Gateway API cannot be reached | Check the network, then retry |
| `500` on a paid call | A server bug, not a network fault | Read the server log |
