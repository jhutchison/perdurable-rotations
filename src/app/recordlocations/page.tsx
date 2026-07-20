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
  jpeg?: string;
  upcomingEvent?: {
    title: string;
    date: Date;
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
    upcomingEvent: {
      title: "Pop-up",
      date: new Date(2026, 5, 19),
      time: "6:00-9:00pm",
    },
  },
  {
    id: "agricole-popup-7-11",
    name: "Agricole Farm Stop Pop-up",
    address: "118 N Main St, Chelsea, MI 48118",
    type: "popup",
    details: "Pop-up crate dig, turntable on premises to listen to your picks",
    upcomingEvent: {
      title: "Pop-up",
      date: new Date(2026, 6, 11),
      time: "10am-2pm",
    },
  },
  {
    id: "agricole-popup-7-218",
    name: "Agricole Farm Stop Pop-up",
    address: "118 N Main St, Chelsea, MI 48118",
    type: "popup",
    details: "Pop-up crate dig, turntable on premises to listen to your picks",
    upcomingEvent: {
      title: "Pop-up",
      date: new Date(2026, 6, 18),
      time: "12pm-4pm",
    },
  },
  {
    id: "agricole-popup-8-8",
    name: "Agricole Farm Stop Pop-up",
    address: "118 N Main St, Chelsea, MI 48118",
    type: "popup",
    details: "Dig through crates of records,turntable on premises to listen to your picks",
    upcomingEvent: {
      title: "Saturday Morning Record Store!",
      date: new Date(2026, 7, 8),
      time: "10am-2pm",
    },
  },
  {
    id: "agricole-popup-8-15",
    name: "Agricole Farm Stop Pop-up",
    address: "118 N Main St, Chelsea, MI 48118",
    type: "popup",
    details: "Dig through crates of records,turntable on premises to listen to your picks",
    upcomingEvent: {
      title: "Saturday Morning Record Store!",
      date: new Date(2026, 7, 15),
      time: "10am-2pm",
    },
  },
  {
    id: "agricole-popup-8-22",
    name: "Agricole Farm Stop Pop-up",
    address: "118 N Main St, Chelsea, MI 48118",
    type: "popup",
    details: "Dig through crates of records,turntable on premises to listen to your picks",
    upcomingEvent: {
      title: "Saturday Morning Record Store!",
      date: new Date(2026, 7, 22),
      time: "10am-2pm",
    },
  },
  {
    id: "agricole-popup-8-29",
    name: "Agricole Farm Stop Pop-up",
    address: "118 N Main St, Chelsea, MI 48118",
    type: "popup",
    details: "Dig through crates of records,turntable on premises to listen to your picks",
    upcomingEvent: {
      title: "Saturday Morning Record Store!",
      date: new Date(2026, 7, 29),
      time: "10am-2pm",
    },
  },
  {
    id: "Homes-popup-8-2",
    name: "Homes Campus Pop-up",
    address: "112 Jackson Plaza, Ann Arbor, MI 48103",
    type: "popup",
    details: "Pop-up crate dig, turntable on premises to listen to your picks",
    upcomingEvent: {
      title: "Pop-up",
      date: new Date(2026, 7, 2),
      time: "3:00-7:00pm",
    },
  },
  {
    id: "42-North-Vinyl-Night-7-21",
    name: "Vinyl Night at 42 North Social House",
    address: "7954 Ann Arbor St, Dexter, MI 48103",
    type: "popup",
    details: "Come hang with us for Vinyl Night at 42 North Social House. Crates of records will be on site to browse and purchase. Food and drink specials. We'll be spinning records. Come listen to your picks on 42 North's turntable.",
    upcomingEvent: {
      title: "Vinyl Night",
      date: new Date(2026, 6, 21),
      time: "6:00-9:00pm",
    },
  },
  {
    id: "York-Wine-Tasting-9-24",
    name: "Wine Tasting at York",
    address: "1928 Packard Ann Arbor, MI 48104",
    type: "popup",
    details: "Sip some wine and listen to some records. What else do you need?",
    upcomingEvent: {
      title: "Wine Tasting",
      date: new Date(2026, 8, 24),
      time: "6:00-9:00pm",
    },
  },
  {
    id: "York-listening-room-9-10",
    name: "Curated Listening Bar at York",
    address: "1928 Packard Ann Arbor, MI 48104",
    type: "popup",
    details: "Details Coming...",
    upcomingEvent: {
      title: "Wine Tasting",
      date: new Date(2026, 8, 10),
      time: "TBD",
    },
  },
  {
    id: "outreach-box-1",
    name: "Vinyl Outreach Crate at Withington's",
    address: "112 Main St, Chelsea, MI 48118",
    type: "crate",
    details: "Permanent rotating crate. Ask Jay what's good in the beer section.",
    jpeg: "/withington_box.jpeg",
  },
  {
    id: "outreach-box-2",
    name: "Vinyl Outreach Crate at Chelsea Farmers Supply",
    address: "112 Jackson St, Chelsea, MI 48118",
    type: "crate",
    details: "Permanent rotating crate (currently accepting Venmo payment only). "+
    "Get some tips about growing your plants while you grow your vinyl collection.",
  }

];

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

function isCurrentOrFutureEvent(date: Date | undefined): boolean {
  if (!date) return false;
  return startOfDayMs(date) >= startOfDayMs(new Date());
}

function isPastEvent(date: Date | undefined): boolean {
  if (!date) return false;
  return startOfDayMs(date) < startOfDayMs(new Date());
}

const CRATE_LOCATIONS = PLACEHOLDER_LOCATIONS.filter(
  (location) => location.type === "crate",
);
const POPUP_LOCATIONS = PLACEHOLDER_LOCATIONS.filter(
  (location) => location.type === "popup",
)
  .filter((location) => isCurrentOrFutureEvent(location.upcomingEvent?.date))
  .toSorted(
    (a, b) =>
      (a.upcomingEvent?.date.getTime() ?? 0) -
      (b.upcomingEvent?.date.getTime() ?? 0),
  );
const PAST_POPUP_LOCATIONS = PLACEHOLDER_LOCATIONS.filter(
  (location) => location.type === "popup",
)
  .filter((location) => isPastEvent(location.upcomingEvent?.date))
  .toSorted(
    (a, b) =>
      (b.upcomingEvent?.date.getTime() ?? 0) -
      (a.upcomingEvent?.date.getTime() ?? 0),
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
          {POPUP_LOCATIONS.length > 0 ? (
            POPUP_LOCATIONS.map((location) => (
              <LocationCard key={location.id} location={location} />
            ))
          ) : (
            <li className="text-sm text-[var(--color-foreground-muted)] sm:col-span-2">
              No upcoming events scheduled right now. Check back soon.
            </li>
          )}
        </ul>
      </section>

      {PAST_POPUP_LOCATIONS.length > 0 ? (
        <section className="mt-10" aria-labelledby="past-events-heading">
          <h2
            id="past-events-heading"
            className="text-xl font-semibold text-[var(--color-foreground)]"
          >
            Past events
          </h2>

          <ul className="mt-6 grid gap-4 sm:grid-cols-2">
            {PAST_POPUP_LOCATIONS.map((location) => (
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

