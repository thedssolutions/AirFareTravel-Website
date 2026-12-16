/** Blog domain types. Shared by the blog service, hooks and UI so an API can replace the demo service without UI changes. */

export type BlogStatus = "DRAFT" | "PUBLISHED";
export type BlogVisibility = "VISIBLE" | "HIDDEN";
export type BlogTemplate = "CLASSIC" | "MAGAZINE" | "MODERN_TRAVEL" | "MINIMAL" | "CUSTOM";
export type BlogCategory =
  | "FLIGHTS"
  | "BUSES"
  | "HOLIDAYS"
  | "CITY_BREAKS"
  | "CRUISES"
  | "VISA"
  | "TRAVEL_TIPS"
  | "NEWS";
export type ContentWidth = "NARROW" | "STANDARD" | "WIDE";
export type Alignment = "LEFT" | "CENTER" | "RIGHT";
export type SectionSpacing = "COMPACT" | "COMFORTABLE" | "SPACIOUS";
export type ImageSize = "SMALL" | "MEDIUM" | "LARGE" | "FULL";
export type InfoTone = "INFO" | "TIP" | "WARNING";
export type SpacerHeight = "SMALL" | "MEDIUM" | "LARGE";

/** Blocks used by the Custom Builder template. */
export type BlogBlock =
  | { id: string; type: "HEADING"; level: 2 | 3; text: string; align: Alignment }
  | { id: string; type: "PARAGRAPH"; text: string }
  | { id: string; type: "IMAGE"; src: string; alt: string; caption: string; align: Alignment; size: ImageSize }
  | { id: string; type: "GALLERY"; images: { src: string; alt: string }[]; columns: 2 | 3 }
  | { id: string; type: "QUOTE"; text: string; author: string }
  | { id: string; type: "BULLET_LIST"; items: string[] }
  | { id: string; type: "NUMBERED_LIST"; items: string[] }
  | { id: string; type: "VIDEO"; url: string; caption: string }
  | { id: string; type: "CTA"; label: string; url: string }
  | { id: string; type: "INFO_BOX"; title: string; text: string; tone: InfoTone }
  | { id: string; type: "DIVIDER" }
  | { id: string; type: "SPACER"; height: SpacerHeight };

export type BlockType = BlogBlock["type"];

export interface BlogLayout {
  contentWidth: ContentWidth;
  headingAlign: Alignment;
  sectionSpacing: SectionSpacing;
}

export interface BlogSeo {
  metaTitle: string;
  metaDescription: string;
  canonicalUrl: string;
  focusKeyword: string;
  noIndex: boolean;
  noFollow: boolean;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
}

export interface Blog {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  category: BlogCategory;
  tags: string[];
  authorName: string;
  status: BlogStatus;
  visibility: BlogVisibility;
  isFeatured: boolean;
  commentsEnabled: boolean;
  /** YYYY-MM-DD */
  publishDate: string;
  featuredImage: string;
  galleryImages: string[];
  template: BlogTemplate;
  /** Body text for the non-custom templates. Paragraphs are separated by blank lines. */
  content: string;
  /** Body blocks for the Custom Builder template. */
  blocks: BlogBlock[];
  layout: BlogLayout;
  seo: BlogSeo;
  /** ISO timestamp */
  updatedAt: string;
}

export type BlogInput = Omit<Blog, "id" | "updatedAt">;

export type BlogSortField = "updatedAt" | "publishDate" | "title";

export interface BlogListQuery {
  page: number;
  pageSize: number;
  search?: string;
  category?: BlogCategory;
  status?: BlogStatus;
  visibility?: BlogVisibility;
  sortBy: BlogSortField;
  sortDir: "asc" | "desc";
}
