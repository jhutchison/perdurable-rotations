import type { Metadata } from "next";
import Link from "next/link";
import { RECORD_CRATE_LOCATIONS } from "@/data/record-crate-location";

export const metadata: Metadata = {
  title: "Pay",
  robots: { index: false, follow: false },
};

export default function PayIndexPage() {
  return (
    <div className="mx-auto max-w-lg px-4 py-12 sm:px-6">
      <h1 className="font-[family-name:var(--font-display)] text-3xl text-[var(--color-foreground)]">
        Where are you paying?
      </h1>
      <p className="mt-3 text-[var(--color-foreground-muted)]">
        Pick the spot you&apos;re at so we can match your payment to it.
      </p>
      <ul className="mt-8 grid gap-3">
        {RECORD_CRATE_LOCATIONS.map((spot) => (
          <li key={spot.slug}>
            <Link
              href={`/pay/${spot.slug}`}
              className="block rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3 font-medium text-[var(--color-foreground)] hover:bg-[var(--color-surface-muted)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-ring)]"
            >
              {spot.name}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
