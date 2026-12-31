import type { MetadataRoute } from "next";
import { BLOG_POSTS, PACKAGES } from "@/lib/content";
import { SITE } from "@/lib/data";
import { destinationTabs } from "@/data/home-content";
import { getPublishedContent, listPublishedBlogs } from "@/lib/public-content";

type SitemapFrequency = "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
type SitemapSettings = {
  enabled: boolean;
  urls: Array<{
    url: string;
    lastModified: string;
    frequency: SitemapFrequency;
    priority: number;
    included: boolean;
    categoryId: string;
  }>;
  categories: Array<{ id: string; enabled: boolean }>;
  excludedUrls: string;
  excludedPatterns: string[];
};
type PageIndexSetting = { url: string; index: boolean };

const STATIC = ["", "/flight-tickets-booking", "/cheap-hotel-deals", "/visa-assistance-services", "/cheap-holiday-deals", "/best-cruise-deals", "/online-bus-ticket-booking", "/cab-booking-services", "/about-us", "/contact-us", "/blogs", "/forex", "/get-a-quote", "/term-condition", "/privacy-policy"];
const allowedFrequencies = new Set<SitemapFrequency>(["always", "hourly", "daily", "weekly", "monthly", "yearly", "never"]);

export const dynamic = "force-dynamic";

function matchesExclusion(url: string, exclusions: string[]): boolean {
  let pathname: string;
  try {
    pathname = new URL(url).pathname;
  } catch {
    return false;
  }
  return exclusions.some((rawPattern) => {
    const pattern = rawPattern.trim();
    if (!pattern) return false;
    let pathPattern = pattern;
    if (/^https?:\/\//i.test(pattern)) {
      try {
        pathPattern = new URL(pattern).pathname;
      } catch {
        return false;
      }
    }
    if (!pathPattern.includes("*")) return pathname === pathPattern || pathname === `${pathPattern}/`;
    const expression = new RegExp(`^${pathPattern.split("*").map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join(".*")}$`);
    return expression.test(pathname);
  });
}

function isNoIndex(url: string, pages: PageIndexSetting[] | null): boolean {
  if (!pages) return false;
  let pathname: string;
  try {
    pathname = new URL(url).pathname.replace(/\/+$/, "") || "/";
  } catch {
    return false;
  }
  return pages.some((page) => {
    if (page.index) return false;
    let pagePath = page.url;
    if (/^https?:\/\//i.test(pagePath)) {
      try {
        pagePath = new URL(pagePath).pathname;
      } catch {
        return false;
      }
    }
    if (pagePath.endsWith("/*")) {
      const prefix = pagePath.slice(0, -2).replace(/\/+$/, "");
      return pathname.startsWith(`${prefix}/`);
    }
    const normalized = pagePath.replace(/\/+$/, "") || "/";
    return pathname === normalized;
  });
}

function toSitemapEntry(
  url: string,
  options?: { lastModified?: string; frequency?: SitemapFrequency; priority?: number },
): MetadataRoute.Sitemap[number] | null {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:" || parsed.origin !== new URL(SITE.url).origin || parsed.search || parsed.hash) return null;
    const lastModified = options?.lastModified && /^\d{4}-\d{2}-\d{2}$/.test(options.lastModified)
      ? new Date(`${options.lastModified}T00:00:00.000Z`)
      : undefined;
    return {
      url: parsed.toString(),
      ...(lastModified && !Number.isNaN(lastModified.valueOf()) ? { lastModified } : {}),
      ...(options?.frequency && allowedFrequencies.has(options.frequency) ? { changeFrequency: options.frequency } : {}),
      ...(Number.isFinite(options?.priority) && (options?.priority ?? -1) >= 0 && (options?.priority ?? 2) <= 1 ? { priority: options?.priority } : {}),
    };
  } catch {
    return null;
  }
}

function defaultSitemapUrls(blogSlugs: string[]): MetadataRoute.Sitemap {
  return [
    ...STATIC.map((path) => ({ url: `${SITE.url}${path}` })),
    ...blogSlugs.map((slug) => ({ url: `${SITE.url}/blogs/${slug}` })),
    ...PACKAGES.map((pkg) => ({ url: `${SITE.url}/cheap-holiday-deals/${pkg.slug}` })),
    ...destinationTabs.flatMap((tab) => tab.items).map((destination) => ({
      url: `${SITE.url}/destinations/${destination.slug}`,
    })),
  ];
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [settings, publishedBlogs, pageSeo] = await Promise.all([
    getPublishedContent<SitemapSettings>("seo-sitemap"),
    listPublishedBlogs(),
    getPublishedContent<PageIndexSetting[]>("seo-pages"),
  ]);
  const blogSlugs = publishedBlogs
    ? publishedBlogs.filter((blog) => !blog.seo.noIndex).map((blog) => blog.slug)
    : BLOG_POSTS.filter((post) => !post.sample).map((post) => post.slug);

  if (!settings) return defaultSitemapUrls(blogSlugs).filter((entry) => !isNoIndex(entry.url, pageSeo));
  if (!settings.enabled) return [];

  const enabledCategories = new Set(settings.categories.filter((category) => category.enabled).map((category) => category.id));
  const exclusions = [...settings.excludedUrls.split(/\r?\n/), ...settings.excludedPatterns];
  const configured = settings.urls
    .filter((entry) => entry.included && enabledCategories.has(entry.categoryId) && !matchesExclusion(entry.url, exclusions) && !isNoIndex(entry.url, pageSeo))
    .map((entry) => toSitemapEntry(entry.url, {
      lastModified: entry.lastModified,
      frequency: entry.frequency,
      priority: entry.priority,
    }))
    .filter((entry): entry is MetadataRoute.Sitemap[number] => entry !== null);
  const dynamicEntries = [
    ...blogSlugs.map((slug) => ({ url: `${SITE.url}/blogs/${slug}`, categoryId: "blogPosts" })),
    ...PACKAGES.map((pkg) => ({ url: `${SITE.url}/cheap-holiday-deals/${pkg.slug}`, categoryId: "dynamicCmsPages" })),
    ...destinationTabs.flatMap((tab) => tab.items).map((destination) => ({
      url: `${SITE.url}/destinations/${destination.slug}`,
      categoryId: "dynamicCmsPages",
    })),
  ]
    .filter((entry) => enabledCategories.has(entry.categoryId) && !matchesExclusion(entry.url, exclusions) && !isNoIndex(entry.url, pageSeo))
    .map((entry) => toSitemapEntry(entry.url, { frequency: "weekly", priority: 0.7 }))
    .filter((entry): entry is MetadataRoute.Sitemap[number] => entry !== null);

  const unique = new Map<string, MetadataRoute.Sitemap[number]>();
  for (const entry of [...configured, ...dynamicEntries]) {
    if (!unique.has(entry.url)) unique.set(entry.url, entry);
  }
  return [...unique.values()];
}
