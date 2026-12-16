import type { BlogTemplate } from "@/lib/domain/blog";

export const BLOG_TEMPLATE_DESCRIPTIONS: Record<BlogTemplate, string> = {
  CLASSIC: "Centred article with a title, a featured image and body text. Suits guides and how-to posts.",
  MAGAZINE: "Large hero image with the title over it and a drop-cap opening. Suits features and destination stories.",
  MODERN_TRAVEL: "Bold header band with the category, rounded images and a highlight box. Suits trip diaries.",
  MINIMAL: "Plain typography with no hero image. Suits news and short updates.",
  CUSTOM: "Build the page from blocks: headings, images, galleries, lists, quotes, buttons and more.",
};
