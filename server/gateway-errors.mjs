// Tell a network failure apart from a real server bug.
// A Gateway outage gives 503. Anything else stays 500.
// Keep this strict: a message with a vague word must not hide a bug.

const UNREACHABLE_CODES = new Set([
  "ECONNREFUSED",
  "ECONNRESET",
  "ENOTFOUND",
  "EAI_AGAIN",
  "ETIMEDOUT",
  "EHOSTUNREACH",
  "ENETUNREACH",
  "UND_ERR_CONNECT_TIMEOUT",
  "UND_ERR_HEADERS_TIMEOUT",
  "UND_ERR_BODY_TIMEOUT",
  "UND_ERR_SOCKET",
]);

// Only the exact text undici and Node put on a failed outbound request.
const UNREACHABLE_MESSAGES = new Set(["fetch failed", "socket hang up"]);

export function isGatewayUnreachable(error) {
  let current = error;
  for (let depth = 0; current && depth < 5; depth += 1) {
    const code = typeof current.code === "string" ? current.code : "";
    if (UNREACHABLE_CODES.has(code)) return true;

    const message =
      typeof current.message === "string"
        ? current.message.trim().toLowerCase()
        : "";
    if (UNREACHABLE_MESSAGES.has(message)) return true;

    current = current.cause;
  }
  return false;
}

// The Gateway middleware answers its own 500 body, so the error never reaches
// next(). Read that body with the same strict test.
export function isGatewayFailureBody(body) {
  if (!body || typeof body !== "object") return false;
  return isGatewayUnreachable({ message: body.message, code: body.code });
}
