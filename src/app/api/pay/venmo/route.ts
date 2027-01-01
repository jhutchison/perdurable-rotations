import { randomInt } from "node:crypto";
import { getRecordCrateLocation } from "@/data/record-crate-location";
import { checkAmountRange, parseAmountToCents } from "@/lib/money";
import { notifyVenmoStarted } from "@/lib/notify";
import { clientIp, isRateLimited } from "@/lib/rate-limit";
import { cleanRecords, summarizeRecords } from "@/lib/records";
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
 * and a signed "not yet paid" page. It emails the owner that a payment was
 * started; match the code in the Venmo app/history.
 */
export async function POST(request: Request) {
  // Each start sends an email, so cap repeats.
  if (isRateLimited(`venmo-start:${clientIp(request)}`, 20, 60 * 60 * 1000)) {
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

  if (!process.env.VENMO_BUSINESS_USERNAME) {
    return Response.json(
      { error: "Venmo is unavailable right now. Try paying by card." },
      { status: 503 },
    );
  }

  const code = makeCode();
  const token = signReceipt({
    v: 1,
    m: "venmo",
    c: cents,
    l: spot.slug,
    t: Math.floor(Date.now() / 1000),
    r: code,
    n: summarizeRecords(records),
  });

  await notifyVenmoStarted({
    cents,
    spotName: spot.name,
    code,
    records: records.map((r) => `${r.title} by ${r.artist}`),
  });

  return Response.json({ receiptUrl: `/receipt/${token}` });
}
