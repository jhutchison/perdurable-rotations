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
    id: "agricole-popup-9-6",
    name: "Agricole Farm Stop",
    address: "118 N Main St, Chelsea, MI 48118",
    type: "popup",
    details: "Dig through crates of records, turntable on premises to listen to your picks," +
    "or just check out something new!",
    upcomingEvent: {
      title: "Sunday Morning Record Store!",
      date: new Date(2026, 8, 6),
      time: "10am-2pm",
    },
  },

  {
    id: "agricole-popup-10-4",
    name: "Agricole Farm Stop",
    address: "118 N Main St, Chelsea, MI 48118",
    type: "popup",
    details: "Dig through crates of records, turntable on premises to listen to your picks," +
    "or just check out something new!",
    upcomingEvent: {
      title: "Sunday Morning Record Store!",
      date: new Date(2026, 9, 4),
      time: "10am-2pm",
    },
  },
  {
    id: "agricole-popup-10-11",
    name: "Agricole Farm Stop",
    address: "118 N Main St, Chelsea, MI 48118",
    type: "popup",
    details: "Dig through crates of records, turntable on premises to listen to your picks," +
    "or just check out something new!",
    upcomingEvent: {
      title: "Sunday Morning Record Store!",
      date: new Date(2026, 9, 11),
      time: "10am-2pm",
    },
  },
  {
    id: "agricole-popup-11-08",
    name: "Agricole Farm Stop",
    address: "118 N Main St, Chelsea, MI 48118",
    type: "popup",
    details: "Dig through crates of records, turntable on premises to listen to your picks," +
    "or just check out something new!",
    upcomingEvent: {
      title: "Sunday Morning Record Store!",
      date: new Date(2026, 10, 8),
      time: "10am-2pm",
    },
  },
  {
    id: "agricole-popup-12-13",
    name: "Agricole Farm Stop",
    address: "118 N Main St, Chelsea, MI 48118",
    type: "popup",
    details: "Dig through crates of records, turntable on premises to listen to your picks," +
    "or just check out something new!",
    upcomingEvent: {
      title: "Saturday Morning Record Store!",
      date: new Date(2026, 11, 13),
      time: "10am-2pm",
    },
    jpeg:"/agricole_pop_up.jpg"
  },

  {
    id: "Homes-popup-8-2",
    name: "Homes Campus",
    address: "112 Jackson Plaza, Ann Arbor, MI 48103",
    type: "popup",
    details: "Pop-up crate dig, turntable on premises to listen to your picks",
    jpeg: "/homes_pop_up.jpeg",
    upcomingEvent: {
      title: "Pop-up",
      date: new Date(2026, 7, 2),
      time: "3:00-7:00pm",
    },
  },
  {
    id: "Weber's monster record and cd show-10-18",
    name: "Webers",
    address: "3050 Jackson Rd, Ann Arbor, MI, United States, 48103",
    type: "",
    details: "Come sheck out our table at the record show!",
    upcomingEvent: {
      title: "Pop-up",
      date: new Date(2026, 11, 1),
      time: "8:00 am-4:00pm",
    },
  },
  
  {
    id: "Homes-popup-11-1",
    name: "Homes Campus",
    address: "112 Jackson Plaza, Ann Arbor, MI 48103",
    type: "popup",
    details: "Pop-up crate dig, turntable on premises to listen to your picks",
    jpeg: "/homes_pop_up.jpeg",
    upcomingEvent: {
      title: "Pop-up",
      date: new Date(2026, 10, 1),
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
    id: "42-North-Vinyl-Night-9-29",
    name: "Vinyl Night at 42 North Social House",
    address: "7954 Ann Arbor St, Dexter, MI 48103",
    type: "popup",
    details: "Come hang with us for Vinyl Night at 42 North Social House. Crates of records will be on site to browse and purchase. Food and drink specials. We'll be spinning records. Come listen to your picks on 42 North's turntable.",
    upcomingEvent: {
      title: "Vinyl Night",
      date: new Date(2026, 8, 29),
      time: "6:00-9:00pm",
    },
  },
  {
    id: "42-North-Vinyl-Night-8-25",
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
    id: "York-Wine-Tasting-9-24",
    name: "Wine Tasting at York",
    address: "1928 Packard Ann Arbor, MI 48104",
    type: "popup",
    details: "Sip some wine and listen to some records. What else do you need?",
    upcomingEvent: {
      title: "Wine Tasting",
      date: new Date(2026, 10, 19),
      time: "6:00-9:00pm",
    },
  },
  {
    id: "York-listening-room-9-10",
    name: "Curated Listening Bar at York",
    address: "1928 Packard Ann Arbor, MI 48104",
    type: "popup",
    jpeg: "/listening_room_poster.jpg",
    details: "Dedicated room for focused "+
          "intentional listening. Sessions "+
          "throughout the evening spanning "+
          "varied themes, genres and vibes."+ 
          " Live blues in the courtyard!",
    upcomingEvent: {
      title: "Listening Bar",
      date: new Date(2026, 8, 10),
      time: "5:30-9:30pm",
    },
  },
  {
    id: "York-listening-room-12-10",
    name: "Curated Listening Bar at York",
    address: "1928 Packard Ann Arbor, MI 48104",
    type: "popup",
    jpeg: "/listening_room_poster.jpg",
    details: "Dedicated room for focused "+
          "intentional listening. Sessions "+
          "throughout the evening spanning "+
          "varied themes, genres and vibes."+ 
          " Live blues in the courtyard!",
    upcomingEvent: {
      title: "Listening Bar",
      date: new Date(2026, 11, 10),
      time: "5:30-9:30pm",
    },
  },
  {
    id: "outreach-box-1",
    name: "Vinyl Outreach Crate at Withington's",
    address: "112 Main St, Chelsea, MI 48118",
    type: "crate",
    details: "Permanent rotating crate. Ask Jay what's good in the beer section.",
    jpeg: "/withington_box_v2.jpeg",
  },
  {
    id: "outreach-box-2",
    name: "Vinyl Outreach Crate at Chelsea Farmers Supply",
    address: "112 Jackson St, Chelsea, MI 48118",
    type: "crate",
    details: "Permanent rotating crate. "+
    "Get some tips about growing your plants while you grow your vinyl collection.",
  },
  {
    id: "outreach-box-3",
    name: "Vinyl Outreach Crate at RoosRoast Downtown",
    address: "117 Lberty St, Ann Arbor, MI 48104",
    type: "crate",
    details: "Permanent rotating crate. Get some vinyl with your morning caffiene fix",
    jpeg: "/roosroast_box.jpeg",
  },
  {
    id: "outreach-box-4",
    name: "Vinyl Outreach Crate at Espy Cafe",
    address: "404 Huron St, Ann Arbor, MI 48104",
    type: "crate",
    details: "Permanent rotating crate. Community vibes, coffee, and vinyl. Mmmm.....",
    jpeg: "/espy_box.jpeg",
  },
  {
    id: "outreach-box-5",
    name: "Vinyl Outreach Crate at Agricole",
    address: "118 N Main St, Chelsea, MI 48118",
    type: "crate",
    details: "Permanent rotating crate. Come check out all the cool things happening at Agricole these days.",
    jpeg: "/agricole_box.jpeg",
  },
  {
    id: "outreach-box-6",
    name: "Vinyl Outreach Crate at Mothfire Brewing Company",
    address: "713 Elssworth Rd, Ann Arbor, 48108",
    type: "crate",
    details: "Drink, flip, drink, repeat...",
    jpeg: "",
  }

];
