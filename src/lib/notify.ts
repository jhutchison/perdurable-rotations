import { Resend } from "resend";
import { formatCents } from "@/lib/money";

/**
 * Emails the owner when a card payment is confirmed. Never throws: a failed
 * email must not make a paid customer see an error.
 */
export async function notifyCardPayment(info: {
  cents: number;
  spotName: string;
  transactionId: string;
}) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.CONTACT_FROM_EMAIL;
  const to = process.env.PAYMENT_NOTIFY_TO_EMAIL ?? process.env.CONTACT_TO_EMAIL;
  if (!apiKey || !from || !to) {
    console.warn("Payment email skipped: Resend env vars are not set.");
    return;
  }
  try {
    await new Resend(apiKey).emails.send({
      from,
      to,
      subject: `Card payment ${formatCents(info.cents)} at ${info.spotName}`,
      text: [
        `Amount: ${formatCents(info.cents)}`,
        `Location: ${info.spotName}`,
        `Helcim transaction ID: ${info.transactionId}`,
        `Time: ${new Date().toLocaleString("en-US", { timeZone: "America/Detroit" })}`,
      ].join("\n"),
    });
  } catch (e) {
    console.error("Payment email failed:", e instanceof Error ? e.message : e);
  }
}
