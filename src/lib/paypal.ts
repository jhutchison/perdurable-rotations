/** Server-only helpers for PayPal Orders v2, used for Venmo payments. */
import { clip } from "@/lib/records";

const isLive = () => process.env.PAYPAL_ENV === "live";

const apiBase = () =>
  isLive() ? "https://api-m.paypal.com" : "https://api-m.sandbox.paypal.com";

/**
 * PayPal settings for the pay page, or null when PayPal is off. A production
 * site never runs on sandbox money, so fake payments cannot show as "Paid".
 *
 * To go back to the plain Venmo link, set VENMO_MODE=link and redeploy. The
 * link code (api/pay/venmo, lib/venmo.ts) is kept for that and as the fallback.
 */
export function paypalConfig(): { clientId: string; sandbox: boolean } | null {
  if (process.env.VENMO_MODE === "link") return null;
  const clientId = process.env.PAYPAL_CLIENT_ID;
  if (!clientId || !process.env.PAYPAL_CLIENT_SECRET) return null;
  if (process.env.VERCEL_ENV === "production" && !isLive()) return null;
  return { clientId, sandbox: !isLive() };
}

/**
 * Troubleshooting note for the pay page: says why PayPal is on or off. Names
 * settings but never shows their values. Customers can see it, so remove it
 * once Venmo is working.
 */
export function paypalTestNote(): string {
  const where = process.env.VERCEL_ENV ?? "local";
  const problems = [
    process.env.VENMO_MODE === "link" && "VENMO_MODE is set to link",
    !process.env.PAYPAL_CLIENT_ID && "PAYPAL_CLIENT_ID is missing",
    !process.env.PAYPAL_CLIENT_SECRET && "PAYPAL_CLIENT_SECRET is missing",
    where === "production" &&
      !isLive() &&
      "production ignores sandbox keys (PAYPAL_ENV is not live)",
  ].filter(Boolean);
  return `${where}: ${problems.length ? problems.join("; ") : "PayPal settings found"}`;
}

async function accessToken(): Promise<string> {
  const basic = Buffer.from(
    `${process.env.PAYPAL_CLIENT_ID}:${process.env.PAYPAL_CLIENT_SECRET}`,
  ).toString("base64");
  const res = await fetch(`${apiBase()}/v1/oauth2/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${basic}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`PayPal sign-in failed: ${res.status}`);
  return ((await res.json()) as { access_token: string }).access_token;
}

async function call(path: string, body?: string) {
  const res = await fetch(`${apiBase()}${path}`, {
    method: body === undefined ? "GET" : "POST",
    headers: {
      Authorization: `Bearer ${await accessToken()}`,
      "Content-Type": "application/json",
    },
    body,
    cache: "no-store",
  });
  return { ok: res.ok, status: res.status, json: await res.json().catch(() => null) };
}

type Money = { currency_code: string; value: string };

export type PayPalOrder = {
  id: string;
  status: string;
  purchase_units: {
    custom_id?: string;
    amount?: Money;
    payments?: {
      captures?: {
        id: string;
        status: string;
        amount: Money;
        custom_id?: string;
        create_time?: string;
      }[];
    };
  }[];
};

/** What PayPal (and so Venmo) shows for the order, with the records in it. */
function orderDescription(summary: string): string {
  return clip(`Perdurable Rotations: ${summary}`, 127); // PayPal's limit
}

export async function createOrder(
  cents: number,
  slug: string,
  /** One-line list of the records, see lib/records.ts. */
  summary: string,
): Promise<string> {
  const { ok, status, json } = await call(
    "/v2/checkout/orders",
    JSON.stringify({
      intent: "CAPTURE",
      purchase_units: [
        {
          // "slug|records". Read back by lib/paypal-sale.ts, so the webhook
          // can finish a sale with the records even if the buyer never returns.
          custom_id: `${slug}|${summary}`,
          description: orderDescription(summary),
          amount: { currency_code: "USD", value: (cents / 100).toFixed(2) },
        },
      ],
    }),
  );
  if (!ok || !json?.id) throw new Error(`PayPal create order failed: ${status}`);
  return json.id as string;
}

async function getOrder(id: string): Promise<PayPalOrder> {
  const { ok, status, json } = await call(`/v2/checkout/orders/${id}`);
  if (!ok) throw new Error(`PayPal get order failed: ${status}`);
  return json as PayPalOrder;
}

/**
 * Takes the money for an approved order. The browser and the webhook may both
 * try; `firstTime` is true only for the call that actually captured it.
 */
/** Thrown while the buyer has not yet approved the order in Venmo. */
export class NotApprovedError extends Error {}

export async function captureOrder(
  id: string,
): Promise<{ order: PayPalOrder; firstTime: boolean }> {
  const { ok, status, json } = await call(`/v2/checkout/orders/${id}/capture`, "");
  if (ok) {
    // The capture reply can be brief, so read the full order back.
    return { order: await getOrder(id), firstTime: true };
  }
  const issue = json?.details?.[0]?.issue;
  if (issue === "ORDER_ALREADY_CAPTURED") {
    return { order: await getOrder(id), firstTime: false };
  }
  if (issue === "ORDER_NOT_APPROVED") throw new NotApprovedError(issue);
  throw new Error(`PayPal capture failed: ${status} ${issue ?? ""}`);
}

export async function verifyWebhook(headers: Headers, rawBody: string) {
  const webhookId = process.env.PAYPAL_WEBHOOK_ID;
  if (!webhookId) return false;
  const h = (name: string) => JSON.stringify(headers.get(name) ?? "");
  // The event is inserted as received; re-serializing it can break the check.
  const body = `{"auth_algo":${h("paypal-auth-algo")},"cert_url":${h("paypal-cert-url")},"transmission_id":${h("paypal-transmission-id")},"transmission_sig":${h("paypal-transmission-sig")},"transmission_time":${h("paypal-transmission-time")},"webhook_id":${JSON.stringify(webhookId)},"webhook_event":${rawBody}}`;
  const { json } = await call("/v1/notifications/verify-webhook-signature", body);
  return json?.verification_status === "SUCCESS";
}
