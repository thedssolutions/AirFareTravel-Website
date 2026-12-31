/**
 * DEMO DATA ONLY. Sample records so every admin screen can be reviewed.
 * Nothing here is real business information: names, prices, phone numbers and
 * URLs are placeholders. Remove this folder when the real API is connected.
 */
import type {
  ContentRevision,
  ContentSection,
  FooterSettings,
  HeaderSettings,
  HomepageSection,
  ManagedPage,
  MediaAsset,
  Product,
  ProductCategory,
  SeoGlobalSettings,
} from "@/lib/domain/types";
import type { PricingSettings } from "@/lib/domain/types";

const NOW = "2026-11-30T09:00:00.000Z";

function queryUrlValue(value: string): string {
  return encodeURIComponent(value.trim()
    .replace(/\s*→\s*/g, "-arrow-")
    .replace(/\s*–\s*/g, "-ndash-")
    .replace(/\s*—\s*/g, "-mdash-")
    .replace(/\s+/g, "_"));
}

export const demoCategories: ProductCategory[] = [
  { id: "cat-holidays", name: "Holiday Packages", slug: "holidays", markup: null },
  { id: "cat-flights", name: "Flights", slug: "flights", markup: null },
  { id: "cat-buses", name: "Bus Tickets", slug: "buses", markup: null },
  { id: "cat-city-breaks", name: "City Breaks", slug: "city-breaks", markup: null },
  { id: "cat-cruises", name: "Cruises", slug: "cruises", markup: { enabled: true, percent: 8, fixedAmount: 0 } },
  { id: "cat-visa", name: "Visa Services", slug: "visa", markup: null },
  { id: "cat-hotels", name: "Hotels", slug: "hotels", markup: { enabled: false, percent: 0, fixedAmount: 0 } },
];

export const demoProducts: Product[] = [
  product("p-1", "HOL-GOA-001", "Sample Goa 4N/5D beach holiday", "cat-holidays", 18500, { availability: "IN_STOCK", status: "ACTIVE", isFeatured: true }),
  product("p-2", "HOL-KER-002", "Sample Kerala backwaters 5N/6D", "cat-holidays", 24999, { availability: "LIMITED", status: "ACTIVE", isFeatured: true }),
  product("p-3", "HOL-DUB-003", "Sample Dubai city and desert 4N/5D", "cat-holidays", 42000, { availability: "IN_STOCK", status: "ACTIVE", markup: { enabled: true, percent: 10, fixedAmount: 500 } }),
  product("p-4", "HOL-BAL-004", "Sample Bali escape 5N/6D", "cat-holidays", 56000, { availability: "ON_REQUEST", status: "DRAFT" }),
  product("p-5", "FLT-DEL-BOM-101", "Sample Delhi to Mumbai fare", "cat-flights", 6200, { availability: "IN_STOCK", status: "ACTIVE", isFeatured: true }),
  product("p-6", "FLT-BLR-DXB-102", "Sample Bengaluru to Dubai economy", "cat-flights", 21500, { availability: "LIMITED", status: "ACTIVE", markup: { enabled: false, percent: 0, fixedAmount: 0 } }),
  product("p-7", "FLT-CCU-SIN-103", "Sample Kolkata to Singapore fare", "cat-flights", 18900, { availability: "OUT_OF_STOCK", status: "INACTIVE" }),
  product("p-8", "BUS-BLR-MYS-201", "Sample Bengaluru to Mysuru sleeper", "cat-buses", 650, { availability: "IN_STOCK", status: "ACTIVE" }),
  product("p-9", "BUS-HYD-VJA-202", "Sample Hyderabad to Vijayawada AC seater", "cat-buses", 480, { availability: "IN_STOCK", status: "ACTIVE" }),
  product("p-10", "CB-JAI-301", "Sample Jaipur city break 3N", "cat-city-breaks", 12500, { availability: "IN_STOCK", status: "ACTIVE" }),
  product("p-11", "CB-PAR-302", "Sample Paris city break 4N", "cat-city-breaks", 98000, { availability: "ON_REQUEST", status: "DRAFT" }),
  product("p-12", "CRU-MSC-401", "Sample Mediterranean 7N cruise", "cat-cruises", 115000, { availability: "IN_STOCK", status: "ACTIVE", isFeatured: true }),
  product("p-13", "VISA-SGP-501", "Sample Singapore visa assistance", "cat-visa", 3500, { availability: "IN_STOCK", status: "ACTIVE" }),
  product("p-14", "HTL-GOA-601", "Sample Goa beach resort 2N", "cat-hotels", 9800, { availability: "IN_STOCK", status: "ACTIVE" }),
];

function product(
  id: string,
  sku: string,
  name: string,
  categoryId: string,
  basePrice: number,
  overrides: Partial<Pick<Product, "availability" | "status" | "isFeatured" | "markup">>,
): Product {
  return {
    id,
    sku,
    name,
    description: "Sample description. Replace with the real product copy.",
    categoryId,
    basePrice,
    markup: overrides.markup ?? null,
    availability: overrides.availability ?? "IN_STOCK",
    status: overrides.status ?? "DRAFT",
    isFeatured: overrides.isFeatured ?? false,
    imageUrls: [],
    updatedAt: NOW,
  };
}

export const demoPricing: PricingSettings = {
  globalMarkup: { enabled: true, percent: 5, fixedAmount: 0 },
};

function section(type: HomepageSection["type"], title: string, order: number, extra: Partial<HomepageSection> = {}): HomepageSection {
  return {
    id: `hs-${order}`,
    type,
    order,
    title,
    subtitle: "Sample subtitle",
    description: "Sample description text for this section. Replace with real copy.",
    imageUrl: "",
    backgroundImageUrl: "",
    buttons: [{ label: "Sample button", url: "/" }],
    cards: [],
    enabled: true,
    ...extra,
  };
}

const sampleCards = (count: number, prefix: string) =>
  Array.from({ length: count }, (_, index) => ({
    id: `${prefix}-${index + 1}`,
    title: `Sample ${prefix} ${index + 1}`,
    description: "Sample card text",
    imageUrl: "",
    linkUrl: "/",
  }));

export const demoHomepageSections: HomepageSection[] = [
  section("HERO_BANNER", "Sample hero heading", 1, { backgroundImageUrl: "" }),
  section("FLIGHT_SEARCH", "Sample flight search", 2, { buttons: [] }),
  section("TRAVEL_SERVICES", "Sample travel services", 3, { cards: sampleCards(4, "Service") }),
  section("POPULAR_DESTINATIONS", "Sample popular destinations", 4, { cards: sampleCards(3, "Destination") }),
  section("HOLIDAY_PACKAGES", "Sample holiday packages", 5),
  section("FEATURED_FLIGHTS", "Sample featured flights", 6, { enabled: false }),
  section("HOTEL_PROMOTIONS", "Sample hotel promotions", 7),
  section("WHY_CHOOSE_US", "Sample why choose us", 8, { cards: sampleCards(3, "Reason") }),
  section("TESTIMONIALS", "Sample testimonials", 9, { cards: sampleCards(2, "Quote") }),
  section("PROMOTIONAL_BANNERS", "Sample promotional banner", 10),
  section("BLOGS", "Sample blog highlights", 11),
  section("NEWSLETTER", "Sample newsletter sign-up", 12, { buttons: [] }),
  section("CUSTOM", "Sample custom section", 13),
];

export const demoHeader: HeaderSettings = {
  logoUrl: "",
  logoAlt: "Sample logo",
  navItems: [
    { id: "n1", label: "Holidays", url: "/holidays", enabled: true, children: [{ id: "n1a", label: "Sample domestic", url: "/holidays", enabled: true }, { id: "n1b", label: "Sample international", url: "/holidays", enabled: true }] },
    { id: "n2", label: "Flights", url: "/flights", enabled: true, children: [] },
    { id: "n3", label: "Buses", url: "/bus", enabled: true, children: [] },
    { id: "n4", label: "Cruises", url: "/cruise", enabled: true, children: [] },
    { id: "n5", label: "Visa", url: "/visa", enabled: true, children: [] },
    { id: "n6", label: "Blogs", url: "/blogs", enabled: false, children: [] },
  ],
  ctaButton: { id: "cta", label: "Sample enquiry", url: "/contactus", enabled: true },
  paymentButton: { id: "pay", label: "Sample pay now", url: "/payment", enabled: true },
  announcementBar: { enabled: true, text: "Sample announcement text", linkLabel: "Learn more", linkUrl: "/" },
  iataBar: { enabled: true, text: "Sample certification bar. Replace with your accreditation details." },
  phone: "+91 00000 00000",
  email: "info@example.com",
  socialLinks: [
    { id: "s1", label: "Facebook", url: "https://example.com/facebook", enabled: true },
    { id: "s2", label: "Instagram", url: "https://example.com/instagram", enabled: true },
  ],
  stickyHeader: true,
  visible: true,
  status: "PUBLISHED",
};

export const demoFooter: FooterSettings = {
  logoUrl: "",
  description: "Sample footer company description.",
  address: "Sample address line, city, country",
  phone: "+91 00000 00000",
  email: "info@example.com",
  copyrightText: "© 2026 Sample Company. All rights reserved.",
  paymentIconUrls: [],
  newsletter: { enabled: true, title: "Sample newsletter", description: "Sample newsletter description" },
  socialLinks: [{ id: "fs1", label: "Facebook", url: "https://example.com/facebook", enabled: true }],
  columns: [
    {
      id: "col-travel",
      title: "Travel",
      enabled: true,
      links: [
        { id: "l1", label: "Vacations", url: "/holidays", enabled: true },
        { id: "l2", label: "City Breaks", url: "/bus", enabled: true },
        { id: "l3", label: "Cruises", url: "/cruise/", enabled: true },
        { id: "l4", label: "Destinations", url: "/", enabled: true },
      ],
    },
    {
      id: "col-company",
      title: "Company",
      enabled: true,
      links: [
        { id: "l5", label: "Traveling", url: "/", enabled: true },
        { id: "l6", label: "About Us", url: "/about-us/", enabled: true },
        { id: "l7", label: "Success Stories", url: "/success-stories", enabled: true },
        { id: "l8", label: "Information", url: "/about-us/", enabled: true },
        { id: "l9", label: "Blogs", url: "/blogs", enabled: true },
      ],
    },
    {
      id: "col-help",
      title: "Help Center",
      enabled: true,
      links: [
        { id: "l10", label: "Contact Us", url: "/contactus", enabled: true },
        { id: "l11", label: "Terms & Conditions", url: "/term-condition", enabled: true },
        { id: "l12", label: "Privacy Policy", url: "/privacy-policy/", enabled: true },
        { id: "l13", label: "Refund & Cancellation", url: "/cancellation-and-refunds", enabled: true },
      ],
    },
  ],
  status: "PUBLISHED",
};

function pageSection(id: string, type: string, title: string): ContentSection {
  return {
    id,
    type,
    title,
    subtitle: "",
    description: "Sample section content. Replace with the real copy.",
    imageUrl: "",
    backgroundImageUrl: "",
    buttons: [{ label: "Sample button", url: "/" }],
    cards: type === "CARDS" ? sampleCards(3, "Card") : [],
    enabled: true,
  };
}

function page(
  key: string,
  slug: string,
  title: string,
  kind: "TRAVEL" | "HELP",
  extras: ManagedPage["extras"] = null,
): ManagedPage {
  return {
    id: `page-${key}`,
    key,
    slug,
    title,
    description: `Sample ${title.toLowerCase()} description.`,
    bannerImageUrl: "",
    bannerTitle: `Sample ${title} banner`,
    bannerSubtitle: "Sample banner subtitle",
    seoTitle: `Sample ${title}`,
    seoDescription: "Sample meta description for search engines.",
    ogImageUrl: "",
    status: "PUBLISHED",
    sections: [pageSection(`${key}-s1`, "TEXT", "Sample text section"), pageSection(`${key}-s2`, "CARDS", "Sample cards")],
    bodyHtml: kind === "HELP" ? "<p>Sample policy text. Replace with the real content.</p>" : "",
    extras,
    updatedAt: NOW,
  };
}

const sampleExtras = (featured: string[]) => ({
  searchFormVisible: true,
  promotionalOffers: [{ id: "o1", title: "Sample offer", description: "Sample offer text", imageUrl: "", linkUrl: "/", enabled: true }],
  featuredItems: featured,
  providers: [{ id: "pv1", name: "Sample provider", logoUrl: "", description: "Sample provider description" }],
});

export const demoPages: ManagedPage[] = [
  {
    ...page("flight-tickets-booking", "flight-tickets-booking", "Flight Tickets Booking", "TRAVEL"),
    description: "Tell us where and when you want to fly and our experts will get back to you with options.",
    bannerTitle: "Flight Tickets Booking",
    bannerSubtitle: "Tell us where and when you want to fly and our experts will get back to you with options.",
    bannerImageUrl: "/global-travel-adventure-collage.png",
    seoTitle: "flight tickets booking",
    seoDescription: "Search domestic and international flights and get personalised booking assistance from Airfare Travel's travel experts.",
    sections: [
      {
        ...pageSection("flight-tickets-booking-routes", "ROUTES", "Routes travellers ask us about"),
        description: "",
        subtitle: "Select a route to send an enquiry. Fares are provided on request.",
        buttons: [],
        cards: [
          "Delhi → Dubai", "Mumbai → London", "Delhi → New York", "Amritsar → Toronto", "Delhi → Singapore",
          "Mumbai → Bangkok", "Chandigarh → Delhi", "Delhi → Goa", "Bengaluru → Mumbai", "Delhi → Tokyo",
        ].map((route, index) => ({
          id: `flight-route-${index + 1}`,
          title: route,
          description: "",
          imageUrl: "",
          linkUrl: `/form-page#service=Flights&destination=${queryUrlValue(route)}`,
        })),
      },
      {
        ...pageSection("flight-tickets-booking-faq", "FAQ", "Frequently Asked Questions"),
        description: "",
        buttons: [],
        cards: [
          { title: "Are fares shown on this website?", description: "This site does not display live fares. Send a search request and our team will come back with options and prices." },
          { title: "How early should I book international flights?", description: "Booking several weeks ahead usually gives more choice. Contact us as soon as your dates are fixed." },
          { title: "Can I book for children and infants?", description: "Yes. Add children and infants in the passenger selector. Airline age rules apply, so we confirm these when we respond." },
          { title: "What documents do I need?", description: "A valid passport for international travel, and a visa where the destination requires one. See our Visa page for help." },
          { title: "How do I change or cancel a booking?", description: "Contact our support team with your booking details. Airline conditions and fees apply." },
        ].map((faq, index) => ({
          id: `flight-faq-${index + 1}`,
          title: faq.title,
          description: faq.description,
          imageUrl: "",
          linkUrl: "",
        })),
      },
    ],
  },
  {
    ...page("cheap-hotel-deals", "cheap-hotel-deals", "Cheap hotel deals", "TRAVEL"),
    description: "Find hotels in popular domestic and international destinations. Send your stay details and Airfare Travel will share options.",
    bannerTitle: "Find the right stay",
    bannerSubtitle: "Share your destination and dates. We reply with hotel options and prices.",
    bannerImageUrl: "/Hotel.png",
    seoTitle: "cheap hotel deals",
    seoDescription: "Find hotels in popular domestic and international destinations. Send your stay details and Airfare Travel will share options.",
    sections: [
      {
        ...pageSection("cheap-hotel-deals-destinations", "DESTINATIONS", "Popular hotel destinations"),
        description: "",
        subtitle: "Filter by domestic or international and enquire for the destination you like.",
        buttons: [],
        cards: [
          ["Dubai", "UAE", "Beach resorts, city-centre towers and family hotels."],
          ["Singapore", "Singapore", "Central city stays near Marina Bay and Orchard Road."],
          ["Bangkok", "Thailand", "Riverside and city hotels across every budget."],
          ["Bali", "Indonesia", "Villas and resorts in Ubud, Seminyak and Uluwatu."],
          ["Tokyo", "Japan", "Business hotels, ryokan-style stays and city-centre options."],
          ["London", "UK", "Central hotels close to major attractions and transport."],
          ["New York", "USA", "Manhattan and borough hotels for leisure and business."],
          ["Maldives", "Maldives", "Resort islands and water villas."],
          ["Goa", "India", "Beachfront resorts and boutique stays."],
          ["Jaipur", "India", "Heritage havelis and modern city hotels."],
          ["Manali", "India", "Mountain-view hotels and cottages."],
          ["Srinagar", "India", "Lake-side hotels and houseboats."],
          ["Kochi", "India", "Heritage stays and gateway to the Kerala backwaters."],
          ["Amritsar", "India", "Hotels near the Golden Temple."],
        ].map(([name, country, blurb], index) => ({
          id: `hotel-destination-${index + 1}`,
          title: name,
          description: `${country} · ${blurb}`,
          imageUrl: "",
          linkUrl: `/form-page#service=Hotels&destination=${queryUrlValue(name)}`,
        })),
      },
      {
        ...pageSection("cheap-hotel-deals-faq", "FAQ", "Frequently Asked Questions"),
        description: "",
        buttons: [],
        cards: [
          { title: "Do you show live hotel prices?", description: "Not on this site. Send your stay details and we will share options and pricing." },
          { title: "Can I book rooms for a group?", description: "Yes. Enter the number of rooms and guests, and add notes about your group in the enquiry." },
          { title: "What about cancellations?", description: "Cancellation terms depend on the hotel and the rate chosen. We tell you the terms before you confirm." },
        ].map((faq, index) => ({
          id: `hotel-faq-${index + 1}`,
          title: faq.title,
          description: faq.description,
          imageUrl: "",
          linkUrl: "",
        })),
      },
      {
        ...pageSection("cheap-hotel-deals-cta", "CTA", "Looking for a specific hotel?"),
        description: "Tell us the property or area and we will check availability.",
        buttons: [{ label: "Send an enquiry", url: "/form-page#service=Hotels" }],
      },
    ],
  },
  {
    ...page("online-bus-ticket-booking", "online-bus-ticket-booking", "Online bus ticket booking", "TRAVEL"),
    description: "Search intercity bus travel across India and get booking assistance from Airfare Travel.",
    bannerTitle: "Intercity bus travel",
    bannerSubtitle: "Enter your route and date and we will help you with bus options.",
    bannerImageUrl: "/Bus.png",
    seoTitle: "online bus ticket booking",
    seoDescription: "Search intercity bus travel across India and get booking assistance from Airfare Travel.",
    sections: [
      {
        ...pageSection("online-bus-ticket-booking-routes", "ROUTES", "Routes travellers ask about"),
        description: "",
        subtitle: "Select a route to send an enquiry.",
        buttons: [],
        cards: [
          ["Delhi → Chandigarh", "Frequent intercity route."],
          ["Chandigarh → Manali", "Mountain route into Himachal."],
          ["Delhi → Amritsar", "Overnight and day options."],
          ["Delhi → Jaipur", "Popular tourism corridor."],
          ["Delhi → Shimla", "Hill-station route."],
          ["Mohali → Delhi", "Tricity to the capital."],
          ["Mumbai → Pune", "High-frequency route."],
          ["Bengaluru → Chennai", "South India city pair."],
        ].map(([route, description], index) => ({
          id: `bus-route-${index + 1}`,
          title: route,
          description,
          imageUrl: "",
          linkUrl: `/form-page#service=Bus&destination=${queryUrlValue(route)}`,
        })),
      },
      {
        ...pageSection("online-bus-ticket-booking-info", "CARDS", "Travel information"),
        description: "",
        buttons: [],
        cards: [
          "Carry a valid photo ID for every passenger.",
          "Reach the boarding point ahead of the departure time shared with you.",
          "Operators, timings and fares vary by route and date; we confirm these before you book.",
        ].map((text, index) => ({
          id: `bus-info-${index + 1}`,
          title: `Travel tip ${index + 1}`,
          description: text,
          imageUrl: "",
          linkUrl: "",
        })),
      },
      {
        ...pageSection("online-bus-ticket-booking-cta", "CTA", "Need booking assistance?"),
        description: "Call or send an enquiry and we will help you with your bus journey.",
        buttons: [{ label: "Send an enquiry", url: "/form-page#service=Bus" }],
      },
    ],
  },
  page("flights", "flights", "Flights", "TRAVEL", sampleExtras(["Sample destination A", "Sample destination B"])),
  page("buses", "bus", "Buses", "TRAVEL", sampleExtras(["Sample route: City A to City B"])),
  page("holidays", "holidays", "Holidays", "TRAVEL"),
  page("city-breaks", "city-breaks", "City breaks", "TRAVEL"),
  page("cruises", "cruise", "Cruises", "TRAVEL"),
  page("destinations", "destinations", "Destinations", "TRAVEL"),
  page("visa", "visa", "Visa and travelling", "TRAVEL"),
  page("about-us", "about-us", "About us", "TRAVEL"),
  page("success-stories", "success-stories", "Success stories", "TRAVEL"),
  page("information", "information", "Information", "TRAVEL"),
  page("blogs", "blogs", "Blogs", "TRAVEL"),
  page("contact-us", "contactus", "Contact us", "HELP"),
  page("terms", "term-condition", "Terms and conditions", "HELP"),
  page("privacy", "privacy-policy", "Privacy policy", "HELP"),
  page("refund", "cancellation-and-refunds", "Refund and cancellation", "HELP"),
];

export const demoSeo: SeoGlobalSettings = {
  siteTitleSuffix: "| Sample Travel Co.",
  defaultDescription: "Sample default meta description for the site.",
  defaultOgImageUrl: "",
};

export const demoMedia: MediaAsset[] = [
  { id: "m1", name: "sample-hero.jpg", url: "/demo/sample-hero.jpg", mimeType: "image/jpeg", sizeBytes: 245760, createdAt: NOW },
  { id: "m2", name: "sample-destination.png", url: "/demo/sample-destination.png", mimeType: "image/png", sizeBytes: 180224, createdAt: NOW },
  { id: "m3", name: "sample-logo.svg", url: "/demo/sample-logo.svg", mimeType: "image/svg+xml", sizeBytes: 4096, createdAt: NOW },
];

export const demoRevisions: ContentRevision[] = [
  { id: "r1", entityType: "page", entityId: "flights", summary: "Sample: updated banner title", createdBy: "Sample admin", createdAt: NOW },
  { id: "r2", entityType: "page", entityId: "flights", summary: "Sample: published", createdBy: "Sample admin", createdAt: NOW },
];
