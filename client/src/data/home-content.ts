import { BLOG_POSTS } from "@/lib/content";

/**
 * Home page destination, route and editorial content.
 *
 * Prices are intentionally left out: add `fromPrice` to a route only when you have a
 * real, current fare. Routes without it show a "Get best fare" call to action.
 */

export type Destination = { slug: string; name: string; country: string; image: string };
export type DestinationTab = { id: string; label: string; items: Destination[] };

export type Route = { from: string; to: string; image: string; fromPrice?: number };
export type RouteTab = { id: string; label: string; items: Route[] };

export type Story = { slug: string; title: string; excerpt: string; category: string; image: string; href: string };
export type StoryTab = { id: string; label: string; items: Story[] };

const destinationImages: Record<string, string> = {
  goa: "/goa.jpg",
  kashmir: "/kashmir.jpg",
  kerala: "/kerala.jpg",
  rajasthan: "/rajasthan.jpg",
  andaman: "/andaman.jpg",
  ladakh: "/ladakh.jpg",
  bali: "/bali.jpg",
  bangkok: "/popular-bangkok.jpg",
  singapore: "/singapore.jpg",
  "kuala-lumpur": "/popular-kuala-lumpur.jpg",
  phuket: "/popular-phuket.jpg",
  maldives: "/maldives.jpg",
  paris: "/popular-paris.jpg",
  london: "/london.jpg",
  rome: "/popular-rome.jpg",
  "swiss-alps": "/popular-swiss-alps.jpg",
  amsterdam: "/popular-amsterdam.jpg",
  santorini: "/popular-santorini.jpg",
  dubai: "/dubai.jpg",
  "abu-dhabi": "/popular-abu-dhabi.jpg",
  doha: "/popular-doha.jpg",
  muscat: "/popular-muscat.jpg",
  istanbul: "/popular-istanbul.jpg",
  petra: "/popular-petra.jpg",
};

const d = (slug: string, name: string, country: string): Destination => ({
  slug,
  name,
  country,
  image: destinationImages[slug] ?? "/holiday.jpg",
});

export const destinationTabs: DestinationTab[] = [
  {
    id: "india",
    label: "India",
    items: [
      d("goa", "Goa", "India"),
      d("kashmir", "Kashmir", "India"),
      d("kerala", "Kerala", "India"),
      d("rajasthan", "Rajasthan", "India"),
      d("andaman", "Andaman", "India"),
      d("ladakh", "Ladakh", "India"),
    ],
  },
  {
    id: "asia",
    label: "Asia",
    items: [
      d("bali", "Bali", "Indonesia"),
      d("bangkok", "Bangkok", "Thailand"),
      d("singapore", "Singapore", "Singapore"),
      d("kuala-lumpur", "Kuala Lumpur", "Malaysia"),
      d("phuket", "Phuket", "Thailand"),
      d("maldives", "Maldives", "Maldives"),
    ],
  },
  {
    id: "europe",
    label: "Europe",
    items: [
      d("paris", "Paris", "France"),
      d("london", "London", "United Kingdom"),
      d("rome", "Rome", "Italy"),
      d("swiss-alps", "Swiss Alps", "Switzerland"),
      d("amsterdam", "Amsterdam", "Netherlands"),
      d("santorini", "Santorini", "Greece"),
    ],
  },
  {
    id: "middle-east",
    label: "Middle East",
    items: [
      d("dubai", "Dubai", "UAE"),
      d("abu-dhabi", "Abu Dhabi", "UAE"),
      d("doha", "Doha", "Qatar"),
      d("muscat", "Muscat", "Oman"),
      d("istanbul", "Istanbul", "Türkiye"),
      d("petra", "Petra", "Jordan"),
    ],
  },
];

const r = (from: string, to: string, fromPrice?: number): Route => {
  const routeSlug = `${from}-${to}`.toLowerCase().replace(/\s+/g, "-");
  return {
    from,
    to,
    image: `/route-${routeSlug}.jpg`,
    ...(fromPrice ? { fromPrice } : {}),
  };
};

export const routeTabs: RouteTab[] = [
  {
    id: "domestic",
    label: "Domestic",
    items: [
      r("Delhi", "Mumbai"),
      r("Mumbai", "Goa"),
      r("Delhi", "Bengaluru"),
      r("Kolkata", "Delhi"),
      r("Chennai", "Hyderabad"),
      r("Delhi", "Srinagar"),
      r("Mumbai", "Kochi"),
      r("Ahmedabad", "Jaipur"),
    ],
  },
  {
    id: "international",
    label: "International",
    items: [
      r("Delhi", "Dubai"),
      r("Mumbai", "London"),
      r("Delhi", "Singapore"),
      r("Mumbai", "Bangkok"),
      r("Delhi", "New York"),
      r("Delhi", "Toronto"),
      r("Mumbai", "Doha"),
      r("Delhi", "Kuala Lumpur"),
    ],
  },
];

const STORY_CONTENT = [
  ["Traveling With a Pet on a Flight: A Complete Guide for a Smooth Journey", "Review airline pet policies, carrier requirements and travel documents before booking.", "Destination Guide", "traveling-with-a-pet-on-a-flight", "/blog-pet-flight.jpg"],
  ["What Items Are Not Allowed in Checked Luggage? A Complete Traveler’s Guide", "Check baggage restrictions and airline rules before packing for your trip.", "Destination Guide", "what-items-are-not-allowed-in-checked-luggage", "/blog-checked-baggage.jpg"],
  ["How to Book International Flights Online: A Complete Guide for Travelers", "Compare routes and fares, check baggage and ticket conditions, then save your booking confirmation.", "Destination Guide", "how-to-book-international-flights", "/blog-online-booking.jpg"],
  ["Book Affordable Flights from the USA to Destinations Worldwide", "Explore flight options from the USA and compare schedules and fare conditions.", "Destination Guide", "book-affordable-flights-from-usa-to-destinations-worldwide", "/blog-usa-flight-deals.jpg"],
  ["Can I Book a Flight for Someone Else?", "Learn what passenger details you need when arranging a ticket for another traveller.", "Travel Tips", "can-i-book-a-flight-for-someone-else", "/blog-booking-for-someone.jpg"],
  ["What Documents Do I Need to Book a Flight?", "Understand booking details and the documents you may need at the airport.", "Travel Tips", "what-documents-do-i-need-to-book-a-flight", "/blog-flight-documents.jpg"],
  ["Travel Smarter: 5 Tips Every Flyer Should Know", "Compare flights, check travel documents and baggage rules, arrive in good time and monitor your flight.", "Travel Tips", "travel-smarter-5-tips-every-flyer-should-know", "/blog-flight-tips-clouds.jpg"],
  ["How to Find Flights That Fit Your Budget and Schedule", "Compare dates, airports, schedules and total fares to find a flight that suits your plans.", "Travel Tips", "find-flights-that-fit-your-budget-and-schedule", "/blog-budget-flight-options.jpg"],
  ["What Documents Do I Need to Book a Flight?", "Check passenger information, identification and destination documents before travel.", "Visa Guide", "what-documents-do-i-need-to-book-a-flight", "/blog-passport-documents.jpg"],
  ["Travel Smarter: 5 Tips Every Flyer Should Know", "A practical guide to flight comparisons, baggage policies and airport preparation.", "Visa Guide", "travel-smarter-5-tips-every-flyer-should-know", "/blog-travel-tips-airport.jpg"],
  ["How to Book International Flights Online: A Complete Guide for Travelers", "Review your route, fare conditions and passenger details before you complete a booking.", "Visa Guide", "how-to-book-international-flights", "/blog-international-flight.jpg"],
  ["Can I Book a Flight for Someone Else?", "Have the traveller’s details ready and check name requirements before booking.", "Visa Guide", "can-i-book-a-flight-for-someone-else", "/blog-traveler-planning.jpg"],
];
const blogPostSlugs = new Set(BLOG_POSTS.map((post) => post.slug));

const s = (prefix: string, n: number): Story => {
  const [title, excerpt, category, articleSlug, image] =
    STORY_CONTENT[(prefix === "dg" ? 0 : prefix === "tt" ? 4 : 8) + n - 1];
  return {
    slug: `${prefix}-${n}`,
    title,
    excerpt,
    category,
    href: blogPostSlugs.has(articleSlug) ? `/blogs/${articleSlug}` : "/blogs",
    image,
  };
};

export const storyTabs: StoryTab[] = [
  {
    id: "destination-guides",
    label: "Destination Guides",
    items: [1, 2, 3, 4].map((n) => s("dg", n)),
  },
  {
    id: "travel-tips",
    label: "Travel Tips",
    items: [1, 2, 3, 4].map((n) => s("tt", n)),
  },
  {
    id: "visa-guides",
    label: "Visa Guides",
    items: [1, 2, 3, 4].map((n) => s("vg", n)),
  },
];
