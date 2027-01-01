import { createHash, timingSafeEqual } from "node:crypto";

const INITIALIZE_URL = "https://api.helcim.com/v2/helcim-pay/initialize";

export type HelcimCheckout = { checkoutToken: string; secretToken: string };

/** Starts a HelcimPay.js checkout session. Must run on the server. */
export async function initializeHelcimCheckout(
  cents: number,
  /** One-line list of the records, see lib/records.ts. */
  recordsSummary?: string,
): Promise<HelcimCheckout> {
  const apiToken = process.env.HELCIM_API_TOKEN;
  if (!apiToken) throw new Error("HELCIM_API_TOKEN is not set.");

  const amountNumber = Number((cents / 100).toFixed(2));
  // Off by default. The invoiceRequest field names above come from memory of
  // Helcim's API, not from its docs, so try them in the Helcim sandbox before
  // setting HELCIM_SEND_RECORDS=1. The records always reach the owner email.
  const sendRecords = process.env.HELCIM_SEND_RECORDS === "1" && !!recordsSummary;

  const res = await fetch(INITIALIZE_URL, {
    method: "POST",
    headers: {
      accept: "application/json",
      "content-type": "application/json",
      "api-token": apiToken,
    },
    body: JSON.stringify({
      paymentType: "purchase",
      amount: amountNumber,
      currency: "USD",
      language: "en",
      ...(sendRecords
        ? {
            invoiceRequest: {
              lineItems: [
                {
                  sku: "RECORDS",
                  description: recordsSummary,
                  quantity: 1,
                  price: amountNumber,
                  total: amountNumber,
                },
              ],
            },
          }
        : {}),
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

/**
 * Compact JSON in the order Helcim sent the fields, with non-ASCII characters
 * escaped as \uXXXX. Do not sort the keys: that changes the hash.
 */
function compactJson(value: unknown): string {
  return JSON.stringify(value).replace(
    /[\u0080-\uffff]/g,
    (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, "0")}`,
  );
}

/**
 * Checks the response hash: sha256(json(data) + secretToken).
 * Helcim's PHP sample writes "/" as "\/" and its Python sample does not, so
 * accept either. Both still require the secretToken.
 */
export function verifyHelcimHash(
  data: unknown,
  receivedHash: string,
  secretToken: string,
): boolean {
  const received = Buffer.from(receivedHash.toLowerCase());
  const json = compactJson(data);
  return [json, json.replace(/\//g, "\\/")].some((candidate) => {
    const expected = Buffer.from(
      createHash("sha256")
        .update(candidate + secretToken)
        .digest("hex"),
    );
    return (
      expected.length === received.length &&
      timingSafeEqual(expected, received)
    );
  });
}
