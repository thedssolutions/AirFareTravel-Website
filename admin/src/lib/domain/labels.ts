/** Option lists for the blog, customer and order forms and filters. */

export interface Option<T extends string> {
  value: T;
  label: string;
}

import type { BlogCategory, BlogStatus, BlogTemplate, BlogVisibility, BlockType, InfoTone } from "./blog";
import type { CustomerStatus } from "./customer";
import type { OrderCategory, OrderStatus, PaymentMethod, PaymentStatus } from "./order";

export const BLOG_STATUS_OPTIONS: Option<BlogStatus>[] = [
  { value: "DRAFT", label: "Draft" },
  { value: "PUBLISHED", label: "Published" },
];

export const BLOG_VISIBILITY_OPTIONS: Option<BlogVisibility>[] = [
  { value: "VISIBLE", label: "Visible" },
  { value: "HIDDEN", label: "Hidden" },
];

export const BLOG_CATEGORY_OPTIONS: Option<BlogCategory>[] = [
  { value: "FLIGHTS", label: "Flights" },
  { value: "BUSES", label: "Bus travel" },
  { value: "HOLIDAYS", label: "Holidays" },
  { value: "CITY_BREAKS", label: "City breaks" },
  { value: "CRUISES", label: "Cruises" },
  { value: "VISA", label: "Visa" },
  { value: "TRAVEL_TIPS", label: "Travel tips" },
  { value: "NEWS", label: "News" },
];

export const BLOG_TEMPLATE_OPTIONS: Option<BlogTemplate>[] = [
  { value: "CLASSIC", label: "Classic" },
  { value: "MAGAZINE", label: "Magazine" },
  { value: "MODERN_TRAVEL", label: "Modern Travel" },
  { value: "MINIMAL", label: "Minimal" },
  { value: "CUSTOM", label: "Custom Builder" },
];

export const BLOCK_TYPE_OPTIONS: Option<BlockType>[] = [
  { value: "HEADING", label: "Heading" },
  { value: "PARAGRAPH", label: "Paragraph" },
  { value: "IMAGE", label: "Image" },
  { value: "GALLERY", label: "Image gallery" },
  { value: "QUOTE", label: "Quote" },
  { value: "BULLET_LIST", label: "Bullet list" },
  { value: "NUMBERED_LIST", label: "Numbered list" },
  { value: "VIDEO", label: "Video placeholder" },
  { value: "CTA", label: "CTA button" },
  { value: "INFO_BOX", label: "Information box" },
  { value: "DIVIDER", label: "Divider" },
  { value: "SPACER", label: "Spacer" },
];

export const INFO_TONE_OPTIONS: Option<InfoTone>[] = [
  { value: "INFO", label: "Information" },
  { value: "TIP", label: "Tip" },
  { value: "WARNING", label: "Warning" },
];

export const CUSTOMER_STATUS_OPTIONS: Option<CustomerStatus>[] = [
  { value: "ACTIVE", label: "Active" },
  { value: "INACTIVE", label: "Inactive" },
  { value: "BLOCKED", label: "Blocked" },
];

export const ORDER_STATUS_OPTIONS: Option<OrderStatus>[] = [
  { value: "PENDING", label: "Pending" },
  { value: "CONFIRMED", label: "Confirmed" },
  { value: "PROCESSING", label: "Processing" },
  { value: "COMPLETED", label: "Completed" },
  { value: "CANCELLED", label: "Cancelled" },
];

export const PAYMENT_STATUS_OPTIONS: Option<PaymentStatus>[] = [
  { value: "UNPAID", label: "Unpaid" },
  { value: "PARTIALLY_PAID", label: "Partially paid" },
  { value: "PAID", label: "Paid" },
  { value: "REFUNDED", label: "Refunded" },
];

export const PAYMENT_METHOD_OPTIONS: Option<PaymentMethod>[] = [
  { value: "CARD", label: "Card (recorded only)" },
  { value: "UPI", label: "UPI (recorded only)" },
  { value: "NET_BANKING", label: "Net banking (recorded only)" },
  { value: "BANK_TRANSFER", label: "Bank transfer" },
  { value: "CASH", label: "Cash" },
];

export const ORDER_CATEGORY_OPTIONS: Option<OrderCategory>[] = [
  { value: "FLIGHT", label: "Flight" },
  { value: "BUS", label: "Bus" },
  { value: "HOLIDAY", label: "Holiday package" },
  { value: "CITY_BREAK", label: "City break" },
  { value: "CRUISE", label: "Cruise" },
  { value: "VISA", label: "Visa service" },
  { value: "HOTEL", label: "Hotel" },
];
