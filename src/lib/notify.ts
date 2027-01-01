import { Resend } from "resend";
import { formatCents } from "@/lib/money";

/** `records` is a list of lines (card) or one summary line (Venmo). */
type PaymentInfo = { cents: number; spotName: string; records?: string[] };

/** "Records:" followed by one indented line each, or nothing if there are none. */
function recordLines(records?: string[]): string[] {
  return records?.length ? ["Records:", ...records.map((r) => `  - ${r}`)] : [];
}

/**
 * Emails the owner. Never throws: a failed email must not stop a customer
 * from getting their receipt or payment link.
 */
async function emailOwner(subject: string, lines: string[]) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.CONTACT_FROM_EMAIL;
  const to = process.env.PAYMENT_NOTIFY_TO_EMAIL ?? process.env.CONTACT_TO_EMAIL;
  if (!apiKey || !from || !to) {
    console.warn("Payment email skipped: Resend env vars are not set.");
    return;
  }
  try {
    const time = new Date().toLocaleString("en-US", { timeZone: "America/Detroit" });
    const { error } = await new Resend(apiKey).emails.send({
      from,
      to,
      subject,
      text: [...lines, `Time: ${time}`].join("\n"),
    });
    if (error) console.error("Payment email failed:", error.message);
  } catch (e) {
    console.error("Payment email failed:", e instanceof Error ? e.message : e);
  }
}

/** Sent when a card payment is confirmed. */
export async function notifyCardPayment(
  info: PaymentInfo & { transactionId: string },
) {
  await emailOwner(
    `Card payment ${formatCents(info.cents)} at ${info.spotName}`,
    [
      `Amount: ${formatCents(info.cents)}`,
      `Location: ${info.spotName}`,
      ...recordLines(info.records),
      `Helcim transaction ID: ${info.transactionId}`,
    ],
  );
}

/** Sent when PayPal reports a Venmo payment. */
export async function notifyVenmoPaid(
  info: PaymentInfo & { transactionId: string; pending: boolean },
) {
  const state = info.pending ? "PENDING, not confirmed" : "paid";
  await emailOwner(
    `Venmo ${state}: ${formatCents(info.cents)} at ${info.spotName}`,
    [
      `Amount: ${formatCents(info.cents)}`,
      `Location: ${info.spotName}`,
      ...recordLines(info.records),
      `PayPal transaction ID: ${info.transactionId}`,
    ],
  );
}

/** Sent when someone starts a Venmo payment. No money has been confirmed. */
export async function notifyVenmoStarted(info: PaymentInfo & { code: string }) {
  await emailOwner(
    `Venmo started, NOT confirmed: ${formatCents(info.cents)} at ${info.spotName}`,
    [
      "Someone started a Venmo payment. This does not mean they paid.",
      "Look for the code in your Venmo history and check the amount.",
      "",
      `Amount: ${formatCents(info.cents)}`,
      `Location: ${info.spotName}`,
      ...recordLines(info.records),
      `Venmo code: ${info.code}`,
    ],
  );
}
