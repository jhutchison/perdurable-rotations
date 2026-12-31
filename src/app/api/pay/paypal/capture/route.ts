import { NotApprovedError, paypalConfig } from "@/lib/paypal";
import { completePayPalSale } from "@/lib/paypal-sale";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const orderId = body?.orderId;
  if (!paypalConfig() || typeof orderId !== "string" || !/^[A-Z0-9]{10,30}$/.test(orderId)) {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }
  try {
    return Response.json({ receiptUrl: await completePayPalSale(orderId) });
  } catch (e) {
    if (e instanceof NotApprovedError) {
      return Response.json({ error: "Not approved yet." }, { status: 409 });
    }
    console.error(e instanceof Error ? e.message : e);
    return Response.json(
      {
        error:
          "We could not confirm your payment. Check your Venmo history before paying again.",
      },
      { status: 502 },
    );
  }
}
