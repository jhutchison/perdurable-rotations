import { getRecordCrateLocation } from "@/data/record-crate-location";
import type { ReceiptPayload } from "@/lib/receipt";

/** The note the customer sends with their Venmo payment (shows in Venmo history). */
export function venmoNote(p: ReceiptPayload): string {
  const spot = getRecordCrateLocation(p.l);
  const note = `Perdurable Rotations - ${spot?.shortName ?? p.l} - ${p.r}`;
  return p.n ? `${note} - ${p.n}` : note;
}

/** Link that opens Venmo (app on phones, web otherwise) with amount and note filled in. */
export function venmoLink(p: ReceiptPayload): string | null {
  const username = process.env.VENMO_BUSINESS_USERNAME?.replace(/^@/, "");
  if (!username) return null;
  const params = new URLSearchParams({
    txn: "pay",
    amount: (p.c / 100).toFixed(2),
    note: venmoNote(p),
  });
  return `https://venmo.com/${encodeURIComponent(username)}?${params}`;
}
