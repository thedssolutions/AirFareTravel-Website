/**
 * Fixed list of managed pages. `key` is stable and used in URLs (/pages/<key>).
 * `slug` is editable by the admin, and `publicPath` is the default customer URL.
 */
export interface ManagedPageDefinition {
  key: string;
  title: string;
  group: "Travel" | "Company" | "Help center";
  kind: "TRAVEL" | "HELP";
  defaultSlug: string;
  publicPath: string;
  extras: "FLIGHT" | "BUS" | null;
  slugEditable?: boolean;
}

export const MANAGED_PAGE_DEFINITIONS: ManagedPageDefinition[] = [
  { key: "flight-tickets-booking", title: "Flight tickets booking", group: "Travel", kind: "TRAVEL", defaultSlug: "flight-tickets-booking", publicPath: "/flight-tickets-booking", extras: null, slugEditable: false },
  { key: "cheap-hotel-deals", title: "Cheap hotel deals", group: "Travel", kind: "TRAVEL", defaultSlug: "cheap-hotel-deals", publicPath: "/cheap-hotel-deals", extras: null, slugEditable: false },
  { key: "online-bus-ticket-booking", title: "Online bus ticket booking", group: "Travel", kind: "TRAVEL", defaultSlug: "online-bus-ticket-booking", publicPath: "/online-bus-ticket-booking", extras: null, slugEditable: false },
  { key: "flights", title: "Flights", group: "Travel", kind: "TRAVEL", defaultSlug: "flights", publicPath: "/flights", extras: "FLIGHT" },
  { key: "buses", title: "Buses", group: "Travel", kind: "TRAVEL", defaultSlug: "bus", publicPath: "/bus", extras: "BUS" },
  { key: "holidays", title: "Holidays", group: "Travel", kind: "TRAVEL", defaultSlug: "holidays", publicPath: "/holidays/", extras: null },
  { key: "city-breaks", title: "City breaks", group: "Travel", kind: "TRAVEL", defaultSlug: "city-breaks", publicPath: "/city-breaks", extras: null },
  { key: "cruises", title: "Cruises", group: "Travel", kind: "TRAVEL", defaultSlug: "cruise", publicPath: "/cruise/", extras: null },
  { key: "destinations", title: "Destinations", group: "Travel", kind: "TRAVEL", defaultSlug: "destinations", publicPath: "/", extras: null },
  { key: "visa", title: "Visa and travelling", group: "Travel", kind: "TRAVEL", defaultSlug: "visa", publicPath: "/visa/", extras: null },
  { key: "about-us", title: "About us", group: "Company", kind: "TRAVEL", defaultSlug: "about-us", publicPath: "/about-us/", extras: null },
  { key: "success-stories", title: "Success stories", group: "Company", kind: "TRAVEL", defaultSlug: "success-stories", publicPath: "/success-stories", extras: null },
  { key: "information", title: "Information", group: "Company", kind: "TRAVEL", defaultSlug: "information", publicPath: "/about-us/", extras: null },
  { key: "blogs", title: "Blogs", group: "Company", kind: "TRAVEL", defaultSlug: "blogs", publicPath: "/blogs", extras: null },
  { key: "contact-us", title: "Contact us", group: "Help center", kind: "HELP", defaultSlug: "contactus", publicPath: "/contactus", extras: null },
  { key: "terms", title: "Terms and conditions", group: "Help center", kind: "HELP", defaultSlug: "term-condition", publicPath: "/term-condition", extras: null },
  { key: "privacy", title: "Privacy policy", group: "Help center", kind: "HELP", defaultSlug: "privacy-policy", publicPath: "/privacy-policy/", extras: null },
  { key: "refund", title: "Refund and cancellation", group: "Help center", kind: "HELP", defaultSlug: "cancellation-and-refunds", publicPath: "/cancellation-and-refunds", extras: null },
];

export function findPageDefinition(key: string): ManagedPageDefinition | undefined {
  return MANAGED_PAGE_DEFINITIONS.find((definition) => definition.key === key);
}
