/** Server-side signing secret. Set RECEIPT_SECRET to a long random string. */
export function getReceiptSecret(): string {
  const secret = process.env.RECEIPT_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error("RECEIPT_SECRET must be set (at least 16 characters).");
  }
  return secret;
}
