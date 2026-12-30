import type { HomepageSectionType } from "./types";

export const HOMEPAGE_SECTION_TYPES: { value: HomepageSectionType; label: string }[] = [
  { value: "HERO_BANNER", label: "Hero banner" },
  { value: "FLIGHT_SEARCH", label: "Flight search" },
  { value: "TRAVEL_SERVICES", label: "Travel services" },
  { value: "POPULAR_DESTINATIONS", label: "Popular destinations" },
  { value: "HOLIDAY_PACKAGES", label: "Holiday packages" },
  { value: "FEATURED_FLIGHTS", label: "Featured flights" },
  { value: "HOTEL_PROMOTIONS", label: "Hotel promotions" },
  { value: "WHY_CHOOSE_US", label: "Why choose us" },
  { value: "TESTIMONIALS", label: "Testimonials" },
  { value: "PROMOTIONAL_BANNERS", label: "Promotional banners" },
  { value: "BLOGS", label: "Blogs" },
  { value: "NEWSLETTER", label: "Newsletter" },
  { value: "CUSTOM", label: "Custom section" },
];

export const PAGE_SECTION_TYPES: { value: string; label: string }[] = [
  { value: "TEXT", label: "Text block" },
  { value: "IMAGE_TEXT", label: "Image and text" },
  { value: "CARDS", label: "Cards" },
  { value: "DESTINATIONS", label: "Destinations" },
  { value: "ROUTES", label: "Routes" },
  { value: "FAQ", label: "FAQs" },
  { value: "CTA", label: "Call to action" },
];

export function labelForSectionType(options: { value: string; label: string }[], value: string): string {
  return options.find((option) => option.value === value)?.label ?? value;
}
