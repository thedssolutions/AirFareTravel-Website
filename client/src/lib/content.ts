// ---------------------------------------------------------------------------
// CONTENT CATALOGUE
// Everything below that is NOT contact/company info from lib/data.ts is
// PLACEHOLDER catalogue content (destination names + general-knowledge
// highlights). It contains no prices, durations, ratings, reviews or
// availability on purpose: add real values per item when you have them and the
// UI will show them automatically (optional fields are hidden when absent).
// ---------------------------------------------------------------------------

export type Region = "International" | "Domestic";
export type PackageCategory = "Adventure" | "Family" | "Honeymoon" | "Cultural" | "Beach" | "City Breaks";

export type TourPackage = {
  slug: string;
  title: string;
  destination: string;
  region: Region;
  categories: PackageCategory[];
  summary: string;
  highlights: string[];
  featured?: boolean;
  japan?: boolean;
  // Optional real data (hidden when absent):
  duration?: string;
  priceFrom?: string;
  image?: string;
  itinerary?: { day: string; title: string; text: string }[];
  inclusions?: string[];
  exclusions?: string[];
  accommodation?: string;
  important?: string[];
  catalogManaged?: boolean;
};

export const PACKAGES: TourPackage[] = [
  {
    slug: "japan-tour-package",
    title: "Japan Tour Package",
    destination: "Japan",
    region: "International",
    categories: ["Cultural", "Family", "City Breaks"],
    summary: "A classic Japan journey combining modern cities, historic temples and mountain scenery. Tell us your dates and interests and our team will shape the itinerary.",
    highlights: ["Tokyo and Kyoto", "Mount Fuji views", "Bullet-train travel", "Temples, gardens and street food"],
    featured: true,
    japan: true,
    image: "/holiday-japan-tour.jpg",
  },
  {
    slug: "tokyo-tour-package",
    title: "Tokyo Tour Package",
    destination: "Tokyo, Japan",
    region: "International",
    categories: ["City Breaks", "Family", "Cultural"],
    summary: "Explore Japan's capital, from historic Asakusa to neon Shibuya, with room to add day trips.",
    highlights: ["Senso-ji Temple, Asakusa", "Shibuya Crossing", "Meiji Shrine", "Tsukiji and Harajuku food streets"],
    japan: true,
    image: "/holiday-tokyo-tour.jpg",
  },
  {
    slug: "kyoto-tour-package",
    title: "Kyoto Tour Package",
    destination: "Kyoto, Japan",
    region: "International",
    categories: ["Cultural", "Honeymoon"],
    summary: "Japan's former imperial capital, known for shrines, tea houses and bamboo groves.",
    highlights: ["Fushimi Inari Shrine", "Kinkaku-ji (Golden Pavilion)", "Arashiyama Bamboo Grove", "Gion district"],
    japan: true,
    image: "/holiday-kyoto-tour.jpg",
  },
  {
    slug: "osaka-tour-package",
    title: "Osaka Tour Package",
    destination: "Osaka, Japan",
    region: "International",
    categories: ["City Breaks", "Family"],
    summary: "Japan's food capital with a famous castle, lively nightlife and easy day trips to Nara and Kyoto.",
    highlights: ["Osaka Castle", "Dotonbori food street", "Universal Studios Japan", "Day trip to Nara"],
    japan: true,
    image: "/holiday-osaka-tour.jpg",
  },
  {
    slug: "mount-fuji-tour-package",
    title: "Mount Fuji Tour Package",
    destination: "Mount Fuji, Japan",
    region: "International",
    categories: ["Adventure", "Cultural"],
    summary: "Lakeside views and mountain scenery around Japan's most iconic peak.",
    highlights: ["Lake Kawaguchiko", "Chureito Pagoda viewpoint", "Hakone region", "Hot spring (onsen) stays"],
    japan: true,
    image: "/holiday-mount-fuji-tour.jpg",
  },
  {
    slug: "hokkaido-tour-package",
    title: "Hokkaido Tour Package",
    destination: "Hokkaido, Japan",
    region: "International",
    categories: ["Adventure", "Family"],
    summary: "Japan's northern island, known for nature, seafood and seasonal landscapes.",
    highlights: ["Sapporo", "Otaru canal", "Furano flower fields (seasonal)", "Winter snow activities (seasonal)"],
    japan: true,
    image: "/holiday-hokkaido-tour.jpg",
  },
  {
    slug: "okinawa-tour-package",
    title: "Okinawa Tour Package",
    destination: "Okinawa, Japan",
    region: "International",
    categories: ["Beach", "Honeymoon", "Family"],
    summary: "Subtropical islands with beaches, coral reefs and the distinct Ryukyu culture.",
    highlights: ["Churaumi Aquarium", "Shuri Castle area, Naha", "Kerama Islands", "Beach and snorkelling time"],
    japan: true,
    image: "/holiday-okinawa-tour.jpg",
  },
  {
    slug: "dubai-getaway",
    title: "Dubai Getaway",
    destination: "Dubai, UAE",
    region: "International",
    categories: ["Family", "City Breaks", "Adventure"],
    summary: "Skyscrapers, desert experiences, shopping and beaches in one trip.",
    highlights: ["Burj Khalifa", "Desert safari", "Dubai Marina", "Old Dubai and souks"],
    featured: true,
    image: "/holiday-dubai-getaway.jpg",
  },
  {
    slug: "singapore-malaysia",
    title: "Singapore & Malaysia",
    destination: "Singapore and Kuala Lumpur",
    region: "International",
    categories: ["Family", "City Breaks"],
    summary: "Two neighbouring cities with great food, gardens and attractions, easy to combine.",
    highlights: ["Gardens by the Bay", "Sentosa Island", "Petronas Twin Towers", "Batu Caves"],
    featured: true,
    image: "/holiday-singapore-malaysia.jpg",
  },
  {
    slug: "europe-highlights",
    title: "Europe Highlights",
    destination: "Europe",
    region: "International",
    categories: ["Cultural", "Honeymoon", "City Breaks"],
    summary: "Multi-city Europe routes built around your preferred countries and travel dates.",
    highlights: ["Paris and the Eiffel Tower", "Rome and the Colosseum", "Swiss mountain scenery", "Amsterdam canals"],
    featured: true,
    image: "/holiday-europe-highlights.jpg",
  },
  {
    slug: "thailand-holiday",
    title: "Thailand Holiday",
    destination: "Thailand",
    region: "International",
    categories: ["Beach", "Family", "Honeymoon"],
    summary: "Island beaches, temples and city life across Bangkok, Phuket and beyond.",
    highlights: ["Bangkok temples", "Phuket and Phi Phi islands", "Floating markets", "Thai cuisine"],
    image: "/holiday-thailand.jpg",
  },
  {
    slug: "bali-holiday",
    title: "Bali Holiday",
    destination: "Bali, Indonesia",
    region: "International",
    categories: ["Beach", "Honeymoon", "Adventure"],
    summary: "Beaches, rice terraces and temples on the Island of the Gods.",
    highlights: ["Ubud rice terraces", "Uluwatu Temple", "Beach clubs of Seminyak", "Mount Batur sunrise trek"],
    image: "/holiday-bali.jpg",
  },
  {
    slug: "maldives-escape",
    title: "Maldives Escape",
    destination: "Maldives",
    region: "International",
    categories: ["Honeymoon", "Beach"],
    summary: "Overwater villas, lagoons and snorkelling for a restful island stay.",
    highlights: ["Resort islands", "Snorkelling and diving", "Sunset cruises", "Spa retreats"],
    image: "/holiday-maldives-escape.jpg",
  },
  {
    slug: "kashmir-holiday",
    title: "Kashmir Holiday",
    destination: "Kashmir, India",
    region: "Domestic",
    categories: ["Honeymoon", "Family", "Adventure"],
    summary: "Valleys, lakes and mountain views in northern India.",
    highlights: ["Dal Lake shikara ride", "Gulmarg", "Pahalgam", "Mughal Gardens"],
    image: "/holiday-kashmir.jpg",
  },
  {
    slug: "himachal-manali-shimla",
    title: "Himachal: Manali & Shimla",
    destination: "Manali and Shimla, India",
    region: "Domestic",
    categories: ["Adventure", "Family", "Honeymoon"],
    summary: "Hill-station breaks with mountain scenery, cafés and outdoor activities.",
    highlights: ["Solang Valley", "Mall Road, Shimla", "Rohtang area (seasonal access)", "River and valley views"],
    image: "/holiday-himachal-manali-shimla.jpg",
  },
  {
    slug: "goa-beach-holiday",
    title: "Goa Beach Holiday",
    destination: "Goa, India",
    region: "Domestic",
    categories: ["Beach", "Family"],
    summary: "Beaches, heritage churches and seafood on India's west coast.",
    highlights: ["North and South Goa beaches", "Old Goa churches", "Water sports", "Beach shacks"],
    image: "/holiday-goa-beach.jpg",
  },
  {
    slug: "kerala-backwaters",
    title: "Kerala Backwaters",
    destination: "Kerala, India",
    region: "Domestic",
    categories: ["Honeymoon", "Family", "Cultural"],
    summary: "Houseboats, tea gardens and Ayurveda in the south of India.",
    highlights: ["Alleppey houseboat", "Munnar tea hills", "Kochi heritage area", "Ayurveda wellness"],
    image: "/holiday-kerala-backwaters.jpg",
  },
  {
    slug: "rajasthan-heritage",
    title: "Rajasthan Heritage",
    destination: "Rajasthan, India",
    region: "Domestic",
    categories: ["Cultural", "Family"],
    summary: "Forts, palaces and desert towns across Jaipur, Jodhpur and Udaipur.",
    highlights: ["Amber Fort, Jaipur", "Mehrangarh Fort, Jodhpur", "Lake Pichola, Udaipur", "Desert camping"],
    image: "/holiday-rajasthan-heritage.jpg",
  },
];

export const PACKAGE_CATEGORIES: PackageCategory[] = ["Adventure", "Family", "Honeymoon", "Cultural", "Beach", "City Breaks"];

export const getPackage = (slug: string) => PACKAGES.find((p) => p.slug === slug);
export const JAPAN_PACKAGES = PACKAGES.filter((p) => p.japan);

// ---------------------------------------------------------------------------
// Destination-style listings used by Hotels / Cruise / Bus pages
// ---------------------------------------------------------------------------
export type Destination = { slug: string; name: string; country: string; region: string; blurb: string; tag?: string };

export const HOTEL_DESTINATIONS: Destination[] = [
  { slug: "dubai", name: "Dubai", country: "UAE", region: "International", blurb: "Beach resorts, city-centre towers and family hotels." },
  { slug: "singapore", name: "Singapore", country: "Singapore", region: "International", blurb: "Central city stays near Marina Bay and Orchard Road." },
  { slug: "bangkok", name: "Bangkok", country: "Thailand", region: "International", blurb: "Riverside and city hotels across every budget." },
  { slug: "bali", name: "Bali", country: "Indonesia", region: "International", blurb: "Villas and resorts in Ubud, Seminyak and Uluwatu." },
  { slug: "tokyo", name: "Tokyo", country: "Japan", region: "International", blurb: "Business hotels, ryokan-style stays and city-centre options." },
  { slug: "london", name: "London", country: "UK", region: "International", blurb: "Central hotels close to major attractions and transport." },
  { slug: "new-york", name: "New York", country: "USA", region: "International", blurb: "Manhattan and borough hotels for leisure and business." },
  { slug: "maldives", name: "Maldives", country: "Maldives", region: "International", blurb: "Resort islands and water villas." },
  { slug: "goa", name: "Goa", country: "India", region: "Domestic", blurb: "Beachfront resorts and boutique stays." },
  { slug: "jaipur", name: "Jaipur", country: "India", region: "Domestic", blurb: "Heritage havelis and modern city hotels." },
  { slug: "manali", name: "Manali", country: "India", region: "Domestic", blurb: "Mountain-view hotels and cottages." },
  { slug: "srinagar", name: "Srinagar", country: "India", region: "Domestic", blurb: "Lake-side hotels and houseboats." },
  { slug: "kochi", name: "Kochi", country: "India", region: "Domestic", blurb: "Heritage stays and gateway to the Kerala backwaters." },
  { slug: "amritsar", name: "Amritsar", country: "India", region: "Domestic", blurb: "Hotels near the Golden Temple." },
];

export const CRUISE_LINES = [
  "Royal Caribbean",
  "Carnival Cruise Line",
  "MSC Cruises",
  "Norwegian Cruise Line",
  "Celebrity Cruises",
  "Princess Cruises",
  "Costa Cruises",
  "Cordelia Cruises",
];

export const CRUISE_DESTINATIONS: Destination[] = [
  { slug: "caribbean", name: "Caribbean", country: "Caribbean", region: "International", tag: "Beach", blurb: "Island-hopping routes with beach stops." },
  { slug: "mediterranean", name: "Mediterranean", country: "Europe", region: "International", tag: "Cultural", blurb: "Ports across Italy, Spain, Greece and France." },
  { slug: "alaska", name: "Alaska", country: "USA", region: "International", tag: "Scenic", blurb: "Glaciers and wildlife along the Inside Passage." },
  { slug: "northern-europe", name: "Northern Europe & Fjords", country: "Europe", region: "International", tag: "Scenic", blurb: "Norwegian fjords and Baltic capitals." },
  { slug: "southeast-asia", name: "Southeast Asia", country: "Asia", region: "International", tag: "Cultural", blurb: "Singapore, Malaysia and Thailand sailings." },
  { slug: "japan", name: "Japan", country: "Japan", region: "International", tag: "Cultural", blurb: "Coastal Japan sailings from major ports." },
  { slug: "dubai-gulf", name: "Dubai & the Gulf", country: "UAE", region: "International", tag: "City", blurb: "Gulf routes departing from Dubai and Abu Dhabi." },
  { slug: "mumbai-goa", name: "Mumbai – Goa", country: "India", region: "Domestic", tag: "Coastal", blurb: "Domestic coastal sailings along India's west coast." },
  { slug: "lakshadweep", name: "Lakshadweep", country: "India", region: "Domestic", tag: "Beach", blurb: "Island getaways off the Kerala coast." },
];

export const BUS_ROUTES: Destination[] = [
  { slug: "delhi-chandigarh", name: "Delhi → Chandigarh", country: "India", region: "Popular", blurb: "Frequent intercity route." },
  { slug: "chandigarh-manali", name: "Chandigarh → Manali", country: "India", region: "Popular", blurb: "Mountain route into Himachal." },
  { slug: "delhi-amritsar", name: "Delhi → Amritsar", country: "India", region: "Popular", blurb: "Overnight and day options." },
  { slug: "delhi-jaipur", name: "Delhi → Jaipur", country: "India", region: "Popular", blurb: "Popular tourism corridor." },
  { slug: "delhi-shimla", name: "Delhi → Shimla", country: "India", region: "Popular", blurb: "Hill-station route." },
  { slug: "mohali-delhi", name: "Mohali → Delhi", country: "India", region: "Popular", blurb: "Tricity to the capital." },
  { slug: "mumbai-pune", name: "Mumbai → Pune", country: "India", region: "Popular", blurb: "High-frequency route." },
  { slug: "bengaluru-chennai", name: "Bengaluru → Chennai", country: "India", region: "Popular", blurb: "South India city pair." },
];

export const INDIAN_CITIES = [
  "Delhi", "Mumbai", "Bengaluru", "Hyderabad", "Chennai", "Kolkata", "Pune", "Ahmedabad", "Jaipur", "Chandigarh",
  "Mohali", "Amritsar", "Ludhiana", "Jalandhar", "Shimla", "Manali", "Dharamshala", "Dehradun", "Haridwar", "Rishikesh",
  "Agra", "Lucknow", "Goa", "Kochi", "Udaipur", "Jodhpur", "Srinagar", "Jammu",
];

export const CAB_CATEGORIES = [
  { name: "Hatchback", note: "Compact car for small groups and city rides." },
  { name: "Sedan", note: "Comfortable for families and airport transfers." },
  { name: "SUV", note: "More space for luggage and longer routes." },
  { name: "Tempo Traveller", note: "Larger groups and family trips." },
];

export const CAB_SERVICES = [
  { name: "Airport Transfers", note: "Pick-up and drop between your address and the airport." },
  { name: "Outstation Trips", note: "One-way or round-trip rides to other cities." },
  { name: "Local Hire", note: "Car with driver for a set period within a city." },
  { name: "Sightseeing", note: "Day trips around popular tourist spots." },
];

// ---------------------------------------------------------------------------
// Visa
// ---------------------------------------------------------------------------
export const VISA_DESTINATIONS = [
  "Japan", "United Arab Emirates", "Singapore", "Thailand", "Malaysia", "United Kingdom", "United States", "Canada",
  "Australia", "Schengen (Europe)", "Indonesia (Bali)", "Sri Lanka", "Saudi Arabia", "Other",
];

export const VISA_CATEGORIES = ["Tourist", "Business", "Transit", "Family / Visiting relatives", "Other"];

export const VISA_STEPS = [
  { title: "Share your details", text: "Fill in the enquiry form with your nationality, destination and travel plans." },
  { title: "Get guidance", text: "Our team reviews the requirements for your passport and destination and tells you what documents are needed." },
  { title: "Prepare documents", text: "We help you organise the paperwork and application according to the embassy's current rules." },
  { title: "Apply and track", text: "Your application is submitted as per the official process. Decisions rest solely with the issuing authority." },
];

// ---------------------------------------------------------------------------
// FAQs (general, process-oriented; no invented prices, times or guarantees)
// ---------------------------------------------------------------------------
export type Faq = { q: string; a: string };

export const HOME_FAQS: Faq[] = [
  { q: "How do I book a flight with Airfare Travel?", a: "Enter your trip details in the search form and send your request. Our travel experts will contact you with available options, or you can call us directly on the numbers shown on this site." },
  { q: "Can I book international and domestic flights?", a: "Yes. We assist with both domestic and international flights. Use the 24/7 support numbers listed on this site for urgent requests." },
  { q: "Do you help with changes and cancellations?", a: "Our team can assist with flight changes and cancellations. Fees and rules depend on the airline and fare type, so please see our Cancellation & Refund policy and contact support." },
  { q: "Do you offer holidays, hotels, visas and cabs as well?", a: "Yes. Besides flights we help with hotel bookings, visa guidance, holiday packages, cruises, buses and cabs. Pick a service from the menu to send an enquiry." },
  { q: "Is the price shown final?", a: "Fares and package costs depend on dates, availability and the provider, and can change. We confirm the exact amount with you before you pay." },
];

export const FLIGHT_FAQS: Faq[] = [
  { q: "Are fares shown on this website?", a: "This site does not display live fares. Send a search request and our team will come back with options and prices." },
  { q: "How early should I book international flights?", a: "Booking several weeks ahead usually gives more choice. Contact us as soon as your dates are fixed." },
  { q: "Can I book for children and infants?", a: "Yes. Add children and infants in the passenger selector. Airline age rules apply, so we confirm these when we respond." },
  { q: "What documents do I need?", a: "A valid passport for international travel, and a visa where the destination requires one. See our Visa page for help." },
  { q: "How do I change or cancel a booking?", a: "Contact our support team with your booking details. Airline conditions and fees apply." },
];

export const HOTEL_FAQS: Faq[] = [
  { q: "Do you show live hotel prices?", a: "Not on this site. Send your stay details and we will share options and pricing." },
  { q: "Can I book rooms for a group?", a: "Yes. Enter the number of rooms and guests, and add notes about your group in the enquiry." },
  { q: "What about cancellations?", a: "Cancellation terms depend on the hotel and the rate chosen. We tell you the terms before you confirm." },
];

export const VISA_FAQS: Faq[] = [
  { q: "Do you guarantee visa approval?", a: "No. Visa decisions are made only by the embassy, consulate or immigration authority. We provide guidance and help with the application." },
  { q: "How long does a visa take?", a: "Processing time varies by country, visa type and season. We share the current official guidance when you enquire." },
  { q: "Which documents are usually needed?", a: "Typically a valid passport, photographs, travel details and supporting documents. The exact list depends on the destination and your nationality." },
  { q: "Can you help with family or group applications?", a: "Yes. Mention the number of travellers in the form and we will guide you." },
];

export const PACKAGE_FAQS: Faq[] = [
  { q: "Are the packages customisable?", a: "Yes. Tell us your dates, group size, budget and interests and we will tailor the plan." },
  { q: "What is included in a package?", a: "Inclusions depend on the specific plan, typically some combination of stay, transfers and sightseeing. We confirm the full list in writing before booking." },
  { q: "How do I get a price?", a: "Send an enquiry from the package page. Pricing depends on season, hotels and group size." },
];

export const JAPAN_FAQS: Faq[] = [
  { q: "Do I need a visa for Japan?", a: "It depends on your nationality. Entry rules change, so we help you check the current requirements for your passport." },
  { q: "When is the best time to visit Japan?", a: "Spring (cherry blossom) and autumn (foliage) are popular. Hokkaido is known for snow in winter, and Okinawa for beaches in warmer months. Crowds and prices vary." },
  { q: "Can I combine several Japanese cities in one trip?", a: "Yes. Tokyo, Kyoto and Osaka are commonly combined, often with rail travel between them. We can plan a route around your time." },
  { q: "Do you arrange trips from India and from the USA?", a: "Yes. Tell us your departure city and we will plan flights and the land programme accordingly." },
];

export const CRUISE_FAQS: Faq[] = [
  { q: "Do you show live cruise availability?", a: "No. Send your preferences and we will check current sailings and prices with the cruise line." },
  { q: "What do I need to board?", a: "Generally a valid passport and any visas required for the ports. Requirements vary by itinerary." },
];

export const CAB_FAQS: Faq[] = [
  { q: "Are cab fares fixed?", a: "Fares depend on route, vehicle and timing. We share a quote before you confirm." },
  { q: "Can you arrange an airport pick-up?", a: "Yes. Share your flight details and pick-up location in the enquiry." },
];

// ---------------------------------------------------------------------------
// Blog articles adapted from the live Airfare Travel Info editorial topics.
// ---------------------------------------------------------------------------
export type BlogPost = {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  date: string; // ISO
  author?: string;
  image?: string;
  body: string[]; // paragraphs; lines starting with "## " are subheadings
  sample?: boolean;
  blocks?: Array<Record<string, unknown>>;
};

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: "traveling-with-a-pet-on-a-flight",
    title: "Traveling With a Pet on a Flight: A Complete Guide for a Smooth Journey",
    excerpt: "Plan ahead for airline pet policies, carrier requirements and the documents your pet may need before flying.",
    category: "Flights",
    date: "2026-10-07",
    body: [
      "Flying with a pet takes extra preparation. Airline policies, accepted carriers and travel-document rules can vary, so check the requirements for your exact route before booking.",
      "## Check the airline's pet policy",
      "Confirm whether pets may travel in the cabin or must be transported in the hold, and ask about advance reservations, fees, carrier dimensions and any breed or weight restrictions.",
      "## Prepare a suitable carrier",
      "Choose an airline-approved carrier that gives your pet room to stand, turn around and lie down. Help your pet become comfortable with it before travel day.",
      "## Organise health and travel documents",
      "Ask your veterinarian about health certificates and vaccinations, and verify any destination or transit requirements with the relevant authorities.",
      "## Plan for travel day",
      "Arrive with time to spare, follow airline check-in instructions and keep your pet's essentials and documents accessible.",
    ],
  },
  {
    slug: "what-items-are-not-allowed-in-checked-luggage",
    title: "What Items Are Not Allowed in Checked Luggage? A Complete Traveler’s Guide",
    excerpt: "Review restricted and prohibited items before packing, and check the current rules for your airline and route.",
    category: "Travel Tips",
    date: "2026-10-06",
    body: [
      "Packing for a flight means following safety rules as well as airline baggage limits. Restricted items can differ by country, airline and route, so check the latest guidance before you pack.",
      "## Check dangerous-goods restrictions",
      "Some flammable, explosive, corrosive or otherwise hazardous materials cannot travel in checked baggage. Verify the rules for items such as fuels, chemicals and compressed gases.",
      "## Pack batteries and electronics carefully",
      "Spare lithium batteries and power banks are commonly required to travel in cabin baggage. Check your airline's current limits and instructions for installed batteries.",
      "## Keep valuables and essentials with you",
      "Keep medication, travel documents, money and other important items in your cabin baggage where permitted.",
      "## Confirm before departure",
      "Review your airline's baggage page and the applicable airport security rules if you are unsure about a particular item.",
    ],
  },
  {
    slug: "how-to-book-international-flights",
    title: "How to Book International Flights Online: A Complete Guide for Travelers",
    excerpt: "Compare routes and fares, check baggage and ticket conditions, enter traveller details carefully and keep your confirmation.",
    category: "Flights",
    date: "2026-10-05",
    body: [
      "Booking an international flight online is easier when you compare the full journey and check each detail before payment.",
      "## Search dates and destinations",
      "Enter your departure and arrival cities and travel dates. If your schedule is flexible, compare nearby dates and airports for additional options.",
      "## Compare the complete fare",
      "Review airlines, departure times, connections, baggage allowances, included services and change or cancellation conditions, as well as the total price.",
      "## Enter traveller details accurately",
      "Use the passenger name and document information required by the airline, and review spelling and dates before continuing.",
      "## Save your confirmation",
      "After payment and confirmation, keep your itinerary and booking details available. Check your airline's latest guidance before heading to the airport.",
    ],
  },
  {
    slug: "book-affordable-flights-from-usa-to-destinations-worldwide",
    title: "Book Affordable Flights from the USA to Destinations Worldwide",
    excerpt: "Explore flight options from the USA and compare schedules and fare conditions.",
    category: "Flights",
    date: "2026-10-04",
    image: "/blog-online-booking.jpg",
    body: [
      "Finding a flight that fits your budget starts with comparing the complete journey, not just the first fare shown. Check dates, airports, connections and ticket conditions before you book.",
      "## Compare dates and departure airports",
      "If your plans allow flexibility, compare nearby travel dates and airports. A different departure day or route may offer more suitable schedules or fares.",
      "## Review the full ticket price",
      "Check baggage allowance, seat selection, payment fees and change or cancellation terms. Compare the total cost for the travellers and services you need.",
      "## Choose a route that fits your plans",
      "Compare connection times, arrival airports and overall journey duration. For international routes, confirm any transit and entry requirements with the relevant authorities.",
      "## Check passenger details before booking",
      "Enter names and travel document details exactly as required by the airline. Review the itinerary and fare rules before completing payment, then keep your booking confirmation.",
    ],
  },
];

export const BLOG_CATEGORIES = ["Flights", "Holidays", "Visa", "Hotels", "Cruise", "Travel Tips"];
export const getPost = (slug: string) => BLOG_POSTS.find((p) => p.slug === slug);

// ---------------------------------------------------------------------------
// Legal information for the travel enquiry and assisted-booking services.
// ---------------------------------------------------------------------------
export type LegalSection = { heading: string; paragraphs: string[] };
export type LegalDoc = { slug: string; title: string; summary: string; sections: LegalSection[] };

export const LEGAL: Record<"term-condition" | "privacy-policy", LegalDoc> = {
  "term-condition": {
    slug: "term-condition",
    title: "Terms & Conditions",
    summary: "These terms explain how Airfare Travel's website, travel enquiries and assisted booking services work.",
    sections: [
      {
        heading: "Our travel assistance service",
        paragraphs: [
          "Airfare Travel provides travel information, enquiry handling and booking assistance for services such as flights, hotels, holidays, cruises, buses and cabs. Unless your booking confirmation says otherwise, the travel service itself is supplied by the relevant airline, hotel, tour operator, transport provider or other supplier.",
          "These terms apply when you use this website or contact us about a travel service. A supplier's own terms also apply to any service it provides, and may take priority for matters such as baggage, check-in, service changes and cancellation conditions.",
        ],
      },
      {
        heading: "Enquiries, quotes and availability",
        paragraphs: [
          "Submitting an enquiry is a request for information or assistance; it is not, by itself, a reservation or confirmed booking. Quotes, schedules and availability can change until the supplier accepts the booking and confirms it.",
          "Review the itinerary, passenger details, total price, inclusions and supplier conditions before asking us to proceed. A booking is confirmed only when the supplier's confirmation or ticket has been issued and any required payment has been completed.",
        ],
      },
      {
        heading: "Information you provide",
        paragraphs: [
          "You are responsible for providing complete and accurate traveller, contact and trip details. Passenger names and document information should match the traveller's identity documents and the supplier's requirements.",
          "Please review all details before confirming a booking. A supplier may charge for corrections or may not allow a change after confirmation.",
        ],
      },
      {
        heading: "Prices and payments",
        paragraphs: [
          "Prices and availability depend on the supplier, travel dates, inventory, taxes, fees and selected services. The amount is not final until it is confirmed for your booking.",
          "Use only the payment instructions or checkout supplied for your transaction. If a third-party payment provider is used, its checkout terms apply to payment processing. Do not send card passwords, one-time codes or full payment credentials through an enquiry form or email.",
        ],
      },
      {
        heading: "Supplier services and travel documents",
        paragraphs: [
          "Airlines, hotels, tour operators and other suppliers operate their own services and set their own conditions. We can pass on information and assist with requests, but we cannot guarantee a supplier's availability, performance or decision.",
          "Travellers are responsible for carrying valid identity and travel documents and meeting the entry, transit, health and other requirements that apply to their journey. Visa guidance is informational; only the relevant authorities decide whether to issue a visa or permit entry.",
        ],
      },
      {
        heading: "Changes, cancellations and refunds",
        paragraphs: [
          "Changes, cancellations and refund eligibility are governed by the supplier's rules, the fare or rate purchased, the timing of the request and applicable law. Fees or non-refundable amounts may apply.",
          "Contact us through the Contact Us page as soon as possible if you need help with an existing booking. We can assist with submitting a request, but the supplier determines whether it is accepted and what amount, if any, is refundable. No refund or change is guaranteed until confirmed.",
        ],
      },
      {
        heading: "Disruptions and supplier decisions",
        paragraphs: [
          "Schedules and services may be affected by operational changes, weather, public events, government actions or other circumstances outside our control. Check the supplier's latest instructions and contact the supplier or our team for assistance.",
          "Nothing in these terms removes consumer rights or remedies that cannot legally be excluded.",
        ],
      },
      {
        heading: "Website use and information",
        paragraphs: [
          "Website content is provided for general travel information and may change. We take reasonable care when maintaining it, but do not promise that every page is complete, uninterrupted or current at every moment. Confirm important details with us and the supplier before making travel decisions.",
          "Do not misuse the website, interfere with its operation, attempt unauthorised access or submit information that you are not authorised to provide.",
        ],
      },
      {
        heading: "Third-party websites",
        paragraphs: [
          "This website may link to services or websites operated by third parties. Those services are governed by their own terms and privacy notices, and Airfare Travel does not control their content or operation.",
        ],
      },
      {
        heading: "Contact and updates",
        paragraphs: [
          "For questions about these terms or a travel enquiry, contact Airfare Travel through the Contact Us page. We may update these terms when our services or legal requirements change; the version published on this website applies from its publication.",
        ],
      },
    ],
  },
  "privacy-policy": {
    slug: "privacy-policy",
    title: "Privacy Policy",
    summary: "This policy describes the information Airfare Travel may receive when you browse the site, send an enquiry or use an account or payment feature.",
    sections: [
      {
        heading: "Information we receive",
        paragraphs: [
          "When you submit an enquiry or contact us, we receive the details you choose to provide, such as your name, phone number, email address, service requested, destination, travel dates, traveller count and message.",
          "If you use account or booking features, we may receive the profile and booking information needed to provide those features. Our systems may also process basic technical and session information needed to deliver, secure and troubleshoot the website.",
        ],
      },
      {
        heading: "How we use information",
        paragraphs: [
          "We use information to respond to enquiries, prepare or coordinate travel options, manage bookings and account requests, provide customer support, process or verify payments, protect the site from misuse and meet applicable legal obligations.",
          "We may also use the details you provide to follow up about the specific request you made. We do not describe an enquiry as a confirmed booking unless the relevant supplier has confirmed it.",
        ],
      },
      {
        heading: "When information is shared",
        paragraphs: [
          "To handle your request, we may share relevant details with the airline, hotel, tour operator, transport provider or other travel supplier involved. We may also use service providers that support our website, communications, account functions or payment processing.",
          "Information may be disclosed when required by law, to respond to a valid legal request, or to protect the rights, safety and security of travellers, Airfare Travel and our service providers. We limit sharing to what is reasonably needed for the relevant purpose.",
        ],
      },
      {
        heading: "Payments",
        paragraphs: [
          "When you pay through a third-party payment gateway, that provider processes payment credentials under its own terms and privacy notice. We may receive payment status and transaction references needed to confirm or support your booking.",
          "Do not include card details, passwords or one-time verification codes in website enquiry forms, messages or email.",
        ],
      },
      {
        heading: "Session and technical information",
        paragraphs: [
          "Account and security features may use essential session storage or similar technologies to keep a session working and help protect the service. Your browser settings can affect these features.",
          "We may process technical information such as device or request details when needed to operate, secure and troubleshoot the website. Any third-party service you choose to use may process information under its own privacy notice.",
        ],
      },
      {
        heading: "How long information is kept",
        paragraphs: [
          "We keep information for as long as reasonably necessary to handle your enquiry, provide account or booking support, maintain required records, resolve disputes and meet legal or security obligations. The period depends on the type of information and the reason it was collected.",
        ],
      },
      {
        heading: "Security",
        paragraphs: [
          "We use reasonable administrative and technical safeguards designed to protect information. No website, network or electronic transmission can be guaranteed completely secure, so please use care when sending information online.",
        ],
      },
      {
        heading: "Your requests",
        paragraphs: [
          "You can contact us to request access to or correction of information you provided, or to ask about deletion or withdrawal of consent where applicable. We may need to retain some information to complete a booking, meet a legal obligation or resolve a dispute.",
        ],
      },
      {
        heading: "Children and traveller details",
        paragraphs: [
          "A parent or guardian arranging travel for a minor should provide only the information needed for that enquiry or booking and should be authorised to share it.",
        ],
      },
      {
        heading: "External links and policy updates",
        paragraphs: [
          "Links to third-party websites are governed by those websites' own privacy notices. This policy applies to Airfare Travel's website and services described here, and may be updated when our practices or legal requirements change.",
        ],
      },
      {
        heading: "Contact us about privacy",
        paragraphs: [
          "For a privacy question or request, contact Airfare Travel through the Contact Us page or email info@airfaretravelinfo.com. Please include enough information for us to identify your enquiry, but do not send passwords, full card details or one-time codes.",
        ],
      },
    ],
  },
};

// ---------------------------------------------------------------------------
// About page optional content. Fill with approved copy; sections render only
// when present (nothing is invented).
// ---------------------------------------------------------------------------
export const ABOUT: { story?: string[]; mission?: string; vision?: string; team?: { name: string; role: string }[] } = {};

export const FLIGHT_ROUTES = [
  "Delhi → Dubai", "Mumbai → London", "Delhi → New York", "Amritsar → Toronto", "Delhi → Singapore", "Mumbai → Bangkok",
  "Chandigarh → Delhi", "Delhi → Goa", "Bengaluru → Mumbai", "Delhi → Tokyo",
];
