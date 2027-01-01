import { getRecordCrateLocation } from "@/data/record-crate-location";
import { initializeHelcimCheckout } from "@/lib/helcim";
import { checkAmountRange, parseAmountToCents } from "@/lib/money";
import { sealPaySession } from "@/lib/pay-session";
import { clientIp, isRateLimited } from "@/lib/rate-limit";
import { cleanRecords, summarizeRecords } from "@/lib/records";

export const runtime = "nodejs";

const SESSION_MS = 55 * 60 * 1000; // Helcim tokens last 60 minutes.

export async function POST(request: Request) {
  if (isRateLimited(`helcim-init:${clientIp(request)}`, 20, 60 * 60 * 1000)) {
    return Response.json(
      { error: "Too many attempts. Please try again in a bit." },
      { status: 429 },
    );
  }

  let body: { slug?: unknown; amount?: unknown; records?: unknown };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }

  const spot = typeof body.slug === "string" ? getRecordCrateLocation(body.slug) : undefined;
  if (!spot) return Response.json({ error: "Unknown location." }, { status: 400 });

  const records = cleanRecords(body.records);
  if (!records) {
    return Response.json(
      { error: "Add the title and artist of each record first." },
      { status: 400 },
    );
  }

  const cents = parseAmountToCents(body.amount);
  if (cents === null) {
    return Response.json({ error: "Enter a valid amount." }, { status: 400 });
  }
  const rangeError = checkAmountRange(cents);
  if (rangeError) return Response.json({ error: rangeError }, { status: 400 });

  try {
    const { checkoutToken, secretToken } = await initializeHelcimCheckout(
      cents,
      summarizeRecords(records),
    );
    const session = sealPaySession({
      s: secretToken,
      c: cents,
      l: spot.slug,
      e: Date.now() + SESSION_MS,
      k: records,
    });
    return Response.json({ checkoutToken, session });
  } catch (e) {
    console.error(e);
    return Response.json(
      { error: "Card payments are unavailable right now. Try Venmo instead." },
      { status: 503 },
    );
  }
}
