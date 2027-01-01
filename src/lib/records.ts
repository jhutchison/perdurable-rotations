/**
 * The records a customer is buying. Collected on the first step of checkout,
 * carried in the page address to the payment step, then sent on with the
 * payment (receipt, owner email, PayPal order, Helcim).
 *
 * No Node-only imports here: the browser uses these helpers too.
 */
export type RecordEntry = { title: string; artist: string };

export const MAX_RECORDS = 10;
export const MAX_TITLE = 80;
export const MAX_ARTIST = 60;
/** Longest one-line summary. PayPal's custom_id holds 255 characters in all. */
export const SUMMARY_MAX = 220;

/** Shortens text to `max` characters, ending in "…" when cut. */
export function clip(text: string, max: number): string {
  return text.length <= max ? text : `${text.slice(0, Math.max(0, max - 1)).trimEnd()}…`;
}

function tidy(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value
    .replace(/[\u0000-\u001f\u007f]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max)
    .trim();
}

/** Cleans and checks a list from the browser. Null if it is not usable. */
export function cleanRecords(input: unknown): RecordEntry[] | null {
  if (!Array.isArray(input) || input.length < 1 || input.length > MAX_RECORDS) {
    return null;
  }
  const out: RecordEntry[] = [];
  for (const item of input) {
    const title = tidy((item as RecordEntry | null)?.title, MAX_TITLE);
    const artist = tidy((item as RecordEntry | null)?.artist, MAX_ARTIST);
    if (!title || !artist) return null;
    out.push({ title, artist });
  }
  return out;
}

/** `?t=Title&a=Artist&t=Title&a=Artist` for the page address. */
export function recordsToQuery(records: RecordEntry[]): string {
  const params = new URLSearchParams();
  for (const r of records) {
    params.append("t", r.title);
    params.append("a", r.artist);
  }
  return params.toString();
}

type SearchParams = { [key: string]: string | string[] | undefined };

const many = (v: string | string[] | undefined) =>
  v === undefined ? [] : Array.isArray(v) ? v : [v];

/** Reads the records back out of a page's searchParams. */
export function recordsFromSearchParams(sp: SearchParams): RecordEntry[] | null {
  const titles = many(sp.t);
  const artists = many(sp.a);
  if (titles.length !== artists.length) return null;
  return cleanRecords(titles.map((title, i) => ({ title, artist: artists[i] })));
}

/**
 * One line such as "Kind of Blue by Miles Davis; Rumours by Fleetwood Mac".
 * If the list is too long it ends "(+2 more)", so the count is never lost.
 */
export function summarizeRecords(
  records: RecordEntry[],
  max = SUMMARY_MAX,
): string {
  const parts = records.map((r) => `${r.title} by ${r.artist}`);
  const all = parts.join("; ");
  if (all.length <= max) return all;

  const more = (n: number) => (n > 0 ? ` (+${n} more)` : "");
  let out = "";
  let used = 0;
  for (const part of parts) {
    const next = used === 0 ? part : `${out}; ${part}`;
    if (next.length + more(parts.length - used - 1).length > max) break;
    out = next;
    used++;
  }
  if (used === 0) {
    const suffix = more(parts.length - 1);
    return clip(parts[0], max - suffix.length) + suffix;
  }
  return out + more(parts.length - used);
}
