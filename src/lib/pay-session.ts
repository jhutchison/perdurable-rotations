import {
  createCipheriv,
  createDecipheriv,
  createHash,
  randomBytes,
} from "node:crypto";
import type { RecordEntry } from "@/lib/records";
import { getReceiptSecret } from "@/lib/secret";

/**
 * Helcim hands us a one-time `secretToken` when a checkout starts, and we need
 * it again to verify the payment. With no database, we encrypt it (plus the
 * expected amount and location) into an opaque blob the browser carries back.
 * The browser cannot read or change it (AES-256-GCM).
 */
export type PaySession = {
  /** Helcim secretToken. */
  s: string;
  /** Expected amount in cents. */
  c: number;
  /** Pay-spot slug. */
  l: string;
  /** Expiry, ms since epoch. */
  e: number;
  /** The records being bought. */
  k?: RecordEntry[];
};

function key(): Buffer {
  return createHash("sha256").update(`pay-session:${getReceiptSecret()}`).digest();
}

export function sealPaySession(session: PaySession): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key(), iv);
  const data = Buffer.concat([
    cipher.update(JSON.stringify(session), "utf8"),
    cipher.final(),
  ]);
  return Buffer.concat([iv, cipher.getAuthTag(), data]).toString("base64url");
}

export function openPaySession(token: string): PaySession | null {
  try {
    const raw = Buffer.from(token, "base64url");
    if (raw.length < 29) return null;
    const decipher = createDecipheriv("aes-256-gcm", key(), raw.subarray(0, 12));
    decipher.setAuthTag(raw.subarray(12, 28));
    const json = Buffer.concat([
      decipher.update(raw.subarray(28)),
      decipher.final(),
    ]).toString("utf8");
    const s = JSON.parse(json) as PaySession;
    if (
      typeof s.s === "string" &&
      Number.isInteger(s.c) &&
      typeof s.l === "string" &&
      typeof s.e === "number" &&
      s.e > Date.now()
    ) {
      return s;
    }
  } catch {
    // tampered, wrong key, or malformed
  }
  return null;
}
