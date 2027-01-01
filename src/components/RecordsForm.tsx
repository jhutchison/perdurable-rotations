"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  MAX_ARTIST,
  MAX_RECORDS,
  MAX_TITLE,
  cleanRecords,
  recordsToQuery,
  type RecordEntry,
} from "@/lib/records";

const field =
  "w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-3 text-base text-[var(--color-foreground)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-ring)]";

const secondaryButton =
  "inline-flex min-h-11 items-center justify-center rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2 text-sm font-semibold text-[var(--color-foreground)] hover:bg-[var(--color-surface-muted)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-ring)]";

type Row = { title: string; artist: string };

export function RecordsForm({
  slug,
  initial,
}: {
  slug: string;
  initial: RecordEntry[] | null;
}) {
  const router = useRouter();
  const base = useId();
  const errorId = useId();
  const [rows, setRows] = useState<Row[]>(
    initial && initial.length > 0 ? initial : [{ title: "", artist: "" }],
  );
  const [error, setError] = useState<string | null>(null);
  const focusRow = useRef<number | null>(null);

  // After adding a row, move the cursor to it.
  useEffect(() => {
    if (focusRow.current !== null) {
      document.getElementById(`${base}-title-${focusRow.current}`)?.focus();
      focusRow.current = null;
    }
  });

  function update(i: number, key: keyof Row, value: string) {
    setError(null);
    setRows((current) =>
      current.map((row, n) => (n === i ? { ...row, [key]: value } : row)),
    );
  }

  function addRow() {
    focusRow.current = rows.length;
    setRows((current) => [...current, { title: "", artist: "" }]);
  }

  function removeRow(i: number) {
    setRows((current) => current.filter((_, n) => n !== i));
    focusRow.current = Math.max(0, i - 1);
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const missing = rows.findIndex((r) => !r.title.trim() || !r.artist.trim());
    if (missing !== -1) {
      setError(
        `Record ${missing + 1} needs both a title and an artist. Remove it if you don't need it.`,
      );
      document
        .getElementById(
          `${base}-${rows[missing].title.trim() ? "artist" : "title"}-${missing}`,
        )
        ?.focus();
      return;
    }
    const records = cleanRecords(rows);
    if (!records) {
      setError("Enter at least one record.");
      return;
    }
    setError(null);
    router.push(
      `/pay/${encodeURIComponent(slug)}/checkout?${recordsToQuery(records)}`,
    );
  }

  return (
    <form onSubmit={submit} className="grid gap-6" noValidate>
      {rows.map((row, i) => (
        <fieldset
          key={i}
          className="grid gap-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-4"
        >
          <legend className="px-1 text-sm font-semibold text-[var(--color-foreground)]">
            Record {i + 1}
          </legend>
          <div className="grid gap-1">
            <label
              htmlFor={`${base}-title-${i}`}
              className="text-sm font-medium text-[var(--color-foreground)]"
            >
              Title
            </label>
            <input
              id={`${base}-title-${i}`}
              type="text"
              autoComplete="off"
              maxLength={MAX_TITLE}
              value={row.title}
              onChange={(e) => update(i, "title", e.target.value)}
              aria-describedby={error ? errorId : undefined}
              className={field}
            />
          </div>
          <div className="grid gap-1">
            <label
              htmlFor={`${base}-artist-${i}`}
              className="text-sm font-medium text-[var(--color-foreground)]"
            >
              Artist
            </label>
            <input
              id={`${base}-artist-${i}`}
              type="text"
              autoComplete="off"
              maxLength={MAX_ARTIST}
              value={row.artist}
              onChange={(e) => update(i, "artist", e.target.value)}
              aria-describedby={error ? errorId : undefined}
              className={field}
            />
          </div>
          {rows.length > 1 ? (
            <div>
              <button
                type="button"
                onClick={() => removeRow(i)}
                className="text-sm font-medium text-[var(--color-accent)] underline-offset-2 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-ring)]"
              >
                Remove record {i + 1}
              </button>
            </div>
          ) : null}
        </fieldset>
      ))}

      {rows.length < MAX_RECORDS ? (
        <div>
          <button type="button" onClick={addRow} className={secondaryButton}>
            + Add another record
          </button>
        </div>
      ) : (
        <p className="text-sm text-[var(--color-foreground-muted)]">
          That&apos;s the most we can list at once ({MAX_RECORDS}).
        </p>
      )}

      {error ? (
        <div
          id={errorId}
          role="alert"
          className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-muted)] px-4 py-3 text-sm text-[var(--color-foreground)]"
        >
          {error}
        </div>
      ) : null}

      <button
        type="submit"
        className="inline-flex min-h-12 w-full items-center justify-center rounded-lg bg-[var(--color-accent)] px-4 py-3 text-base font-semibold text-[var(--color-accent-contrast)] hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-ring)]"
      >
        Continue to payment
      </button>
    </form>
  );
}
