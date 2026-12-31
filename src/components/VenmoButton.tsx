"use client";

import { useEffect, useRef, useState } from "react";

type Buttons = {
  isEligible: () => boolean;
  render: (el: HTMLElement) => Promise<void>;
  close?: () => Promise<void>;
};

declare global {
  interface Window {
    paypal?: {
      FUNDING: { VENMO: string };
      Buttons: (options: Record<string, unknown>) => Buttons;
    };
  }
}

/** Loading, a working PayPal Venmo button, or no button (use the plain link). */
export type VenmoStatus = "loading" | "ready" | "unavailable";

type Props = {
  clientId: string;
  sandbox: boolean;
  status: VenmoStatus;
  onStatus: (status: VenmoStatus, reason?: string) => void;
  /** Returns false (and shows why) when the amount is not valid. */
  validate: () => boolean;
  createOrder: () => Promise<string>;
  capture: (orderId: string) => Promise<void>;
  onFail: (message: string) => void;
};

function loadSdk(clientId: string, sandbox: boolean): Promise<void> {
  if (window.paypal) return Promise.resolve();
  const params = new URLSearchParams({
    "client-id": clientId,
    components: "buttons,funding-eligibility",
    "enable-funding": "venmo",
    currency: "USD",
    ...(sandbox ? { "buyer-country": "US" } : {}),
  });
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = `https://www.paypal.com/sdk/js?${params}`;
    script.onload = () => resolve();
    script.onerror = () => {
      script.remove();
      reject(new Error("PayPal did not load."));
    };
    document.head.appendChild(script);
  });
}

export function VenmoButton(props: Props) {
  const box = useRef<HTMLDivElement>(null);
  // The PayPal button is drawn once, so it reads the latest props from here.
  const latest = useRef(props);
  useEffect(() => {
    latest.current = props;
  });

  const [creationFailed, setCreationFailed] = useState(false);
  const { clientId, sandbox, status } = props;

  useEffect(() => {
    let cancelled = false;
    let buttons: Buttons | undefined;
    // Do not leave the buyer waiting if PayPal is slow or blocked.
    const timer = setTimeout(
      () => latest.current.onStatus("unavailable", "PayPal took over 8 seconds"),
      8000,
    );
    let createFailed = false;

    loadSdk(clientId, sandbox)
      .then(async () => {
        if (cancelled || !window.paypal || !box.current) return;
        buttons = window.paypal.Buttons({
          fundingSource: window.paypal.FUNDING.VENMO,
          style: { height: 48 },
          onClick: (_: unknown, actions: { resolve(): unknown; reject(): unknown }) =>
            latest.current.validate() ? actions.resolve() : actions.reject(),
          createOrder: () =>
            latest.current.createOrder().catch((e) => {
              createFailed = true;
              throw e;
            }),
          onApprove: (data: { orderID: string }) =>
            latest.current.capture(data.orderID),
          onError: () => {
            // No order means no money moved, so the plain link is safe.
            if (createFailed) {
              setCreationFailed(true);
              latest.current.onStatus("unavailable");
            } else {
              latest.current.onFail(
                "Something went wrong with Venmo. Check your Venmo history before paying again.",
              );
            }
          },
        });
        if (!buttons.isEligible()) throw new Error("Venmo is not eligible here.");
        await buttons.render(box.current);
        clearTimeout(timer);
        if (!cancelled) latest.current.onStatus("ready");
      })
      .catch((e) => {
        clearTimeout(timer);
        const reason = e instanceof Error ? e.message : String(e);
        if (!cancelled) latest.current.onStatus("unavailable", reason);
      });

    return () => {
      cancelled = true;
      clearTimeout(timer);
      buttons?.close?.().catch(() => {});
    };
  }, [clientId, sandbox]);

  return (
    <div
      ref={box}
      className={status === "unavailable" || creationFailed ? "hidden" : "min-h-12"}
    />
  );
}
