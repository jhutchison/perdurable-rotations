/** Smallest and largest payment accepted through the pay page. */
export const MIN_CENTS = 100; // $1.00
export const MAX_CENTS = 50_000; // $500.00

/** Parses "12", "12.5", "$12.50" into integer cents. Returns null if invalid. */
export function parseAmountToCents(input: unknown): number | null {
  if (typeof input !== "string" && typeof input !== "number") return null;
  const text = String(input).trim().replace(/^\$/, "").replace(/,/g, "");
  if (!/^\d{1,6}(\.\d{1,2})?$/.test(text)) return null;
  const [dollars, cents = ""] = text.split(".");
  return Number(dollars) * 100 + Number(cents.padEnd(2, "0"));
}

export function checkAmountRange(cents: number): string | null {
  if (cents < MIN_CENTS) return `The minimum payment is ${formatCents(MIN_CENTS)}.`;
  if (cents > MAX_CENTS) return `The maximum payment is ${formatCents(MAX_CENTS)}.`;
  return null;
}

export function formatCents(cents: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(cents / 100);
}
