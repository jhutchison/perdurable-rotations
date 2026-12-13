import { randomInt } from "node:crypto";
import { getPaySpot } from "@/data/pay-spots";
import { checkAmountRange, parseAmountToCents } from "@/lib/money";
import { signReceipt } from "@/lib/receipt";

export const runtime = "nodejs";

// No 0/O/1/I so a code is easy to read aloud and match in Venmo history.
const CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

function makeCode(): string {
  return Array.from(
    { length: 6 },
    () => CODE_ALPHABET[randomInt(CODE_ALPHABET.length)],
  ).join("");
}

/**
 * Venmo has no confirmation callback for a plain profile link, so this route
 * only prepares the payment: it issues a code that goes into the Venmo note
 * and a signed receipt the customer can show. The clerk (or you) match the
 * code in the Venmo app/history.
 */
export async function POST(request: Request) {
  let body: { slug?: unknown; amount?: unknown };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }

  const spot = typeof body.slug === "string" ? getPaySpot(body.slug) : undefined;
  if (!spot) return Response.json({ error: "Unknown location." }, { status: 400 });

  const cents = parseAmountToCents(body.amount);
  if (cents === null) {
    return Response.json({ error: "Enter a valid amount." }, { status: 400 });
  }
  const rangeError = checkAmountRange(cents);
  if (rangeError) return Response.json({ error: rangeError }, { status: 400 });

  if (!process.env.VENMO_BUSINESS_USERNAME) {
    return Response.json(
      { error: "Venmo is unavailable right now. Try paying by card." },
      { status: 503 },
    );
  }

  const token = signReceipt({
    v: 1,
    m: "venmo",
    c: cents,
    l: spot.slug,
    t: Math.floor(Date.now() / 1000),
    r: makeCode(),
  });

  return Response.json({ receiptUrl: `/receipt/${token}` });
}
