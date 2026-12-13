"use client";

import { useEffect, useState } from "react";

/** A ticking clock: a screenshot of the receipt can't fake it. */
export function LiveClock() {
  const [now, setNow] = useState<string | null>(null);

  useEffect(() => {
    const tick = () =>
      setNow(
        new Date().toLocaleTimeString("en-US", {
          timeZone: "America/Detroit",
          hour: "numeric",
          minute: "2-digit",
          second: "2-digit",
        }),
      );
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <span className="font-mono tabular-nums" aria-hidden="true">
      {now ?? "—"}
    </span>
  );
}
