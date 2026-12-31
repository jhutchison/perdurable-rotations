"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { VenmoButton, type VenmoStatus } from "@/components/VenmoButton";
import { MAX_CENTS, MIN_CENTS, formatCents } from "@/lib/money";

declare global {
  interface Window {
    appendHelcimPayIframe?: (checkoutToken: string, allowExit?: boolean) => void;
    removeHelcimPayIframe?: () => void;
  }
}

const HELCIM_SCRIPT = "https://secure.helcim.app/helcim-pay/services/start.js";

function loadHelcimScript(): Promise<void> {
  if (window.appendHelcimPayIframe) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${HELCIM_SCRIPT}"]`,
    );
    const script = existing ?? document.createElement("script");
    script.addEventListener("load", () => resolve());
    script.addEventListener("error", () =>
      reject(new Error("Could not load the card form.")),
    );
    if (!existing) {
      script.src = HELCIM_SCRIPT;
      document.head.appendChild(script);
    }
  });
}

const button =
  "inline-flex min-h-12 w-full items-center justify-center rounded-lg px-4 py-3 text-base font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-ring)] disabled:cursor-not-allowed disabled:opacity-60";

type Props = {
  slug: string;
  paypal: { clientId: string; sandbox: boolean } | null;
  /** Set on test deployments only. */
  testNote: string | null;
};

export function PayForm({ slug, paypal, testNote }: Props) {
  const router = useRouter();
  const amountId = useId();
  const errorId = useId();
  const helpId = useId();
  const [amount, setAmount] = useState("");
  const [busy, setBusy] = useState<null | "card" | "venmo">(null);
  const [error, setError] = useState<string | null>(null);
  const cleanup = useRef<(() => void) | null>(null);
  const [venmo, setVenmo] = useState<VenmoStatus>(
    paypal ? "loading" : "unavailable",
  );

  useEffect(() => () => cleanup.current?.(), []);

  function validate(): boolean {
    if (!/^\$?\d{1,6}(\.\d{1,2})?$/.test(amount.trim())) {
      setError("Enter an amount like 12 or 12.50.");
      return false;
    }
    const cents = Math.round(Number(amount.trim().replace("$", "")) * 100);
    if (cents < MIN_CENTS || cents > MAX_CENTS) {
      setError(
        `Amounts must be between ${formatCents(MIN_CENTS)} and ${formatCents(MAX_CENTS)}.`,
      );
      return false;
    }
    return true;
  }

  async function post<T>(url: string, body: unknown): Promise<T> {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const json = (await res.json()) as T & { error?: string };
    if (!res.ok) throw new Error(json.error ?? "Something went wrong.");
    return json;
  }

  async function payWithVenmo() {
    setError(null);
    if (!validate()) return;
    setBusy("venmo");
    try {
      const { receiptUrl } = await post<{ receiptUrl: string }>("/api/pay/venmo", {
        slug,
        amount: amount.trim(),
      });
      router.push(receiptUrl);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
      setBusy(null);
    }
  }

  const [venmoReason, setVenmoReason] = useState("");

  function updateVenmo(status: VenmoStatus, reason = "") {
    setVenmo(status);
    setVenmoReason(reason);
  }

  async function createVenmoOrder(): Promise<string> {
    setError(null);
    const { orderId } = await post<{ orderId: string }>("/api/pay/paypal/create", {
      slug,
      amount: amount.trim(),
    });
    return orderId;
  }

  async function captureVenmoOrder(orderId: string) {
    setBusy("venmo");
    try {
      const { receiptUrl } = await post<{ receiptUrl: string }>(
        "/api/pay/paypal/capture",
        { orderId },
      );
      router.push(receiptUrl);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not confirm payment.");
      setBusy(null);
    }
  }

  async function payWithCard() {
    setError(null);
    if (!validate()) return;
    setBusy("card");
    try {
      const { checkoutToken, session } = await post<{
        checkoutToken: string;
        session: string;
      }>("/api/pay/helcim/initialize", { slug, amount: amount.trim() });

      await loadHelcimScript();

      const eventKey = `helcim-pay-js-${checkoutToken}`;
      const onMessage = async (event: MessageEvent) => {
        if (event.data?.eventName !== eventKey) return;
        const status = event.data.eventStatus as string;

        if (status === "SUCCESS") {
          cleanup.current?.();
          setBusy("card");
          try {
            // The server verifies Helcim's signature before issuing a receipt.
            const { receiptUrl } = await post<{ receiptUrl: string }>(
              "/api/pay/helcim/confirm",
              { session, eventMessage: event.data.eventMessage },
            );
            window.removeHelcimPayIframe?.();
            router.push(receiptUrl);
          } catch (e) {
            window.removeHelcimPayIframe?.();
            setError(e instanceof Error ? e.message : "Could not confirm payment.");
            setBusy(null);
          }
        } else if (status === "ABORTED") {
          cleanup.current?.();
          setError("The card was declined. Please try another card or Venmo.");
          setBusy(null);
        } else if (status === "HIDE") {
          cleanup.current?.();
          setBusy(null);
        }
      };

      window.addEventListener("message", onMessage);
      cleanup.current = () => {
        window.removeEventListener("message", onMessage);
        cleanup.current = null;
      };
      window.appendHelcimPayIframe?.(checkoutToken);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
      setBusy(null);
    }
  }

  return (
    <form
      onSubmit={(e) => e.preventDefault()}
      className="grid gap-5"
      noValidate
    >
      <div className="grid gap-2">
        <label
          htmlFor={amountId}
          className="text-sm font-semibold text-[var(--color-foreground)]"
        >
          Amount (USD)
        </label>
        <div className="relative">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-lg text-[var(--color-foreground-muted)]"
          >
            $
          </span>
          <input
            id={amountId}
            name="amount"
            type="text"
            inputMode="decimal"
            autoComplete="off"
            placeholder="0.00"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            disabled={busy !== null}
            aria-describedby={error ? `${helpId} ${errorId}` : helpId}
            aria-invalid={error ? true : undefined}
            className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] py-3 pl-8 pr-3 text-2xl font-semibold text-[var(--color-foreground)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-ring)] disabled:opacity-60"
          />
        </div>
        <p id={helpId} className="text-sm text-[var(--color-foreground-muted)]">
          Enter your total. {formatCents(MIN_CENTS)}–
          {formatCents(MAX_CENTS)}.
        </p>
      </div>

      {error ? (
        <div
          id={errorId}
          role="alert"
          className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-muted)] px-4 py-3 text-sm text-[var(--color-foreground)]"
        >
          {error}
        </div>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={payWithCard}
          disabled={busy !== null}
          className={`${button} bg-[var(--color-accent)] text-[var(--color-accent-contrast)] hover:brightness-110`}
        >
          {busy === "card" ? "Working…" : "Pay by card"}
        </button>
        <div className={busy === "card" ? "pointer-events-none opacity-60" : ""}>
          {paypal ? (
            <VenmoButton
              {...paypal}
              status={venmo}
              onStatus={updateVenmo}
              validate={validate}
              createOrder={createVenmoOrder}
              capture={captureVenmoOrder}
              onFail={(message) => {
                setError(message);
                setBusy(null);
              }}
            />
          ) : null}
          {venmo === "unavailable" ? (
          <button
            type="button"
            onClick={payWithVenmo}
            disabled={busy !== null}
            className={`${button} border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-foreground)] hover:bg-[var(--color-surface-muted)]`}
          >
            {busy === "venmo" ? "Working…" : "Pay with Venmo"}
          </button>
          ) : null}
        </div>
      </div>

      {paypal && venmo === "unavailable" ? (
        <p className="text-sm text-[var(--color-foreground-muted)]">
          For instant Venmo confirmation, open this page in Safari (iPhone) or
          Chrome (Android).
        </p>
      ) : null}

      {testNote ? (
        <p className="break-words text-xs text-[var(--color-foreground-muted)]">
          Test note ({testNote}). Button: {venmo}
          {venmoReason ? `, ${venmoReason}` : ""}
        </p>
      ) : null}
    </form>
  );
}
