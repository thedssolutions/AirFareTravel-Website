import type { MarkupSetting } from "@/lib/pricing/markup";

export type PublishStatus = "DRAFT" | "PUBLISHED";
export type ProductStatus = "ACTIVE" | "INACTIVE" | "DRAFT";
export type ProductAvailability = "IN_STOCK" | "LIMITED" | "OUT_OF_STOCK" | "ON_REQUEST";

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface ProductCategory {
  id: string;
  name: string;
  slug: string;
  /** null = inherit the global markup. */
  markup: MarkupSetting | null;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  description: string;
  categoryId: string;
  /** Original tax-inclusive price. Never overwritten by markup. */
  basePrice: number;
  /** null = inherit category or global markup. */
  markup: MarkupSetting | null;
  availability: ProductAvailability;
  status: ProductStatus;
  isFeatured: boolean;
  imageUrls: string[];
  updatedAt: string;
}

export interface ProductListQuery {
  page: number;
  pageSize: number;
  search?: string;
  categoryId?: string;
  status?: ProductStatus;
  minPrice?: number;
  maxPrice?: number;
}

export type ProductInput = Omit<Product, "id" | "updatedAt">;

export interface PricingSettings {
  globalMarkup: MarkupSetting;
}

export interface MediaAsset {
  id: string;
  name: string;
  url: string;
  mimeType: string;
  sizeBytes: number;
  createdAt: string;
}

export interface LinkItem {
  id: string;
  label: string;
  url: string;
  enabled: boolean;
}

export interface NavMenuItem extends LinkItem {
  /** Dropdown children. Only one level of nesting is supported. */
  children: LinkItem[];
}

/** Social links reuse the generic link shape; `label` holds the platform name. */
export type SocialLink = LinkItem;

export interface ContentButton {
  label: string;
  url: string;
}

export interface ContentCard {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  linkUrl: string;
}

/** Shared content block used by homepage sections and by managed pages. */
export interface ContentSection {
  id: string;
  type: string;
  title: string;
  subtitle: string;
  description: string;
  imageUrl: string;
  backgroundImageUrl: string;
  buttons: ContentButton[];
  cards: ContentCard[];
  enabled: boolean;
}

export interface HomepageSection extends ContentSection {
  type: HomepageSectionType;
  order: number;
}

export type HomepageSectionType =
  | "HERO_BANNER"
  | "FLIGHT_SEARCH"
  | "TRAVEL_SERVICES"
  | "POPULAR_DESTINATIONS"
  | "HOLIDAY_PACKAGES"
  | "FEATURED_FLIGHTS"
  | "HOTEL_PROMOTIONS"
  | "WHY_CHOOSE_US"
  | "TESTIMONIALS"
  | "PROMOTIONAL_BANNERS"
  | "BLOGS"
  | "NEWSLETTER"
  | "CUSTOM";

export interface HomepageDocument {
  status: PublishStatus;
  sections: HomepageSection[];
  updatedAt: string | null;
}

export type TravelAdCategory = "HOTELS" | "FLIGHTS" | "BUS" | "CRUISE";

export interface TravelAd {
  id: string;
  category: TravelAdCategory;
  eyebrow: string;
  title: string;
  description: string;
  imageUrl: string;
  buttonLabel: string;
  linkUrl: string;
  enabled: boolean;
}

export interface AdsSettings {
  enabled: boolean;
  autoRotate: boolean;
  intervalSeconds: number;
  items: TravelAd[];
  status: PublishStatus;
  updatedAt: string | null;
}

export interface HeaderSettings {
  logoUrl: string;
  logoAlt: string;
  navItems: NavMenuItem[];
  ctaButton: LinkItem;
  paymentButton: LinkItem;
  announcementBar: { enabled: boolean; text: string; linkLabel: string; linkUrl: string };
  iataBar: { enabled: boolean; text: string };
  phone: string;
  email: string;
  socialLinks: SocialLink[];
  stickyHeader: boolean;
  visible: boolean;
  status: PublishStatus;
}

export interface FooterColumn {
  id: string;
  title: string;
  enabled: boolean;
  links: LinkItem[];
}

export interface FooterSettings {
  logoUrl: string;
  description: string;
  address: string;
  phone: string;
  email: string;
  copyrightText: string;
  paymentIconUrls: string[];
  newsletter: { enabled: boolean; title: string; description: string };
  socialLinks: SocialLink[];
  columns: FooterColumn[];
  status: PublishStatus;
}

export type ManagedPageKind = "TRAVEL" | "HELP" | "FLIGHT" | "BUS";

export interface PromotionalOffer {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  linkUrl: string;
  enabled: boolean;
}

export interface TravelProvider {
  id: string;
  name: string;
  logoUrl: string;
  description: string;
}

export interface TravelPageExtras {
  searchFormVisible: boolean;
  promotionalOffers: PromotionalOffer[];
  /** Featured destinations (flights) or routes (buses), one per line in the editor. */
  featuredItems: string[];
  providers: TravelProvider[];
}

export interface ManagedPage {
  id: string;
  /** Registry key, e.g. "flights" or "contact-us". Fixed per page. */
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
  status: PublishStatus;
  sections: ContentSection[];
  /** Rich text body used by help-centre pages. Plain text until a rich text editor is approved. */
  bodyHtml: string;
  extras: TravelPageExtras | null;
  updatedAt: string | null;
}

export interface ContentRevision {
  id: string;
  entityType: string;
  entityId: string;
  summary: string;
  createdBy: string;
  createdAt: string;
}

export interface SeoGlobalSettings {
  siteTitleSuffix: string;
  defaultDescription: string;
  defaultOgImageUrl: string;
}
