import { createHash, timingSafeEqual } from "node:crypto";

const INITIALIZE_URL = "https://api.helcim.com/v2/helcim-pay/initialize";

export type HelcimCheckout = { checkoutToken: string; secretToken: string };

/** Starts a HelcimPay.js checkout session. Must run on the server. */
export async function initializeHelcimCheckout(
  cents: number,
): Promise<HelcimCheckout> {
  const apiToken = process.env.HELCIM_API_TOKEN;
  if (!apiToken) throw new Error("HELCIM_API_TOKEN is not set.");

  const res = await fetch(INITIALIZE_URL, {
    method: "POST",
    headers: {
      accept: "application/json",
      "content-type": "application/json",
      "api-token": apiToken,
    },
    body: JSON.stringify({
      paymentType: "purchase",
      amount: Number((cents / 100).toFixed(2)),
      currency: "USD",
      language: "en",
    }),
  });

  if (!res.ok) {
    console.error("Helcim initialize failed:", res.status, await res.text());
    throw new Error("Could not start card checkout.");
  }
  const json = (await res.json()) as Partial<HelcimCheckout>;
  if (!json.checkoutToken || !json.secretToken) {
    throw new Error("Helcim returned an unexpected response.");
  }
  return { checkoutToken: json.checkoutToken, secretToken: json.secretToken };
}

/** JSON with sorted keys, no whitespace, non-ASCII escaped as \uXXXX. */
function canonicalJson(value: unknown): string {
  const sorted = (v: unknown): unknown => {
    if (Array.isArray(v)) return v.map(sorted);
    if (v && typeof v === "object") {
      return Object.fromEntries(
        Object.keys(v as object)
          .sort()
          .map((k) => [k, sorted((v as Record<string, unknown>)[k])]),
      );
    }
    return v;
  };
  return JSON.stringify(sorted(value)).replace(
    /[\u0080-￿]/g,
    (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, "0")}`,
  );
}

/** Checks the response hash: sha256(canonical(data) + secretToken). */
export function verifyHelcimHash(
  data: unknown,
  receivedHash: string,
  secretToken: string,
): boolean {
  const expected = createHash("sha256")
    .update(canonicalJson(data) + secretToken)
    .digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(receivedHash.toLowerCase());
  return a.length === b.length && timingSafeEqual(a, b);
}
