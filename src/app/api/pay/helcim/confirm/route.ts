import { getPaySpot } from "@/data/pay-spots";
import { verifyHelcimHash } from "@/lib/helcim";
import { notifyCardPayment } from "@/lib/notify";
import { openPaySession } from "@/lib/pay-session";
import { signReceipt } from "@/lib/receipt";

export const runtime = "nodejs";

type HelcimSuccess = {
  data?: Record<string, unknown>;
  hash?: string;
};

/**
 * Accepts both `{ data, hash }` and `{ status, data: { data, hash } }`.
 * Helcim's docs are unclear about which one the payment window sends.
 */
function readHelcimMessage(eventMessage: unknown): HelcimSuccess | null {
  try {
    const parsed = JSON.parse(String(eventMessage));
    return typeof parsed?.data?.hash === "string" ? parsed.data : parsed;
  } catch {
    return null;
  }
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
    return Response.json({ error: "Invalid payment response." }, { status: 400 });
  }

  const { data, hash } = message;
  if (!data || typeof hash !== "string") {
    return Response.json({ error: "Invalid payment response." }, { status: 400 });
  }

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

  const spot = getPaySpot(session.l);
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
  });

  await notifyCardPayment({
    cents: session.c,
    spotName: spot.name,
    transactionId,
  });

  return Response.json({ receiptUrl: `/receipt/${token}` });
}
