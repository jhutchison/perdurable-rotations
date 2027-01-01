import { getRecordCrateLocation } from "@/data/record-crate-location";
import { verifyHelcimHash } from "@/lib/helcim";
import { notifyCardPayment } from "@/lib/notify";
import { openPaySession } from "@/lib/pay-session";
import { summarizeRecords } from "@/lib/records";
import { signReceipt } from "@/lib/receipt";

export const runtime = "nodejs";

type HelcimSuccess = {
  data: Record<string, unknown>;
  hash: string;
};

/** Parses JSON text; returns anything else unchanged. */
function fromJson(value: unknown): unknown {
  if (typeof value !== "string") return value;
  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
}

/**
 * Finds the `{ data, hash }` pair in Helcim's reply. It may arrive as text or
 * as an object, and may be wrapped in one or more outer `data` layers.
 */
function readHelcimMessage(eventMessage: unknown): HelcimSuccess | null {
  let node = fromJson(eventMessage);
  for (let depth = 0; depth < 4 && node && typeof node === "object"; depth++) {
    const { data, hash } = node as { data?: unknown; hash?: unknown };
    const inner = fromJson(data);
    if (typeof hash === "string" && inner && typeof inner === "object") {
      return { data: inner as Record<string, unknown>, hash };
    }
    node = inner;
  }
  return null;
}

/** Field names and types only, so logs hold no payment details. */
function describeShape(value: unknown, depth = 0): unknown {
  const node = fromJson(value);
  if (!node || typeof node !== "object" || depth > 3) return typeof node;
  return Object.fromEntries(
    Object.entries(node).map(([k, v]) => [k, describeShape(v, depth + 1)]),
  );
}

export async function POST(request: Request) {
  let body: { session?: unknown; eventMessage?: unknown };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }

  const session =
    typeof body.session === "string" ? openPaySession(body.session) : null;
  if (!session) {
    return Response.json(
      { error: "This payment session expired. Please start again." },
      { status: 400 },
    );
  }

  const message = readHelcimMessage(body.eventMessage);
  if (!message) {
    console.error(
      "Unrecognized Helcim response:",
      JSON.stringify(describeShape(body.eventMessage)),
    );
    return Response.json({ error: "Invalid payment response." }, { status: 400 });
  }
  const { data, hash } = message;

  // 1. The response really came from Helcim for THIS checkout.
  if (!verifyHelcimHash(data, hash, session.s)) {
    console.error("Helcim hash mismatch for transaction", data.transactionId);
    return Response.json(
      { error: "We could not verify this payment. Please contact us." },
      { status: 400 },
    );
  }

  // 2. It was approved, and for the amount we asked for.
  const paidCents = Math.round(Number(data.amount) * 100);
  if (data.status !== "APPROVED" || paidCents !== session.c) {
    return Response.json(
      { error: "The payment was not approved." },
      { status: 400 },
    );
  }

  const spot = getRecordCrateLocation(session.l);
  const transactionId = String(data.transactionId ?? "");
  if (!spot || !transactionId) {
    return Response.json({ error: "Invalid payment response." }, { status: 400 });
  }

  const token = signReceipt({
    v: 1,
    m: "card",
    c: session.c,
    l: spot.slug,
    t: Math.floor(Date.now() / 1000),
    r: transactionId,
    n: session.k ? summarizeRecords(session.k) : undefined,
  });

  await notifyCardPayment({
    cents: session.c,
    spotName: spot.name,
    transactionId,
    records: session.k?.map((r) => `${r.title} by ${r.artist}`),
  });

  return Response.json({ receiptUrl: `/receipt/${token}` });
}
