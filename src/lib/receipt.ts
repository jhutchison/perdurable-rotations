import { createHmac, timingSafeEqual } from "node:crypto";
import { getReceiptSecret } from "@/lib/secret";

/**
 * Receipts are stateless: everything shown on the receipt page lives inside a
 * signed token in the URL, so no database is needed and the page cannot be
 * forged or edited without the server's secret.
 */
export type ReceiptPayload = {
  v: 1;
  /** Payment method. */
  m: "card" | "venmo" | "paypal" | "paypal-pending";
  /** Amount in cents. */
  c: number;
  /** Pay-spot slug. */
  l: string;
  /** Unix seconds when the receipt was issued. */
  t: number;
  /** Helcim or PayPal transaction ID, or the Venmo note code. */
  r: string;
  /** One-line summary of the records bought. */
  n?: string;
};

function sign(body: string): string {
  return createHmac("sha256", getReceiptSecret())
    .update(`receipt:${body}`)
    .digest("base64url");
}

export function signReceipt(payload: ReceiptPayload): string {
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `${body}.${sign(body)}`;
}

export function verifyReceipt(token: string): ReceiptPayload | null {
  const [body, signature, extra] = token.split(".");
  if (!body || !signature || extra !== undefined) return null;

  const expected = Buffer.from(sign(body));
  const actual = Buffer.from(signature);
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) {
    return null;
  }

  try {
    const p = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
    if (
      p?.v === 1 &&
      ["card", "venmo", "paypal", "paypal-pending"].includes(p.m) &&
      Number.isInteger(p.c) &&
      typeof p.l === "string" &&
      Number.isInteger(p.t) &&
      typeof p.r === "string" &&
      (p.n === undefined || typeof p.n === "string")
    ) {
      return p as ReceiptPayload;
    }
  } catch {
    // fall through
  }
  return null;
}
