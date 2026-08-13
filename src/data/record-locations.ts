export type RecordLocation = {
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

export const LOCATIONS: RecordLocation[] = [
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
    name: "Agricole Farm Stop",
    address: "118 N Main St, Chelsea, MI 48118",
    type: "popup",
    details: "Pop-up crate dig, turntable on premises to listen to your picks",
    upcomingEvent: {
      title: "Saturday Morning Record Store!",
      date: new Date(2026, 6, 11),
      time: "10am-2pm",
    },
  },
  {
    id: "agricole-popup-7-218",
    name: "Agricole Farm Stop",
    address: "118 N Main St, Chelsea, MI 48118",
    type: "popup",
    details: "Pop-up crate dig, turntable on premises to listen to your picks",
    upcomingEvent: {
      title: "Saturday Morning Record Store!",
      date: new Date(2026, 6, 18),
      time: "12pm-4pm",
    },
  },
  {
    id: "agricole-popup-8-8",
    name: "Agricole Farm Stop",
    address: "118 N Main St, Chelsea, MI 48118",
    type: "popup",
    details: "Dig through crates of records, turntable on premises to listen to your picks",
    upcomingEvent: {
      title: "Saturday Morning Record Store!",
      date: new Date(2026, 7, 8),
      time: "10am-2pm",
    },
  },
  {
    id: "agricole-popup-8-15",
    name: "Agricole Farm Stop",
    address: "118 N Main St, Chelsea, MI 48118",
    type: "popup",
    details: "Dig through crates of records, turntable on premises to listen to your picks",
    upcomingEvent: {
      title: "Saturday Morning Record Store!",
      date: new Date(2026, 7, 15),
      time: "10am-2pm",
    },
  },
  {
    id: "agricole-popup-8-22",
    name: "Agricole Farm Stop",
    address: "118 N Main St, Chelsea, MI 48118",
    type: "popup",
    details: "Dig through crates of records, turntable on premises to listen to your picks",
    upcomingEvent: {
      title: "Saturday Morning Record Store!",
      date: new Date(2026, 7, 22),
      time: "10am-2pm",
    },
  },
  {
    id: "agricole-popup-8-29",
    name: "Agricole Farm Stop",
    address: "118 N Main St, Chelsea, MI 48118",
    type: "popup",
    details: "Dig through crates of records, turntable on premises to listen to your picks",
    upcomingEvent: {
      title: "Saturday Morning Record Store!",
      date: new Date(2026, 7, 29),
      time: "10am-2pm",
    },
  },
  {
    id: "Homes-popup-8-2",
    name: "Homes Campus",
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
    id: "Homes-popup-8-2",
    name: "Homes Campus",
    address: "112 Jackson Plaza, Ann Arbor, MI 48103",
    type: "popup",
    details: "Pop-up crate dig, turntable on premises to listen to your picks",
    upcomingEvent: {
      title: "Pop-up",
      date: new Date(2026, 9, 18),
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
    id: "42-North-Vinyl-Night-7-21",
    name: "42 North Social House",
    address: "7954 Ann Arbor St, Dexter, MI 48103",
    type: "popup",
    details: "Come hang with us for Vinyl Night at 42 North Social House. Crates of records will be on site to browse and purchase. Food and drink specials. We'll be spinning records. Come listen to your picks on 42 North's turntable.",
    upcomingEvent: {
      title: "Last Tuesday of the Month Vinyl Night",
      date: new Date(2026, 7, 25),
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
      title: "Listening Bar",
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
  },
  {
    id: "outreach-box-3",
    name: "Vinyl Outreach Crate at RoosRoast Downtown",
    address: "117 Lberty St, Ann Arbor, MI 48104",
    type: "crate",
    details: "Permanent rotating crate (currently accepting Venmo payment only). Get some vinyl with your morning caffiene fix"+
    "",
  }

];
