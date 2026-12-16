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
  hasHeadingStructure: boolean;
  internalLinkCount: number;
  imagesOptimized: boolean;
  updatedAt: string;
}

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
    { label: "Heading structure is present in sample content", passed: page.hasHeadingStructure },
    { label: "Sample content includes internal links", passed: page.internalLinkCount > 0 },
    { label: "Sample images are marked optimized", passed: page.imagesOptimized },
  ];
  const passed = checks.filter((check) => check.passed).length;
  return { checks, passed, score: Math.round((passed / checks.length) * 100) };
}

export function resolvePageSeo(page: PageSeoRecord, defaults: { titleSuffix: string; description: string; ogImage: string; siteUrl: string }) {
  const canonical = page.canonicalUrl.trim() || new URL(page.url, defaults.siteUrl).toString();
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
