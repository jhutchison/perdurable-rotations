"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { VenmoButton, type VenmoStatus } from "@/components/VenmoButton";
import { MAX_CENTS, MIN_CENTS, formatCents } from "@/lib/money";
import type { RecordEntry } from "@/lib/records";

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
  /** What the customer is buying, from step 1. Sent with every payment. */
  records: RecordEntry[];
  paypal: { clientId: string; sandbox: boolean } | null;
  /** Temporary troubleshooting text. */
  testNote: string;
};

export function PayForm({ slug, records, paypal, testNote }: Props) {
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
      setError("Enter an amount to pay");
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
        records,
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

  // The Venmo app does not always bring the buyer back by itself, and Safari
  // may reload the page, so the open order is remembered in the browser.
  const pendingKey = `venmo-order:${slug}`;
  const finishing = useRef<Promise<string> | null>(null);

  function remember(orderId: string | null) {
    try {
      if (orderId) {
        localStorage.setItem(pendingKey, JSON.stringify({ orderId, at: Date.now() }));
      } else {
        localStorage.removeItem(pendingKey);
      }
    } catch {
      // Private browsing: the PayPal button still works without this.
    }
  }

  function pendingOrder(): string | null {
    try {
      const saved = JSON.parse(localStorage.getItem(pendingKey) ?? "null");
      return saved && Date.now() - saved.at < 3 * 60 * 60 * 1000
        ? saved.orderId
        : null;
    } catch {
      return null;
    }
  }

  /** One capture request at a time, shared by the button and the check below. */
  function finishOrder(orderId: string): Promise<string> {
    finishing.current ??= post<{ receiptUrl: string }>("/api/pay/paypal/capture", {
      orderId,
    })
      .then(({ receiptUrl }) => {
        remember(null);
        return receiptUrl;
      })
      .finally(() => {
        finishing.current = null;
      });
    return finishing.current;
  }

  const checkPending = useRef(async () => {});
  useEffect(() => {
    checkPending.current = async () => {
      const orderId = pendingOrder();
      if (!orderId || document.visibilityState !== "visible") return;
      try {
        router.push(await finishOrder(orderId));
      } catch {
        // Not approved yet, or a passing error. It is checked again.
      }
    };
  });

  useEffect(() => {
    if (!paypal) return;
    let timers: ReturnType<typeof setTimeout>[] = [];
    // Approval can take a moment to register, so look a few times.
    const check = () => {
      timers.forEach(clearTimeout);
      timers = [0, 3000, 8000, 15000, 30000].map((ms) =>
        setTimeout(() => checkPending.current(), ms),
      );
    };
    check();
    document.addEventListener("visibilitychange", check);
    window.addEventListener("pageshow", check);
    return () => {
      timers.forEach(clearTimeout);
      document.removeEventListener("visibilitychange", check);
      window.removeEventListener("pageshow", check);
    };
  }, [paypal]);

  async function createVenmoOrder(): Promise<string> {
    setError(null);
    const { orderId } = await post<{ orderId: string }>("/api/pay/paypal/create", {
      slug,
      records,
      amount: amount.trim(),
    });
    remember(orderId);
    return orderId;
  }

  async function captureVenmoOrder(orderId: string) {
    setBusy("venmo");
    try {
      router.push(await finishOrder(orderId));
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
      }>("/api/pay/helcim/initialize", { slug, records, amount: amount.trim() });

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

      {paypal && venmo === "ready" ? (
        <p className="text-sm text-[var(--color-foreground-muted)]">
          After paying in Venmo, come back to this page to get your receipt.
        </p>
      ) : null}
    </form>
  );
}
