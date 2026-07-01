import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Record locations"
};

type RecordLocation = {
  id: string;
  name: string;
  address: string;
  type: "" | "popup" | "crate";
  details?: string;
  mapUrl?: string;
  upcomingEvent?: {
    title: string;
    date: string;
    time?: string;
  };
};

const PLACEHOLDER_LOCATIONS: RecordLocation[] = [
  {
    id: "york-popup-6-19",
    name: "York Summer Solstice Celebration",
    address: "1928 Packard Ann Arbor, MI 48104",
    type: "popup",
    details: "Pop-up crate dig, turntable on premises to listen to your picks",
    upcomingEvent: { title: "Pop-up", date: "Friday, June 19th", time: "6:00-9:00pm" },
  },
  {
    id: "agricole-popup-7-11",
    name: "Agricole Farm Stop Pop-up",
    address: "118 N Main St, Chelsea, MI 48118",
    type: "popup",
    details: "Pop-up crate dig, turntable on premises to listen to your picks",
    upcomingEvent: { title: "Pop-up", date: "Saturday, July 11th", time: "10am-2pm" },
  },
  {
    id: "agricole-popup-7-25",
    name: "Agricole Farm Stop Pop-up",
    address: "118 N Main St, Chelsea, MI 48118",
    type: "popup",
    details: "Pop-up crate dig, turntable on premises to listen to your picks",
    upcomingEvent: { title: "Pop-up", date: "Saturday, July 25th", time: "10am-2pm" },
  },
  {
    id: "agricole-popup-8-8",
    name: "Agricole Farm Stop Pop-up",
    address: "118 N Main St, Chelsea, MI 48118",
    type: "popup",
    details: "Pop-up crate dig, turntable on premises to listen to your picks",
    upcomingEvent: { title: "Pop-up", date: "Saturday, August 8th", time: "10am-2pm" },
  },
  {
    id: "outreach-box-1",
    name: "Vinyl Outreach Crate at Withington's",
    address: "112 Main St, Chelsea, MI 48118",
    type: "crate",
    details: "Permanent rotating crate. Ask Jay what's good in the beer section.",
  },
  {
    id: "outreach-box-2",
    name: "Vinyl Outreach Crate at Chelsea Farmers Supply",
    address: "112 Jackson St, Chelsea, MI 48118",
    type: "crate",
    details: "Permanent rotating crate (currently accepting Venmo payment only). "+
    "Get some tips about growing your plants while you grow your vinyl collection.",
  }

] as const;

const CRATE_LOCATIONS = PLACEHOLDER_LOCATIONS.filter(
  (location) => location.type === "crate",
);
const POPUP_LOCATIONS = PLACEHOLDER_LOCATIONS.filter(
  (location) => location.type === "popup",
);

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

function LocationCard({ location }: { location: RecordLocation }) {
  return (
    <li className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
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

      {location.upcomingEvent ? (
        <div className="mt-4 rounded-md border border-[var(--color-border)] bg-[var(--color-surface-muted)] px-3 py-2">
          <p className="text-sm font-medium text-[var(--color-foreground)]">
            Next event: {location.upcomingEvent.title}
          </p>
          <p className="mt-0.5 text-xs text-[var(--color-foreground-muted)]">
            {location.upcomingEvent.date}
            {location.upcomingEvent.time
              ? ` · ${location.upcomingEvent.time}`
              : ""}
          </p>
        </div>
      ) : null}
    </li>
  );
}

export default function RecordLocationsPage() {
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
          {CRATE_LOCATIONS.map((location) => (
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
          {POPUP_LOCATIONS.map((location) => (
            <LocationCard key={location.id} location={location} />
          ))}
        </ul>
      </section>
      </div>
    </div>
  );
}

