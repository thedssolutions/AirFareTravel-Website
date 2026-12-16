import { z } from "zod";
import { isValidSlug } from "@/lib/blog/slug";
import type { Blog, BlogBlock, BlogInput, BlogLayout, BlogSeo } from "@/lib/domain/blog";

const urlOrPath = z
  .string()
  .trim()
  .refine((value) => value === "" || /^(https?:\/\/|\/)/.test(value), "Use a full URL or a path that starts with /");

export const blogFormSchema = z
  .object({
    title: z.string().trim().min(5, "Title must be at least 5 characters").max(140, "Title must be 140 characters or fewer"),
    slug: z.string().trim().refine(isValidSlug, "Use lowercase letters, numbers and single hyphens"),
    excerpt: z.string().trim().max(300, "Excerpt must be 300 characters or fewer"),
    category: z.enum(["FLIGHTS", "BUSES", "HOLIDAYS", "CITY_BREAKS", "CRUISES", "VISA", "TRAVEL_TIPS", "NEWS"]),
    tagsText: z.string(),
    authorName: z.string().trim().min(2, "Enter an author name"),
    status: z.enum(["DRAFT", "PUBLISHED"]),
    visibility: z.enum(["VISIBLE", "HIDDEN"]),
    isFeatured: z.boolean(),
    commentsEnabled: z.boolean(),
    publishDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a publish date"),
    featuredImage: z.string().trim(),
    galleryText: z.string(),
    template: z.enum(["CLASSIC", "MAGAZINE", "MODERN_TRAVEL", "MINIMAL", "CUSTOM"]),
    content: z.string(),
    blocks: z.custom<BlogBlock[]>((value) => Array.isArray(value)),
    contentWidth: z.enum(["NARROW", "STANDARD", "WIDE"]),
    headingAlign: z.enum(["LEFT", "CENTER", "RIGHT"]),
    sectionSpacing: z.enum(["COMPACT", "COMFORTABLE", "SPACIOUS"]),
    metaTitle: z.string().trim().max(70, "Meta title should be 70 characters or fewer"),
    metaDescription: z.string().trim().max(200, "Meta description should be 200 characters or fewer"),
    canonicalUrl: urlOrPath,
    focusKeyword: z.string().trim().max(60, "Keep the focus keyword under 60 characters"),
    noIndex: z.boolean(),
    noFollow: z.boolean(),
    ogTitle: z.string().trim().max(100, "OG title should be 100 characters or fewer"),
    ogDescription: z.string().trim().max(300, "OG description should be 300 characters or fewer"),
    ogImage: urlOrPath,
  })
  .superRefine((values, ctx) => {
    if (values.status !== "PUBLISHED") return;
    if (values.featuredImage === "") {
      ctx.addIssue({ code: "custom", path: ["featuredImage"], message: "Published posts need a featured image" });
    }
    if (values.template === "CUSTOM" && values.blocks.length === 0) {
      ctx.addIssue({ code: "custom", path: ["blocks"], message: "Add at least one block before publishing" });
    }
    if (values.template !== "CUSTOM" && values.content.trim() === "") {
      ctx.addIssue({ code: "custom", path: ["content"], message: "Write the body content before publishing" });
    }
  });

export type BlogFormValues = z.infer<typeof blogFormSchema>;

export const BLOG_FORM_DEFAULTS: BlogFormValues = {
  title: "",
  slug: "",
  excerpt: "",
  category: "TRAVEL_TIPS",
  tagsText: "",
  authorName: "Editorial team",
  status: "DRAFT",
  visibility: "HIDDEN",
  isFeatured: false,
  commentsEnabled: true,
  publishDate: "2026-12-02",
  featuredImage: "",
  galleryText: "",
  template: "CLASSIC",
  content: "",
  blocks: [],
  contentWidth: "STANDARD",
  headingAlign: "LEFT",
  sectionSpacing: "COMFORTABLE",
  metaTitle: "",
  metaDescription: "",
  canonicalUrl: "",
  focusKeyword: "",
  noIndex: false,
  noFollow: false,
  ogTitle: "",
  ogDescription: "",
  ogImage: "",
};

export function toFormValues(blog: Blog): BlogFormValues {
  return {
    title: blog.title,
    slug: blog.slug,
    excerpt: blog.excerpt,
    category: blog.category,
    tagsText: blog.tags.join(", "),
    authorName: blog.authorName,
    status: blog.status,
    visibility: blog.visibility,
    isFeatured: blog.isFeatured,
    commentsEnabled: blog.commentsEnabled,
    publishDate: blog.publishDate,
    featuredImage: blog.featuredImage,
    galleryText: blog.galleryImages.join("\n"),
    template: blog.template,
    content: blog.content,
    blocks: blog.blocks,
    contentWidth: blog.layout.contentWidth,
    headingAlign: blog.layout.headingAlign,
    sectionSpacing: blog.layout.sectionSpacing,
    metaTitle: blog.seo.metaTitle,
    metaDescription: blog.seo.metaDescription,
    canonicalUrl: blog.seo.canonicalUrl,
    focusKeyword: blog.seo.focusKeyword,
    noIndex: blog.seo.noIndex,
    noFollow: blog.seo.noFollow,
    ogTitle: blog.seo.ogTitle,
    ogDescription: blog.seo.ogDescription,
    ogImage: blog.seo.ogImage,
  };
}

function toLayout(values: BlogFormValues): BlogLayout {
  return {
    contentWidth: values.contentWidth,
    headingAlign: values.headingAlign,
    sectionSpacing: values.sectionSpacing,
  };
}

function toSeo(values: BlogFormValues): BlogSeo {
  return {
    metaTitle: values.metaTitle,
    metaDescription: values.metaDescription,
    canonicalUrl: values.canonicalUrl,
    focusKeyword: values.focusKeyword,
    noIndex: values.noIndex,
    noFollow: values.noFollow,
    ogTitle: values.ogTitle,
    ogDescription: values.ogDescription,
    ogImage: values.ogImage,
  };
}

export function toBlogInput(values: BlogFormValues): BlogInput {
  return {
    title: values.title.trim(),
    slug: values.slug.trim(),
    excerpt: values.excerpt.trim(),
    category: values.category,
    tags: values.tagsText.split(",").map((tag) => tag.trim()).filter(Boolean),
    authorName: values.authorName.trim(),
    status: values.status,
    visibility: values.visibility,
    isFeatured: values.isFeatured,
    commentsEnabled: values.commentsEnabled,
    publishDate: values.publishDate,
    featuredImage: values.featuredImage.trim(),
    galleryImages: values.galleryText.split("\n").map((url) => url.trim()).filter(Boolean),
    template: values.template,
    content: values.content,
    blocks: values.blocks,
    layout: toLayout(values),
    seo: toSeo(values),
  };
}
