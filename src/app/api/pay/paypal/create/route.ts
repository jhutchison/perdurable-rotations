import { getRecordCrateLocation } from "@/data/record-crate-location";
import { checkAmountRange, parseAmountToCents } from "@/lib/money";
import { createOrder, paypalConfig } from "@/lib/paypal";
import { clientIp, isRateLimited } from "@/lib/rate-limit";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (isRateLimited(`paypal-create:${clientIp(request)}`, 30, 60 * 60 * 1000)) {
    return Response.json(
      { error: "Too many attempts. Please try again in a bit." },
      { status: 429 },
    );
  }
  if (!paypalConfig()) {
    return Response.json({ error: "Venmo is unavailable." }, { status: 503 });
  }

  const body = await request.json().catch(() => null);
  const spot = typeof body?.slug === "string" ? getRecordCrateLocation(body.slug) : undefined;
  if (!spot) return Response.json({ error: "Unknown location." }, { status: 400 });

  const cents = parseAmountToCents(body.amount);
  if (cents === null) {
    return Response.json({ error: "Enter a valid amount." }, { status: 400 });
  }
  const rangeError = checkAmountRange(cents);
  if (rangeError) return Response.json({ error: rangeError }, { status: 400 });

  try {
    return Response.json({ orderId: await createOrder(cents, spot.slug) });
  } catch (e) {
    console.error(e instanceof Error ? e.message : e);
    return Response.json({ error: "Venmo is unavailable." }, { status: 502 });
  }
}
