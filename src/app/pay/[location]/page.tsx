import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PayForm } from "@/components/PayForm";
import { getRecordCrateLocation } from "@/data/record-crate-location";
import { paypalConfig, paypalTestNote } from "@/lib/paypal";

// Read the PayPal settings on each visit, not only when the site is built.
export const dynamic = "force-dynamic";

type Props = { params: Promise<{ location: string }> };

export const metadata: Metadata = {
  title: "Pay",
  robots: { index: false, follow: false },
};

export default async function PayPage({ params }: Props) {
  const { location } = await params;
  const spot = getRecordCrateLocation(location);
  if (!spot) redirect("/pay");

  return (
    <div className="mx-auto max-w-lg px-4 py-12 sm:px-6">
      <p className="text-sm font-medium uppercase tracking-wide text-[var(--color-foreground-muted)]">
        Paying at
      </p>
      <h1 className="mt-1 font-[family-name:var(--font-display)] text-3xl text-[var(--color-foreground)]">
        {spot.name}
      </h1>
      {!spot.staffed ? (
        <p className="mt-3 text-[var(--color-foreground-muted)]">
          This crate runs on the honor system. Add up your picks, pay below
          before you leave.
        </p>
      ) : null}
      <div className="mt-8">
        <PayForm slug={spot.slug} paypal={paypalConfig()}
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
