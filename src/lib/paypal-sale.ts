import { getRecordCrateLocation } from "@/data/record-crate-location";
import { notifyVenmoPaid } from "@/lib/notify";
import { captureOrder } from "@/lib/paypal";
import { signReceipt } from "@/lib/receipt";

/**
 * Captures an approved order, emails the owner once, and returns the receipt
 * address. Used by both the browser route and the webhook.
 */
export async function completePayPalSale(orderId: string): Promise<string> {
  const { order, firstTime } = await captureOrder(orderId);
  const unit = order.purchase_units[0];
  const capture = unit?.payments?.captures?.[0];
  // custom_id is "slug|records"; older orders have just the slug.
  const [slug, ...rest] = (unit?.custom_id ?? capture?.custom_id ?? "").split("|");
  const summary = rest.join("|").trim() || undefined;
  const spot = getRecordCrateLocation(slug);
  if (!capture || !spot || capture.amount.currency_code !== "USD") {
    throw new Error(`PayPal order ${orderId} is not one of ours or has no payment.`);
  }
  if (capture.status !== "COMPLETED" && capture.status !== "PENDING") {
    throw new Error(`PayPal payment ${capture.id} is ${capture.status}.`);
  }

  const pending = capture.status === "PENDING";
  const cents = Math.round(Number(capture.amount.value) * 100);
  const token = signReceipt({
    v: 1,
    m: pending ? "paypal-pending" : "paypal",
    c: cents,
    l: spot.slug,
    // The payment time, so asking again later does not make a "fresh" receipt.
    t: Math.floor((Date.parse(capture.create_time ?? "") || Date.now()) / 1000),
    r: capture.id,
    n: summary,
  });

  if (firstTime) {
    await notifyVenmoPaid({
      cents,
      spotName: spot.name,
      transactionId: capture.id,
      pending,
      records: summary ? [summary] : undefined,
    });
  }
  return `/receipt/${token}`;
}
