import type { Metadata } from "next";
import Link from "next/link";
import { LiveClock } from "@/components/LiveClock";
import { getRecordCrateLocation } from "@/data/record-crate-location";
import { formatCents } from "@/lib/money";
import { verifyReceipt } from "@/lib/receipt";
import { venmoLink, venmoNote } from "@/lib/venmo";

type Props = { params: Promise<{ token: string }> };

export const metadata: Metadata = {
  title: "Receipt",
  robots: { index: false, follow: false },
};

function formatWhen(unixSeconds: number): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Detroit",
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(unixSeconds * 1000));
}

export default async function ReceiptPage({ params }: Props) {
  const { token } = await params;
  const receipt = verifyReceipt(token);

  if (!receipt) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 sm:px-6">
        <h1 className="font-[family-name:var(--font-display)] text-3xl text-[var(--color-foreground)]">
          Receipt not valid
        </h1>
        <p className="mt-4 text-[var(--color-foreground-muted)]">
          This receipt link is damaged or wasn&apos;t issued by us.
        </p>
        <p className="mt-8">
          <Link
            href="/pay"
            className="font-medium text-[var(--color-accent)] underline-offset-2 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-ring)]"
          >
            Make a payment
          </Link>
        </p>
      </div>
    );
  }

  const spot = getRecordCrateLocation(receipt.l);
  const isCard = receipt.m === "card";
  // "venmo" is the plain link, which the site cannot confirm.
  const isLink = receipt.m === "venmo";
  const isPending = receipt.m === "paypal-pending";
  const link = isLink ? venmoLink(receipt) : null;

  return (
    <div className="mx-auto max-w-lg px-4 py-10 sm:px-6">
      <div className="rounded-2xl border-2 border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-sm">
        <p className="text-sm font-semibold uppercase tracking-wide text-[var(--color-foreground-muted)]">
          Perdurable Rotations · {isLink ? "Payment request" : "Receipt"}
        </p>

        {!isLink && !isPending ? (
          <p
            className="mt-4 inline-block rounded-full bg-[var(--color-accent)] px-3 py-1 text-sm font-semibold text-[var(--color-accent-contrast)]"
            role="status"
          >
            ✓ Paid by {isCard ? "card" : "Venmo"}
          </p>
        ) : (
          <p
            className="mt-4 rounded-lg border-4 border-dashed border-[var(--color-accent)] px-3 py-2 text-xl font-bold text-[var(--color-foreground)]"
            role="status"
          >
            {isPending
              ? "PAYMENT PENDING: not confirmed yet"
              : "NOT YET PAID: finish in Venmo"}
          </p>
        )}

        <h1 className="mt-4 text-5xl font-semibold tabular-nums text-[var(--color-foreground)]">
          {formatCents(receipt.c)}
        </h1>

        <dl className="mt-6 grid gap-3 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-[var(--color-foreground-muted)]">Location</dt>
            <dd className="text-right font-medium text-[var(--color-foreground)]">
              {spot?.name ?? receipt.l}
            </dd>
          </div>
          {receipt.n ? (
            <div className="flex justify-between gap-4">
              <dt className="text-[var(--color-foreground-muted)]">Records</dt>
              <dd className="text-right font-medium text-[var(--color-foreground)] [overflow-wrap:anywhere]">
                {receipt.n}
              </dd>
            </div>
          ) : null}
          <div className="flex justify-between gap-4">
            <dt className="text-[var(--color-foreground-muted)]">Date</dt>
            <dd className="text-right font-medium text-[var(--color-foreground)]">
              {formatWhen(receipt.t)}
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-[var(--color-foreground-muted)]">
              {isLink ? "Venmo code" : "Transaction"}
            </dt>
            <dd className="text-right font-mono font-medium text-[var(--color-foreground)]">
              {receipt.r}
            </dd>
          </div>
          <div className="flex justify-between gap-4 border-t border-[var(--color-border)] pt-3">
            <dt className="text-[var(--color-foreground-muted)]">Time now</dt>
            <dd className="text-right text-[var(--color-foreground)]">
              <LiveClock />
            </dd>
          </div>
        </dl>
      </div>

      {isPending ? (
        <p className="mt-6 text-sm text-[var(--color-foreground-muted)]">
          PayPal is still processing this payment. Don&apos;t pay again. Save
          this link and show it to us if asked.
        </p>
      ) : !isLink ? (
        <p className="mt-6 text-sm text-[var(--color-foreground-muted)]">
          Show this screen to the clerk
          
          Save the link if you want to come back to it.
        </p>
      ) : (
        <section
          className="mt-6 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-5"
          aria-labelledby="venmo-steps"
        >
          <h2
            id="venmo-steps"
            className="text-base font-semibold text-[var(--color-foreground)]"
          >
            Finish paying in Venmo
          </h2>
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-[var(--color-foreground)]">
            <li>
              Tap <strong>Open Venmo</strong> and send the payment. Keep the
              note exactly as filled in.
            </li>
      
              <li>
                Show the clerk your Venmo confirmation screen, with the amount
                and code <span className="font-mono">{receipt.r}</span>. This
                page is not proof of payment.
              </li>
          </ol>
          {link ? (
            <a
              href={link}
              className="mt-4 inline-flex min-h-12 w-full items-center justify-center rounded-lg bg-[var(--color-accent)] px-4 py-3 text-base font-semibold text-[var(--color-accent-contrast)] hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-ring)]"
            >
              Open Venmo
            </a>
          ) : null}
          <p className="mt-4 text-xs text-[var(--color-foreground-muted)]">
            If the note isn&apos;t pre-filled, type it in:{" "}
            <span className="font-mono text-[var(--color-foreground)]">
              {venmoNote(receipt)}
            </span>
          </p>
        </section>
      )}
    </div>
  );
}
