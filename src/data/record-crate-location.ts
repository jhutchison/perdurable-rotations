import spots from "./self-pay-box-locations.json";

/**
 * A place where customers can scan a QR code to pay.
 *
 * Slugs are permanent: they are printed into QR codes, so never rename one.
 * (Event dates in record-locations.ts change; these do not.)
 * The same JSON file feeds scripts/generate-qr.mjs.
 */
export type RecordCrateLocation = {
  slug: string;
  name: string;
  /** Short label used in Venmo notes and emails. */
  shortName: string;
  /** false = unattended crate (honor system). */
};

export const RECORD_CRATE_LOCATIONS: RecordCrateLocation[] = spots;

export function getRecordCrateLocation(slug: string): RecordCrateLocation | undefined {
  return RECORD_CRATE_LOCATIONS.find((s) => s.slug === slug);
}

/**
 * The slug from a page address. A slug with a space arrives as "42%20North",
 * so decode it first. A broken escape such as "%E0%A4%A" returns "".
 */
export function slugFromParam(param: string): string {
  try {
    return decodeURIComponent(param);
  } catch {
    return "";
  }
}
