import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { LOCATIONS, type RecordLocation } from "@/data/record-locations";

export const metadata: Metadata = {
  title: "Record locations"
};

function formatEventDate(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(date);
}

function startOfDayMs(date: Date): number {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}

function isCurrentOrFutureEvent(date: Date | undefined, now: Date): boolean {
  if (!date) return false;
  return startOfDayMs(date) >= startOfDayMs(now);
}

function isPastEvent(date: Date | undefined, now: Date): boolean {
  if (!date) return false;
  return startOfDayMs(date) < startOfDayMs(now);
}

function getCrateLocations(): RecordLocation[] {
  return LOCATIONS.filter((location) => location.type === "crate");
}

function getPopupLocations(now: Date): RecordLocation[] {
  return LOCATIONS.filter((location) => location.type === "popup")
    .filter((location) => isCurrentOrFutureEvent(location.upcomingEvent?.date, now))
    .toSorted(
      (a, b) =>
        (a.upcomingEvent?.date.getTime() ?? 0) -
        (b.upcomingEvent?.date.getTime() ?? 0),
    );
}

function getPastPopupLocations(now: Date): RecordLocation[] {
  return LOCATIONS.filter((location) => location.type === "popup")
    .filter((location) => isPastEvent(location.upcomingEvent?.date, now))
    .toSorted(
      (a, b) =>
        (b.upcomingEvent?.date.getTime() ?? 0) -
        (a.upcomingEvent?.date.getTime() ?? 0),
    );
}

function MapLink({ mapUrl }: { mapUrl?: string }) {
  if (!mapUrl) return null;
  return (
    <a
      href={mapUrl}
      target="_blank"
      rel="noreferrer"
      className="text-sm font-medium text-[var(--color-foreground)] underline underline-offset-4 hover:opacity-80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-ring)]"
    >
      Open in Maps
    </a>
  );
}

function LocationCard({
  location,
  eventLabel = "Next event",
}: {
  location: RecordLocation;
  eventLabel?: string;
}) {
  return (
    <li className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-sm">
      {location.upcomingEvent ? (
        <div className="mb-4 rounded-md border border-[var(--color-border)] bg-[var(--color-surface-muted)] px-3 py-2">
          <p className="text-sm font-medium text-[var(--color-foreground)]">
            {formatEventDate(location.upcomingEvent.date)}
            {location.upcomingEvent.time
              ? ` · ${location.upcomingEvent.time}`
              : ""}
          </p>
          <p className="mt-0.5 text-xs text-[var(--color-foreground-muted)]">
            {eventLabel}: {location.upcomingEvent.title}
          </p>
        </div>
      ) : null}

      <div className="flex items-start justify-between gap-4">
        <div>
          {location.upcomingEvent ? (
            <p className="mb-1 text-sm font-medium text-[var(--color-foreground)]">
              {location.upcomingEvent.title}
            </p>
          ) : null}
          <p className="text-base font-semibold text-[var(--color-foreground)]">
            {location.name}
          </p>
          <p className="mt-1 text-sm text-[var(--color-foreground-muted)]">
            {location.address}
          </p>
        </div>
        <MapLink mapUrl={location.mapUrl} />
      </div>

      {location.details ? (
        <p className="mt-3 text-sm text-[var(--color-foreground)]">
          {location.details}
        </p>
      ) : null}

      {location.jpeg ? (
        <div className="relative mt-4 aspect-[4/3] w-full overflow-hidden rounded-md">
          <Image
            src={location.jpeg}
            alt=""
            fill
            sizes="(max-width: 640px) 100vw, 50vw"
            className="object-cover"
          />
        </div>
      ) : null}
    </li>
  );
}

export default async function RecordLocationsPage() {
  // Wait for the request so upcoming/past filtering uses today's date, not build time.
  await connection();
  const now = new Date();
  const crateLocations = getCrateLocations();
  const popupLocations = getPopupLocations(now);
  const pastPopupLocations = getPastPopupLocations(now);

  return (
    <div className="relative px-4 py-10 sm:px-6 sm:py-14">
      <Image
        src="/motown_label_horizontal.jpeg"
        alt=""
        fill
        priority
        sizes="100vw"
        className="-z-20 object-cover object-center"
        aria-hidden="true"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(to_bottom,rgb(247_244_239_/_0.78),rgb(247_244_239_/_0.64))] dark:bg-[linear-gradient(to_bottom,rgb(12_10_9_/_0.62),rgb(12_10_9_/_0.76))]"
      />

      <div className="mx-auto w-full max-w-5xl">
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-normal text-[var(--color-foreground)] sm:text-4xl">
        Record Browsing Locations
      </h1>

      <div className="mt-6 inline-flex flex-wrap gap-3">
        <Link
          href="/contact"
          className="inline-flex items-center justify-center rounded-lg bg-[var(--color-accent)] px-4 py-2.5 text-sm font-semibold text-[var(--color-accent-contrast)] shadow-[0_10px_25px_rgb(234_88_12_/_0.15)] hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-ring)]"
        >
          Suggest a location
        </Link>
      </div>

      <section className="mt-10" aria-labelledby="permanent-locations-heading">
        <h2
          id="permanent-locations-heading"
          className="text-xl font-semibold text-[var(--color-foreground)]"
        >
          Permanent locations
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-[var(--color-foreground-muted)]">
          Rotating crates you can browse and purchase from anytime these shops are open.
        </p>

        <ul className="mt-6 grid gap-4 sm:grid-cols-2">
          {crateLocations.map((location) => (
            <LocationCard key={location.id} location={location} />
          ))}
        </ul>
      </section>

      <section className="mt-10" aria-labelledby="locations-heading">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2
              id="locations-heading"
              className="text-xl font-semibold text-[var(--color-foreground)]"
            >
              Upcoming events
            </h2>
          </div>
        </div>

        <ul
          id="locations"
          className="mt-6 grid gap-4 sm:grid-cols-2"
        >
          {popupLocations.length > 0 ? (
            popupLocations.map((location) => (
              <LocationCard key={location.id} location={location} />
            ))
          ) : (
            <li className="text-sm text-[var(--color-foreground-muted)] sm:col-span-2">
              No upcoming events scheduled right now. Check back soon.
            </li>
          )}
        </ul>
      </section>

      {pastPopupLocations.length > 0 ? (
        <section className="mt-10" aria-labelledby="past-events-heading">
          <h2
            id="past-events-heading"
            className="text-xl font-semibold text-[var(--color-foreground)]"
          >
            Past events
          </h2>

          <ul className="mt-6 grid gap-4 sm:grid-cols-2">
            {pastPopupLocations.map((location) => (
              <LocationCard
                key={location.id}
                location={location}
                eventLabel="Past event"
              />
            ))}
          </ul>
        </section>
      ) : null}
      </div>
    </div>
  );
}

