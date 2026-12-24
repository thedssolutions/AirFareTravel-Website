import type { BlogPost } from "@/lib/content";
import { CONFIG } from "@/lib/config";

export type PublishedBlog = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  category: string;
  authorName: string;
  publishDate: string;
  featuredImage: string;
  content: string;
  blocks: Array<Record<string, unknown>>;
  isFeatured: boolean;
  seo: {
    metaTitle: string;
    metaDescription: string;
    canonicalUrl: string;
    noIndex: boolean;
    noFollow: boolean;
    ogTitle: string;
    ogDescription: string;
    ogImage: string;
  };
};

export type PublishedLink = { id: string; label: string; url: string; enabled: boolean };
export type PublishedHeader = {
  logoUrl: string;
  logoAlt: string;
  navItems: Array<PublishedLink & { children: PublishedLink[] }>;
  ctaButton: PublishedLink;
  announcementBar: { enabled: boolean; text: string; linkLabel: string; linkUrl: string };
  phone: string;
  visible: boolean;
  stickyHeader: boolean;
};
export type PublishedFooter = {
  logoUrl: string;
  description: string;
  address: string;
  phone: string;
  email: string;
  copyrightText: string;
  socialLinks: PublishedLink[];
  columns: Array<{ id: string; title: string; enabled: boolean; links: PublishedLink[] }>;
};
export type PublishedAdsSettings = {
  enabled: boolean;
  autoRotate: boolean;
  intervalSeconds: number;
  items: Array<{
    id: string;
    category: "HOTELS" | "FLIGHTS" | "BUS" | "CRUISE";
    eyebrow: string;
    title: string;
    description: string;
    imageUrl: string;
    buttonLabel: string;
    linkUrl: string;
    enabled: boolean;
  }>;
};

export type PublishedManagedPage = {
  key: string;
  slug: string;
  title: string;
  description: string;
  bannerImageUrl: string;
  bannerTitle: string;
  bannerSubtitle: string;
  seoTitle: string;
  seoDescription: string;
  ogImageUrl: string;
  bodyHtml: string;
  sections: Array<{
    id: string;
    type: string;
    title: string;
    subtitle: string;
    description: string;
    imageUrl: string;
    backgroundImageUrl: string;
    buttons: Array<{ label: string; url: string }>;
    cards: Array<{ id: string; title: string; description: string; imageUrl: string; linkUrl: string }>;
    enabled: boolean;
  }>;
};

async function get<T>(path: string): Promise<T | null> {
  try {
    const response = await fetch(`${CONFIG.apiBaseUrl}${path}`, { cache: "no-store" });
    if (response.status === 404) return null;
    if (!response.ok) throw new Error(`Public content API returned ${response.status} for ${path}.`);
    const body = await response.json() as { ok: boolean; data: T };
    if (!body.ok) throw new Error(`Public content API returned an invalid response for ${path}.`);
    return body.data;
  } catch (error) {
    console.error("Could not load published website content.", error);
    return null;
  }
}

export async function getPublishedContent<T>(key: string): Promise<T | null> {
  const result = await get<{ item: { value: T } }>(`/content/${encodeURIComponent(key)}`);
  return result?.item.value ?? null;
}

export async function getPublishedPage(slug: string): Promise<PublishedManagedPage | null> {
  const result = await get<{ page: PublishedManagedPage }>(`/pages/${encodeURIComponent(slug)}`);
  return result?.page ?? null;
}

export async function listPublishedBlogs(): Promise<PublishedBlog[] | null> {
  const result = await get<{ items: PublishedBlog[] }>(`/blogs?limit=100&page=1`);
  return result?.items ?? null;
}

export async function getPublishedBlog(slug: string): Promise<PublishedBlog | null> {
  const result = await get<{ item: PublishedBlog }>(`/blogs/${encodeURIComponent(slug)}`);
  return result?.item ?? null;
}

const CATEGORY_LABELS: Record<string, string> = {
  FLIGHTS: "Flights",
  BUSES: "Buses",
  HOLIDAYS: "Holidays",
  CITY_BREAKS: "City Breaks",
  CRUISES: "Cruise",
  VISA: "Visa",
  TRAVEL_TIPS: "Travel Tips",
  NEWS: "News",
};

function blockText(block: Record<string, unknown>): string {
  if (block.type === "HEADING" && typeof block.text === "string") return `## ${block.text}`;
  if (block.type === "PARAGRAPH" && typeof block.text === "string") return block.text;
  if (block.type === "QUOTE" && typeof block.text === "string") return block.text;
  if ((block.type === "BULLET_LIST" || block.type === "NUMBERED_LIST") && Array.isArray(block.items)) {
    return block.items.filter((item): item is string => typeof item === "string").join("\n");
  }
  if (block.type === "INFO_BOX" && typeof block.text === "string") return block.text;
  return "";
}

export function toPublicBlogPost(blog: PublishedBlog): BlogPost {
  const body = blog.content.split(/\n\s*\n/).map((part) => part.trim()).filter(Boolean);
  const blockBody = blog.blocks.map(blockText).filter(Boolean);
  return {
    slug: blog.slug,
    title: blog.title,
    excerpt: blog.excerpt,
    category: CATEGORY_LABELS[blog.category] ?? blog.category,
    date: blog.publishDate,
    author: blog.authorName,
    image: blog.featuredImage || "/blog-flight-tips-clouds.jpg",
    body: body.length ? body : blockBody.length ? blockBody : [blog.excerpt],
    blocks: blog.blocks,
  };
}

