import type { Metadata } from "next";
import { SITE } from "./data";
import { getPublishedContent } from "./public-content";

export function pageMeta(title: string, description: string, path: string, opts?: { noindex?: boolean }): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path, siteName: SITE.name, type: "website" },
    twitter: { card: "summary_large_image", title, description },
    robots: opts?.noindex ? { index: false, follow: true } : undefined,
  };
}

type PublishedPageSeo = {
  url: string;
  title: string;
  description: string;
  canonicalUrl: string;
  index: boolean;
  follow: boolean;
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
};

function normalizedPath(value: string): string {
  let path = value;
  if (/^https?:\/\//i.test(value)) {
    try {
      path = new URL(value).pathname;
    } catch {
      return "";
    }
  }
  const normalized = `/${path.split("/").filter(Boolean).join("/")}`;
  return normalized === "/" ? normalized : normalized.toLowerCase();
}

function findPageSeo(pages: PublishedPageSeo[] | null, path: string): PublishedPageSeo | undefined {
  if (!pages) return undefined;
  const target = normalizedPath(path);
  const exact = pages.find((page) => normalizedPath(page.url) === target);
  if (exact) return exact;
  return pages
    .filter((page) => page.url.endsWith("/*") && target.startsWith(normalizedPath(page.url.slice(0, -2)) + "/"))
    .sort((a, b) => b.url.length - a.url.length)[0];
}

function customMetaValues(value: string): Record<string, string> {
  const result: Record<string, string> = {};
  for (const line of value.split(/\r?\n/)) {
    const [namePart, contentPart] = line.split("|").map((part) => part.trim());
    const name = namePart?.match(/^name\s*=\s*(.+)$/i)?.[1]?.trim();
    const content = contentPart?.match(/^content\s*=\s*(.+)$/i)?.[1]?.trim();
    if (name && content && !["description", "robots", "viewport"].includes(name.toLowerCase())) {
      result[name] = content;
    }
  }
  return result;
}

function absoluteUrl(value: string, fallbackPath: string): string {
  try {
    const url = new URL(value || fallbackPath, SITE.url);
    if (url.protocol === "http:" || url.protocol === "https:") return url.toString();
  } catch {
    // Use the current page URL when an optional SEO URL is malformed.
  }
  return new URL(fallbackPath, SITE.url).toString();
}

export async function pageMetaForPath(
  title: string,
  description: string,
  path: string,
  opts?: { noindex?: boolean },
): Promise<Metadata> {
  const [pages, globalSeo] = await Promise.all([
    getPublishedContent<PublishedPageSeo[]>("seo-pages"),
    getPublishedContent<{ defaultOgImageUrl: string }>("seo"),
  ]);
  const page = findPageSeo(pages, path);
  const base = pageMeta(title, description, path, opts);
  if (!page) return base;

  const resolvedTitle = page.title.trim() || title;
  const resolvedDescription = page.description.trim() || description;
  const canonical = absoluteUrl(page.canonicalUrl.trim(), path);
  const ogTitle = page.ogTitle.trim() || resolvedTitle;
  const ogDescription = page.ogDescription.trim() || resolvedDescription;
  const ogImageValue = page.ogImage.trim() || globalSeo?.defaultOgImageUrl?.trim() || "";
  const ogImage = ogImageValue ? absoluteUrl(ogImageValue, path) : "";
  const twitterTitle = page.twitterTitle.trim() || ogTitle;
  const twitterDescription = page.twitterDescription.trim() || ogDescription;
  const twitterImageValue = page.twitterImage.trim() || ogImageValue;
  const twitterImage = twitterImageValue ? absoluteUrl(twitterImageValue, path) : "";
  const customMeta = customMetaValues(page.customMetaTags);

  return {
    ...base,
    title: page.title.trim() ? { absolute: page.title.trim() } : base.title,
    description: resolvedDescription,
    alternates: { canonical },
    robots: `${page.index && !opts?.noindex ? "index" : "noindex"}, ${page.follow ? "follow" : "nofollow"}${page.customRobotsDirectives.trim() ? `, ${page.customRobotsDirectives.trim()}` : ""}`,
    openGraph: {
      siteName: SITE.name,
      type: page.ogType === "article" ? "article" : "website",
      title: ogTitle,
      description: ogDescription,
      url: canonical,
      ...(ogImage ? { images: [{ url: ogImage, alt: page.ogImageAlt.trim() || ogTitle }] } : {}),
    },
    twitter: {
      card: page.twitterCard,
      title: twitterTitle,
      description: twitterDescription,
      ...(twitterImage ? { images: [twitterImage] } : {}),
    },
    ...(Object.keys(customMeta).length ? { other: customMeta } : {}),
  };
}
