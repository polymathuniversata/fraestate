import express from "express";
import { createGatewayMiddleware } from "@circle-fin/x402-batching/server";
import dotenv from "dotenv";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import { underwrite } from "./underwrite.mjs";
import { isGatewayUnreachable, isGatewayFailureBody } from "./gateway-errors.mjs";

const rootEnv = resolve(dirname(fileURLToPath(import.meta.url)), "..", ".env");
dotenv.config({ path: rootEnv });

const app = express();
app.disable("x-powered-by");
app.use(express.json({ limit: "100kb" }));

const sellerAddress = process.env.SELLER_ADDRESS;
if (!sellerAddress) {
  console.error("Missing SELLER_ADDRESS in .env");
  process.exit(1);
}

const gateway = createGatewayMiddleware({
  sellerAddress,
  facilitatorUrl: "https://gateway-api-testnet.circle.com",
  networks: ["eip155:5042002"],
});

function gatewayUnavailable(res, detail) {
  console.error("Gateway unreachable:", detail ?? "no detail");
  return res.status(503).json({
    error: "Payment service unavailable",
    message: "Cannot reach the Gateway API. Try again later.",
  });
}

function bodyFromChunk(chunk) {
  const text =
    typeof chunk === "string"
      ? chunk
      : Buffer.isBuffer(chunk)
        ? chunk.toString("utf8")
        : "";
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

// The middleware catches its own errors and writes the reply with res.end.
// It never calls res.json, and its config has no error hook. So watch that one
// call and turn a Gateway outage into 503. Other replies pass through unchanged.
const requirePayment = gateway.require("$0.25");

function paywall(req, res, next) {
  const send = res.end;

  res.end = function (chunk, encoding, callback) {
    if (res.statusCode >= 500) {
      const body = bodyFromChunk(chunk);
      if (isGatewayFailureBody(body)) {
        delete res.end;
        return gatewayUnavailable(res, body?.message);
      }
    }
    return send.call(res, chunk, encoding, callback);
  };

  const done = (error) => {
    delete res.end;
    next(error);
  };

  try {
    requirePayment(req, res, done);
  } catch (error) {
    done(error);
  }
}

app.post("/ai/underwrite", paywall, async (req, res) => {
  const output = underwrite(req.body ?? {});
  if (output.error) {
    return res.status(400).json({ error: output.error });
  }

  res.json({
    result: output.result,
    receipt: {
      price: "0.25",
      currency: "USDC",
      network: "Arc Testnet",
      payer: req.payment?.payer ?? null,
      amountAtomic: req.payment?.amount ?? null,
    },
  });
});

app.get("/health", (_req, res) => res.json({ ok: true }));

app.use((err, _req, res, _next) => {
  if (isGatewayUnreachable(err)) {
    return gatewayUnavailable(res, err?.message);
  }

  console.error("Server error:", err?.message ?? err);
  res.status(500).json({ error: "Server error" });
});

const port = process.env.API_PORT || 3000;
app.listen(port, () => console.log(`Fraestate paid API on :${port}`));
