import { blockPlainText } from "@/lib/blog/blocks";
import { isValidSlug, slugify } from "@/lib/blog/slug";
import type { Blog } from "@/lib/domain/blog";

export const META_TITLE_RANGE = { min: 30, max: 60 } as const;
export const META_DESCRIPTION_RANGE = { min: 120, max: 160 } as const;
export const MIN_WORD_COUNT = 300;

export interface SeoCheck {
  id: string;
  label: string;
  passed: boolean;
  hint: string;
}

export interface SeoAnalysis {
  checks: SeoCheck[];
  /** 0–100, share of checks passed */
  score: number;
  metaTitleLength: number;
  metaDescriptionLength: number;
  wordCount: number;
}

type SeoInput = Pick<Blog, "title" | "slug" | "excerpt" | "template" | "content" | "blocks" | "featuredImage" | "seo">;

export function countWords(text: string): number {
  return text.trim() === "" ? 0 : text.trim().split(/\s+/).length;
}

/** Body text the reader sees. Custom posts use their blocks; other templates use the content field. */
export function blogPlainText(blog: Pick<Blog, "template" | "content" | "blocks">): string {
  if (blog.template === "CUSTOM") return blog.blocks.map(blockPlainText).join(" ");
  return blog.content;
}

export function analyzeBlogSeo(blog: SeoInput): SeoAnalysis {
  const metaTitle = blog.seo.metaTitle.trim() || blog.title.trim();
  const description = blog.seo.metaDescription.trim();
  const keyword = blog.seo.focusKeyword.trim().toLowerCase();
  const body = blogPlainText(blog);
  const opening = body.trim().split(/\s+/).slice(0, 150).join(" ").toLowerCase();
  const wordCount = countWords(body);
  const hasKeyword = (text: string) => keyword !== "" && text.toLowerCase().includes(keyword);
  const keywordHint = keyword === "" ? "Set a focus keyword first." : `Use "${keyword}" here.`;

  const titleOk = metaTitle.length >= META_TITLE_RANGE.min && metaTitle.length <= META_TITLE_RANGE.max;
  const descriptionOk =
    description.length >= META_DESCRIPTION_RANGE.min && description.length <= META_DESCRIPTION_RANGE.max;

  const checks: SeoCheck[] = [
    {
      id: "title-length",
      label: `Meta title is ${META_TITLE_RANGE.min}–${META_TITLE_RANGE.max} characters`,
      passed: titleOk,
      hint: `Currently ${metaTitle.length} characters.`,
    },
    {
      id: "description-length",
      label: `Meta description is ${META_DESCRIPTION_RANGE.min}–${META_DESCRIPTION_RANGE.max} characters`,
      passed: descriptionOk,
      hint: `Currently ${description.length} characters.`,
    },
    {
      id: "keyword-title",
      label: "Focus keyword appears in the title",
      passed: hasKeyword(blog.title),
      hint: keywordHint,
    },
    {
      id: "keyword-slug",
      label: "Focus keyword appears in the URL slug",
      passed: keyword !== "" && blog.slug.includes(slugify(keyword)),
      hint: keywordHint,
    },
    {
      id: "keyword-description",
      label: "Focus keyword appears in the meta description",
      passed: hasKeyword(description || blog.excerpt),
      hint: keywordHint,
    },
    {
      id: "keyword-opening",
      label: "Focus keyword appears in the first 150 words",
      passed: hasKeyword(opening),
      hint: keywordHint,
    },
    {
      id: "word-count",
      label: `Body has at least ${MIN_WORD_COUNT} words`,
      passed: wordCount >= MIN_WORD_COUNT,
      hint: `Currently ${wordCount} words.`,
    },
    {
      id: "featured-image",
      label: "Featured image is set",
      passed: blog.featuredImage.trim() !== "",
      hint: "Choose a featured image in the content step.",
    },
    {
      id: "slug-format",
      label: "Slug uses lowercase words and hyphens",
      passed: isValidSlug(blog.slug),
      hint: "Use only a–z, 0–9 and single hyphens.",
    },
  ];

  const passed = checks.filter((check) => check.passed).length;
  return {
    checks,
    score: Math.round((passed / checks.length) * 100),
    metaTitleLength: metaTitle.length,
    metaDescriptionLength: description.length,
    wordCount,
  };
}
