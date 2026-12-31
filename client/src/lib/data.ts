import { cloudinaryImageUrl } from "./cloudinary-images";

const CLOUDINARY_CLOUD_NAME = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME?.trim();
const MEDIA = CLOUDINARY_CLOUD_NAME
  ? `https://res.cloudinary.com/${CLOUDINARY_CLOUD_NAME}/image/upload/airfare-travel/legacy/www-airfaretravelinfo-com/wp-content/uploads`
  : "https://www.airfaretravelinfo.com/wp-content/uploads";

export const SITE = {
  name: "Airfare Travel Info",
  url: "https://www.airfaretravelinfo.com",
  phoneIntl: "(888) 765-2880",
  phoneIntlHref: "tel:(888)765-2880",
  phoneDomestic: "+91 9888468761",
  phoneDomesticHref: "tel:+919888468761",
  email: "info@airfaretravelinfo.com",
  logo: `${MEDIA}/2026/08/Air-fare-Logo.png`,
  footerLogo: `${MEDIA}/2024/08/Air-Fare-Travel-Logo-1024x241.png`,
  iataBadge: `${MEDIA}/2026/11/AiTA.jpg`,
  iataCertified: `${MEDIA}/2026/11/IATA-Ceritfied-1.jpg`,
  aboutImage: `${MEDIA}/2024/08/about_image-1.1.png`,
  popupLogo: `${MEDIA}/2024/08/Air-fare-Logo-300x300.png`,
};

import { buildFragmentUrl } from "./url-query";

export const NAV = [
  { label: "Flights", href: "/flight-tickets-booking" },
  { label: "Hotels", href: "/cheap-hotel-deals" },
  { label: "Visa", href: "/visa-assistance-services" },
  { label: "Holidays", href: "/cheap-holiday-deals" },
  { label: "Bus", href: "/online-bus-ticket-booking" },
  { label: "Cruise", href: "/best-cruise-deals" },
  { label: "Cabs", href: "/cab-booking-services" },
];

export const CURRENCIES = [
  { code: "INR", flag: cloudinaryImageUrl("https://flagcdn.com/w40/in.png") },
  { code: "USD", flag: cloudinaryImageUrl("https://flagcdn.com/w40/us.png") },
  { code: "AED", flag: cloudinaryImageUrl("https://flagcdn.com/w40/ae.png") },
  { code: "EUR", flag: cloudinaryImageUrl("https://flagcdn.com/w40/eu.png") },
];

export const SERVICES = [
  { label: "Academy", href: buildFragmentUrl("/form-page", { service: "Academy" }), icon: "🎓" },
  { label: "Study Abroad", href: buildFragmentUrl("/form-page", { service: "Study Abroad" }), icon: "🌍" },
  { label: "Umrah", href: buildFragmentUrl("/form-page", { service: "Umrah" }), icon: "🕋" },
  { label: "Passport", href: buildFragmentUrl("/form-page", { service: "Passport" }), icon: "🛂" },
  { label: "Charters", href: buildFragmentUrl("/form-page", { service: "Charters" }), icon: "🛩️" },
  { label: "Cargo", href: buildFragmentUrl("/form-page", { service: "Cargo" }), icon: "📦" },
  { label: "MICE", href: buildFragmentUrl("/form-page", { service: "MICE" }), icon: "🏢" },
  { label: "Corporate", href: buildFragmentUrl("/form-page", { service: "Corporate" }), icon: "💼" },
  { label: "Forex", href: "/forex", icon: "💱" },
];

export const WHY_CHOOSE = [
  {
    title: "Easy Book",
    text: "Booking your trip with Airfare Travel is quick, simple, and hassle-free. Airfare Travel ensures a smooth booking experience from start to finish.",
    icon: `${MEDIA}/2024/08/flight-booking-1.png`,
  },
  {
    title: "Lowest Price",
    text: "We offer affordable travel rates every day. Our exclusive partnerships allow us to offer you exclusive deals every day.",
    icon: `${MEDIA}/2024/08/low-price-1.png`,
  },
  {
    title: "Deals you can't miss",
    text: "Discover unbeatable flight deals and exclusive travel offers at Airfare Travel. Book with confidence!",
    icon: `${MEDIA}/2024/08/best-deal-1.png`,
  },
  {
    title: "24/7 Support",
    text: "Our travel experts are available 24/7 to assist with bookings, flight changes, cancellations, and travel inquiries.",
    icon: `${MEDIA}/2024/08/support.png`,
  },
];

export const STEPS = [
  { title: "Plan Your Travel", text: "Check Your Wish List & Plan Your Next Trip with a Loved One OR Family." },
  { title: "List Your Points of Interest", text: "Choose your preferred travel dates and destination(s)." },
  { title: "Compare & Book", text: "For the best flight deals and prices, always shop around and book approximately six weeks in advance." },
  { title: "Travel Smoothly", text: "Keep your friends close, but keep your booking information and other important documents even closer so that you can travel comfortably." },
];

export const FOOTER = {
  registered: {
    title: "Registered Address",
    address: "Premia Homes, Sunny Enclave, Sector 125, Fatteullapur, Kharar, SAS Nagar, Punjab – 140301",
    phones: [
      // { label: "(888) 765-2880 (For International)", href: "tel:(888)765-2880" },
      { label: "+91 9888468761 (For Domestic)", href: "tel:+919888468761" },
    ],
    email: "infoairfaretravels10@gmail.com",
  },
  branch: {
    title: "Branch Address",
    address: "203 Continental Tower, Sector 74, Industrial Area, Phase-8B, Mohali, Punjab 160055",
    phones: [{ label: "+91 8872150361 (For Domestic)", href: "tel:+918872150361" }],
    email: "info@airfaretravelinfo.com",
  },
  explore: [
    { label: "Vacations", href: "/cheap-holiday-deals" },
    { label: "Bus Travel", href: "/online-bus-ticket-booking" },
    { label: "Cruises", href: "/best-cruise-deals" },
    { label: "Destinations", href: "/cheap-holiday-deals" },
  ],
  company: [
    { label: "Travelling", href: "/visa-assistance-services" },
    { label: "About Us", href: "/about-us" },
    { label: "Contact", href: "/contactus" },
    { label: "Blogs", href: "/blogs" },
  ],
  help: [
    { label: "Contact Us", href: "/contactus" },
    { label: "Terms & Conditions", href: "/term-condition" },
    { label: "Privacy Policy", href: "/privacy-policy" },
    { label: "Refund & Cancellation", href: "/cancellation-and-refunds" },
  ],
  social: [
    { label: "Facebook", href: "http://facebook.com/airfaretravels/" },
    { label: "Instagram", href: "https://www.instagram.com/airfaretravels" },
    { label: "LinkedIn", href: "https://www.linkedin.com/company/airfare-travels/" },
  ],
};
