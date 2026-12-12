import test from "node:test";
import assert from "node:assert/strict";
import { isGatewayUnreachable, isGatewayFailureBody } from "../gateway-errors.mjs";

test("a fetch failure with a network cause is unreachable", () => {
  const error = new TypeError("fetch failed", {
    cause: Object.assign(new Error("connect ECONNREFUSED"), {
      code: "ECONNREFUSED",
    }),
  });
  assert.equal(isGatewayUnreachable(error), true);
});

test("plain network codes are unreachable", () => {
  for (const code of ["ENOTFOUND", "ETIMEDOUT", "EAI_AGAIN", "ECONNRESET"]) {
    assert.equal(isGatewayUnreachable(Object.assign(new Error("boom"), { code })), true);
  }
});

test("an undici timeout code on the cause is unreachable", () => {
  const error = new TypeError("fetch failed", {
    cause: Object.assign(new Error("Connect Timeout Error"), {
      code: "UND_ERR_CONNECT_TIMEOUT",
    }),
  });
  assert.equal(isGatewayUnreachable(error), true);
});

test("a plain fetch failed message is unreachable", () => {
  assert.equal(isGatewayUnreachable(new Error("fetch failed")), true);
  assert.equal(isGatewayUnreachable(new Error("Fetch Failed")), true);
  assert.equal(isGatewayUnreachable(new Error("socket hang up")), true);
});

test("a normal bug stays a 500", () => {
  assert.equal(isGatewayUnreachable(new Error("Cannot read properties of undefined")), false);
  assert.equal(isGatewayUnreachable(Object.assign(new Error("bad input"), { code: "ERR_ASSERTION" })), false);
});

test("a bug message that contains the word network stays a 500", () => {
  const messages = [
    "Cannot read network config",
    "Network is not defined",
    "network error",
    "Failed to read network option",
  ];
  for (const message of messages) {
    assert.equal(isGatewayUnreachable(new Error(message)), false, message);
  }
  const withCause = new TypeError("Cannot read network config", {
    cause: new Error("unknown network key"),
  });
  assert.equal(isGatewayUnreachable(withCause), false);
});

test("a bug message that contains network stays a 500 even with a cause", () => {
  const error = new TypeError("Gateway network list is empty", {
    cause: new Error("unsupported network eip155:1"),
  });
  assert.equal(isGatewayUnreachable(error), false);
});

test("a vague timeout message with no code stays a 500", () => {
  assert.equal(isGatewayUnreachable(new Error("Request timed out")), false);
  assert.equal(isGatewayUnreachable(new Error("timeout")), false);
});

test("no error is not a gateway problem", () => {
  assert.equal(isGatewayUnreachable(undefined), false);
  assert.equal(isGatewayUnreachable(null), false);
});

test("only the code is read, not a number or object", () => {
  assert.equal(isGatewayUnreachable(Object.assign(new Error("x"), { code: 42 })), false);
  assert.equal(isGatewayUnreachable(Object.assign(new Error("x"), { code: {} })), false);
});

test("the middleware 500 body is read as a Gateway outage", () => {
  assert.equal(
    isGatewayFailureBody({ error: "Payment processing error", message: "fetch failed" }),
    true,
  );
  assert.equal(isGatewayFailureBody({ message: "socket hang up" }), true);
  assert.equal(isGatewayFailureBody({ message: "boom", code: "ECONNREFUSED" }), true);
});

test("a normal response body is not a Gateway outage", () => {
  assert.equal(isGatewayFailureBody({ error: "Server error" }), false);
  assert.equal(isGatewayFailureBody({ error: "bad input" }), false);
  assert.equal(isGatewayFailureBody({ message: "Cannot read network config" }), false);
  assert.equal(isGatewayFailureBody({ message: "Bad request" }), false);
  assert.equal(isGatewayFailureBody(null), false);
  assert.equal(isGatewayFailureBody("fetch failed"), false);
});
