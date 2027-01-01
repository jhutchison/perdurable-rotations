import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { PayForm } from "@/components/PayForm";
import { getRecordCrateLocation } from "@/data/record-crate-location";
import { paypalConfig, paypalTestNote } from "@/lib/paypal";
import { recordsFromSearchParams, recordsToQuery } from "@/lib/records";

// Read the PayPal settings on each visit, not only when the site is built.
export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ location: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export const metadata: Metadata = {
  title: "Pay",
  robots: { index: false, follow: false },
};

/** Step 2 of checkout: the records are known, now take payment. */
export default async function CheckoutPage({ params, searchParams }: Props) {
  const { location } = await params;
  const spot = getRecordCrateLocation(location);
  if (!spot) redirect("/pay");

  // No valid records in the address (for example a bookmarked link): start over.
  const records = recordsFromSearchParams(await searchParams);
  const base = `/pay/${encodeURIComponent(spot.slug)}`;
  if (!records) redirect(base);

  return (
    <div className="mx-auto max-w-lg px-4 py-12 sm:px-6">
      <p className="text-sm font-medium uppercase tracking-wide text-[var(--color-foreground-muted)]">
        Paying at
      </p>
      <h1 className="mt-1 font-[family-name:var(--font-display)] text-3xl text-[var(--color-foreground)]">
        {spot.name}
      </h1>

      <section
        aria-labelledby="your-records"
        className="mt-6 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-4"
      >
        <div className="flex items-baseline justify-between gap-4">
          <h2
            id="your-records"
            className="text-sm font-semibold text-[var(--color-foreground)]"
          >
            Your records
          </h2>
          <Link
            href={`${base}?${recordsToQuery(records)}`}
            className="text-sm font-medium text-[var(--color-accent)] underline-offset-2 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-ring)]"
          >
            Edit
          </Link>
        </div>
        <ul className="mt-2 grid gap-1 text-sm text-[var(--color-foreground)]">
          {records.map((r, i) => (
            <li key={i}>
              {r.title} <span className="text-[var(--color-foreground-muted)]">by {r.artist}</span>
            </li>
          ))}
        </ul>
      </section>

      <div className="mt-8">
        <PayForm
          slug={spot.slug}
          records={records}
          paypal={paypalConfig()}
          testNote={paypalTestNote()}
        />
      </div>
      <p className="mt-8 text-sm text-[var(--color-foreground-muted)]">
        Card payments are handled securely by Helcim. We never see your card
        number.
      </p>
    </div>
  );
}
