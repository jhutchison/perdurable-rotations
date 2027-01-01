import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { RecordsForm } from "@/components/RecordsForm";
import {
  getRecordCrateLocation,
  slugFromParam,
} from "@/data/record-crate-location";
import { recordsFromSearchParams } from "@/lib/records";

type Props = {
  params: Promise<{ location: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export const metadata: Metadata = {
  title: "Pay",
  robots: { index: false, follow: false },
};

/** Step 1 of checkout: which records are you buying? */
export default async function RecordsPage({ params, searchParams }: Props) {
  const { location } = await params;
  const spot = getRecordCrateLocation(slugFromParam(location));
  if (!spot) redirect("/pay");

  // Coming back from the payment step to fix a title keeps what was typed.
  const initial = recordsFromSearchParams(await searchParams);

  return (
    <div className="mx-auto max-w-lg px-4 py-12 sm:px-6">
      <p className="text-sm font-medium uppercase tracking-wide text-[var(--color-foreground-muted)]">
        Paying at
      </p>
      <h1 className="mt-1 font-[family-name:var(--font-display)] text-3xl text-[var(--color-foreground)]">
        {spot.name}
      </h1>
      <h2 className="mt-8 text-xl font-semibold text-[var(--color-foreground)]">
        What are you buying?
      </h2>
      <p className="mt-2 text-[var(--color-foreground-muted)]">
        List each record&apos;s title and artist. It goes on your receipt and
        helps us keep our stock count right.
      </p>
      <div className="mt-6">
        <RecordsForm slug={spot.slug} initial={initial} />
      </div>
    </div>
  );
}
