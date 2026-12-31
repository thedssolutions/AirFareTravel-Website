import { MANAGED_PAGE_DEFINITIONS } from "./page-registry";

export type SeoPageType = "Homepage" | "Service" | "Destination" | "Company" | "Blog" | "Legal";

export interface PageSeoRecord {
  id: string;
  name: string;
  url: string;
  type: SeoPageType;
  title: string;
  description: string;
  focusKeyword: string;
  secondaryKeywords: string;
  canonicalUrl: string;
  index: boolean;
  follow: boolean;
  breadcrumbTitle: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  ogImageAlt: string;
  ogType: "website" | "article" | "product";
  twitterTitle: string;
  twitterDescription: string;
  twitterImage: string;
  twitterCard: "summary" | "summary_large_image";
  customMetaTags: string;
  customRobotsDirectives: string;
  customJsonLd: string;
  structuredDataOptions: string[];
  updatedAt: string;
}

export type SitemapFrequency = "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
export type SeoSitemapUrl = {
  id: string;
  url: string;
  lastModified: string;
  frequency: SitemapFrequency;
  priority: number;
  included: boolean;
  categoryId: string;
};
export type SeoSitemapCategory = { id: string; label: string; enabled: boolean };
export type SeoSitemapSettings = {
  urls: SeoSitemapUrl[];
  categories: SeoSitemapCategory[];
  enabled: boolean;
  excludedUrls: string;
  excludedPatterns: string[];
  generatedAt: string;
};

const sitemapHost = "https://www.airfaretravelinfo.com";
const sitemapEntries: Array<[string, string, string]> = [
  ["home", "/", "pages"],
  ["flight-tickets-booking", "/flight-tickets-booking", "services"],
  ["cheap-hotel-deals", "/cheap-hotel-deals", "services"],
  ["visa-assistance-services", "/visa-assistance-services", "services"],
  ["cheap-holiday-deals", "/cheap-holiday-deals", "services"],
  ["best-cruise-deals", "/best-cruise-deals", "services"],
  ["online-bus-ticket-booking", "/online-bus-ticket-booking", "services"],
  ["cab-booking-services", "/cab-booking-services", "services"],
  ["about-us", "/about-us", "pages"],
  ["contact-us", "/contact-us", "pages"],
  ["blogs", "/blogs", "blogPosts"],
  ["forex", "/forex", "services"],
  ["get-a-quote", "/get-a-quote", "pages"],
  ["terms", "/term-condition", "pages"],
  ["privacy", "/privacy-policy", "pages"],
];

export const DEFAULT_SEO_SITEMAP: SeoSitemapSettings = {
  urls: sitemapEntries.map(([id, path, categoryId]) => ({
    id,
    url: `${sitemapHost}${path}`,
    lastModified: "",
    frequency: categoryId === "services" || categoryId === "blogPosts" ? "weekly" : "monthly",
    priority: path === "/" ? 1 : categoryId === "services" ? 0.8 : 0.6,
    included: true,
    categoryId,
  })),
  categories: [
    { id: "pages", label: "Pages", enabled: true },
    { id: "services", label: "Services", enabled: true },
    { id: "blogPosts", label: "Blog posts", enabled: true },
    { id: "dynamicCmsPages", label: "Dynamic CMS pages", enabled: true },
    { id: "industries", label: "Industries", enabled: false },
    { id: "portfolio", label: "Portfolio", enabled: false },
    { id: "categories", label: "Categories", enabled: false },
  ],
  enabled: true,
  excludedUrls: "",
  excludedPatterns: ["/my-account/*", "/api/*"],
  generatedAt: "",
};

const typesByKey: Record<string, SeoPageType> = {
  "flight-tickets-booking": "Service",
  "cheap-hotel-deals": "Service",
  "online-bus-ticket-booking": "Service",
  cruises: "Service",
  holidays: "Service",
  destinations: "Destination",
  visa: "Service",
  "about-us": "Company",
  blogs: "Blog",
  "contact-us": "Company",
  terms: "Legal",
  privacy: "Legal",
  forex: "Service",
  "cab-booking-services": "Service",
  "get-a-quote": "Company",
};

const publicPathsByKey: Record<string, string> = {
  cruises: "/best-cruise-deals",
  holidays: "/cheap-holiday-deals",
  destinations: "/destinations/*",
  visa: "/visa-assistance-services",
  "contact-us": "/contact-us",
  terms: "/term-condition",
  privacy: "/privacy-policy",
};

function makeDefaultPage(name: string, id: string, url: string, type: SeoPageType): PageSeoRecord {
  return {
    id,
    name,
    url,
    type,
    title: "",
    description: "",
    focusKeyword: "",
    secondaryKeywords: "",
    canonicalUrl: "",
    index: true,
    follow: true,
    breadcrumbTitle: name,
    ogTitle: "",
    ogDescription: "",
    ogImage: "",
    ogImageAlt: "",
    ogType: "website",
    twitterTitle: "",
    twitterDescription: "",
    twitterImage: "",
    twitterCard: "summary_large_image",
    customMetaTags: "",
    customRobotsDirectives: "",
    customJsonLd: "",
    structuredDataOptions: [],
    updatedAt: new Date().toISOString().slice(0, 10),
  };
}

const editablePageKeys = new Set([
  "flight-tickets-booking",
  "cheap-hotel-deals",
  "online-bus-ticket-booking",
  "cruises",
  "holidays",
  "destinations",
  "visa",
  "about-us",
  "blogs",
  "contact-us",
  "terms",
  "privacy",
]);

export const DEFAULT_SEO_PAGES: PageSeoRecord[] = [
  makeDefaultPage("Home", "home", "/", "Homepage"),
  ...MANAGED_PAGE_DEFINITIONS
    .filter((page) => editablePageKeys.has(page.key))
    .map((page) => makeDefaultPage(
      page.title,
      page.key,
      publicPathsByKey[page.key] ?? page.publicPath,
      typesByKey[page.key] ?? "Service",
    )),
  makeDefaultPage("Holiday package details", "holiday-package-template", "/cheap-holiday-deals/*", "Destination"),
  makeDefaultPage("Forex services", "forex", "/forex", "Service"),
  makeDefaultPage("Cab booking services", "cab-booking-services", "/cab-booking-services", "Service"),
  makeDefaultPage("Get a quote", "get-a-quote", "/get-a-quote", "Company"),
];

export function scorePageSeo(page: PageSeoRecord, allPages: PageSeoRecord[]) {
  const keyword = page.focusKeyword.trim().toLowerCase();
  const checks = [
    { label: "SEO title is present", passed: Boolean(page.title.trim()) },
    { label: "Title is within 30–60 characters", passed: page.title.length >= 30 && page.title.length <= 60 },
    { label: "Meta description is present", passed: Boolean(page.description.trim()) },
    { label: "Description is within 120–160 characters", passed: page.description.length >= 120 && page.description.length <= 160 },
    { label: "Focus keyword is set", passed: Boolean(keyword) },
    { label: "Keyword appears in title", passed: Boolean(keyword) && page.title.toLowerCase().includes(keyword) },
    { label: "Keyword appears in description", passed: Boolean(keyword) && page.description.toLowerCase().includes(keyword) },
    { label: "Keyword appears in URL", passed: Boolean(keyword) && page.url.toLowerCase().includes(keyword.replaceAll(" ", "-")) },
    { label: "Canonical URL is set", passed: Boolean(page.canonicalUrl.trim()) },
    { label: "Page is indexable", passed: page.index },
    { label: "Title is unique", passed: !allPages.some((other) => other.id !== page.id && other.title.trim() === page.title.trim()) },
    { label: "Description is unique", passed: !allPages.some((other) => other.id !== page.id && other.description.trim() === page.description.trim()) },
    { label: "Social image has alt text", passed: Boolean(page.ogImage.trim()) && Boolean(page.ogImageAlt.trim()) },
  ];
  const passed = checks.filter((check) => check.passed).length;
  return { checks, passed, score: Math.round((passed / checks.length) * 100) };
}

export function resolvePageSeo(page: PageSeoRecord, defaults: { titleSuffix: string; description: string; ogImage: string; siteUrl: string }) {
  const previewUrl = page.url.replace(/\/\*$/, "/example");
  const canonical = page.canonicalUrl.trim() || new URL(previewUrl, defaults.siteUrl).toString();
  return {
    title: page.title.trim() || `${page.name} ${defaults.titleSuffix}`.trim(),
    description: page.description.trim() || defaults.description,
    canonical,
    ogTitle: page.ogTitle.trim() || page.title.trim() || `${page.name} ${defaults.titleSuffix}`.trim(),
    ogDescription: page.ogDescription.trim() || page.description.trim() || defaults.description,
    ogImage: page.ogImage.trim() || defaults.ogImage,
    ogType: page.ogType,
    twitterCard: page.twitterCard,
    customMetaTags: page.customMetaTags,
    customRobotsDirectives: page.customRobotsDirectives,
    customJsonLd: page.customJsonLd,
    structuredDataOptions: page.structuredDataOptions,
    robots: [`${page.index ? "index" : "noindex"}, ${page.follow ? "follow" : "nofollow"}`, page.customRobotsDirectives.trim()].filter(Boolean).join(", "),
  };
}
