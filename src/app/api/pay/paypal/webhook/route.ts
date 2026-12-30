import { paypalConfig, verifyWebhook } from "@/lib/paypal";
import { completePayPalSale } from "@/lib/paypal-sale";

export const runtime = "nodejs";

/** Finishes payments where the buyer approved in Venmo but never came back. */
export async function POST(request: Request) {
  if (!paypalConfig()) return new Response(null, { status: 503 });
  const raw = await request.text();
  try {
    const event = JSON.parse(raw);
    if (!(await verifyWebhook(request.headers, raw))) {
      return new Response(null, { status: 400 });
    }
    if (event.event_type === "CHECKOUT.ORDER.APPROVED") {
      await completePayPalSale(String(event.resource?.id));
    }
    return new Response(null, { status: 200 });
  } catch (e) {
    console.error("PayPal webhook:", e instanceof Error ? e.message : e);
    // A failure status makes PayPal send the event again.
    return new Response(null, { status: 500 });
  }
}
