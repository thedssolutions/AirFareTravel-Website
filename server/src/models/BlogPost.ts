import { Schema, model, models, type Model } from "mongoose";

export const BLOG_CATEGORIES = [
  "FLIGHTS",
  "BUSES",
  "HOLIDAYS",
  "CITY_BREAKS",
  "CRUISES",
  "VISA",
  "TRAVEL_TIPS",
  "NEWS",
] as const;
export const BLOG_TEMPLATES = ["CLASSIC", "MAGAZINE", "MODERN_TRAVEL", "MINIMAL", "CUSTOM"] as const;
export type BlogStatus = "DRAFT" | "PUBLISHED";
export type BlogVisibility = "VISIBLE" | "HIDDEN";

export interface BlogPostRecord {
  title: string;
  slug: string;
  excerpt: string;
  category: (typeof BLOG_CATEGORIES)[number];
  tags: string[];
  authorName: string;
  status: BlogStatus;
  visibility: BlogVisibility;
  isFeatured: boolean;
  commentsEnabled: boolean;
  publishDate: string;
  featuredImage: string;
  galleryImages: string[];
  template: (typeof BLOG_TEMPLATES)[number];
  content: string;
  blocks: unknown[];
  layout: Record<string, unknown>;
  seo: Record<string, unknown>;
  createdBy: Schema.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const blogPostSchema = new Schema<BlogPostRecord>(
  {
    title: { type: String, required: true, trim: true, maxlength: 180 },
    slug: { type: String, required: true, trim: true, lowercase: true, maxlength: 180 },
    excerpt: { type: String, required: true, trim: true, maxlength: 1000 },
    category: { type: String, enum: BLOG_CATEGORIES, required: true },
    tags: { type: [String], default: [], validate: (items: string[]) => items.length <= 30 },
    authorName: { type: String, required: true, trim: true, maxlength: 100 },
    status: { type: String, enum: ["DRAFT", "PUBLISHED"], required: true, index: true },
    visibility: { type: String, enum: ["VISIBLE", "HIDDEN"], required: true, index: true },
    isFeatured: { type: Boolean, default: false },
    commentsEnabled: { type: Boolean, default: false },
    publishDate: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
    featuredImage: { type: String, trim: true, maxlength: 2000, default: "" },
    galleryImages: { type: [String], default: [], validate: (items: string[]) => items.length <= 30 },
    template: { type: String, enum: BLOG_TEMPLATES, required: true },
    content: { type: String, trim: true, maxlength: 50000, default: "" },
    blocks: { type: [Schema.Types.Mixed], default: [], validate: (items: unknown[]) => items.length <= 200 },
    layout: { type: Schema.Types.Mixed, required: true },
    seo: { type: Schema.Types.Mixed, required: true },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true, versionKey: false, strict: "throw" },
);

blogPostSchema.index({ slug: 1 }, { unique: true });
blogPostSchema.index({ status: 1, visibility: 1, publishDate: -1 });

export const BlogPost: Model<BlogPostRecord> =
  (models.BlogPost as Model<BlogPostRecord> | undefined) ??
  model<BlogPostRecord>("BlogPost", blogPostSchema);
