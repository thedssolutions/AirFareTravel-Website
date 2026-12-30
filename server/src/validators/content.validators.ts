import { z } from "zod";

export const contentKeySchema = z.string().trim().min(1).max(100)
  .regex(/^[a-z][a-z0-9:-]*$/);

export const saveContentSchema = z.object({
  value: z.unknown(),
  status: z.enum(["DRAFT", "PUBLISHED"]),
}).strict();

export const saveContentCardImageSchema = z.object({
  sectionId: z.string().trim().min(1).max(100),
  cardId: z.string().trim().min(1).max(100),
  imageUrl: z.string().trim().url().max(2000).refine((value) => /^https?:\/\//i.test(value)),
}).strict();

export const blogStatusSchema = z.enum(["DRAFT", "PUBLISHED"]);
export const blogVisibilitySchema = z.enum(["VISIBLE", "HIDDEN"]);
export const blogCategorySchema = z.enum([
  "FLIGHTS",
  "BUSES",
  "HOLIDAYS",
  "CITY_BREAKS",
  "CRUISES",
  "VISA",
  "TRAVEL_TIPS",
  "NEWS",
]);
export const blogTemplateSchema = z.enum(["CLASSIC", "MAGAZINE", "MODERN_TRAVEL", "MINIMAL", "CUSTOM"]);

const blogBlockSchema = z.record(z.string().max(40), z.unknown()).superRefine((block, context) => {
  if (typeof block.type !== "string" || typeof block.id !== "string") {
    context.addIssue({ code: "custom", message: "Every blog block requires a type and id." });
  }
});

export const blogInputSchema = z.object({
  title: z.string().trim().min(3).max(180),
  slug: z.string().trim().toLowerCase().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(180),
  excerpt: z.string().trim().min(1).max(1000),
  category: blogCategorySchema,
  tags: z.array(z.string().trim().min(1).max(50)).max(30),
  authorName: z.string().trim().min(1).max(100),
  status: blogStatusSchema,
  visibility: blogVisibilitySchema,
  isFeatured: z.boolean(),
  commentsEnabled: z.boolean(),
  publishDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  featuredImage: z.string().trim().max(2000),
  galleryImages: z.array(z.string().trim().max(2000)).max(30),
  template: blogTemplateSchema,
  content: z.string().max(50000),
  blocks: z.array(blogBlockSchema).max(200),
  layout: z.object({
    contentWidth: z.enum(["NARROW", "STANDARD", "WIDE"]),
    headingAlign: z.enum(["LEFT", "CENTER", "RIGHT"]),
    sectionSpacing: z.enum(["COMPACT", "COMFORTABLE", "SPACIOUS"]),
  }).strict(),
  seo: z.object({
    metaTitle: z.string().max(180),
    metaDescription: z.string().max(500),
    canonicalUrl: z.string().max(2000),
    focusKeyword: z.string().max(120),
    noIndex: z.boolean(),
    noFollow: z.boolean(),
    ogTitle: z.string().max(180),
    ogDescription: z.string().max(500),
    ogImage: z.string().max(2000),
  }).strict(),
}).strict();

export const blogListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  q: z.string().trim().max(120).optional(),
  category: blogCategorySchema.optional(),
  status: blogStatusSchema.optional(),
  visibility: blogVisibilitySchema.optional(),
  sortBy: z.enum(["updatedAt", "publishDate", "title"]).default("updatedAt"),
  sortDir: z.enum(["asc", "desc"]).default("desc"),
}).strict();
