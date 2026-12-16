import { test } from "node:test";
import assert from "node:assert/strict";
import { analyzeBlogSeo, countWords } from "./seo.ts";
import { buildDuplicate } from "./blog-utils.ts";
import type { Blog } from "@/lib/domain/blog";

const base: Blog = {
  id: "b1",
  title: "Goa beaches guide for a long weekend",
  slug: "goa-beaches-guide",
  excerpt: "Plan a short Goa trip.",
  category: "HOLIDAYS",
  tags: ["goa"],
  authorName: "Editorial team",
  status: "PUBLISHED",
  visibility: "VISIBLE",
  isFeatured: true,
  commentsEnabled: true,
  publishDate: "2026-11-01",
  featuredImage: "/images/grid-image/image-01.png",
  galleryImages: [],
  template: "CLASSIC",
  content: "Goa beaches guide words. ".repeat(10),
  blocks: [],
  layout: { contentWidth: "STANDARD", headingAlign: "LEFT", sectionSpacing: "COMFORTABLE" },
  seo: {
    metaTitle: "Goa beaches guide for a long weekend",
    metaDescription: "A practical Goa beaches guide for a long weekend, with the best beaches, travel times, parking tips and planning advice for every budget.",
    canonicalUrl: "",
    focusKeyword: "goa beaches",
    noIndex: false,
    noFollow: false,
    ogTitle: "",
    ogDescription: "",
    ogImage: "",
  },
  updatedAt: "2026-11-20T09:00:00.000Z",
};

test("analyzeBlogSeo passes keyword and length checks when the copy is complete", () => {
  const result = analyzeBlogSeo({ ...base, content: `${"Goa beaches are great. ".repeat(80)}` });
  const byId = Object.fromEntries(result.checks.map((check) => [check.id, check.passed]));
  assert.equal(byId["title-length"], true);
  assert.equal(byId["description-length"], true);
  assert.equal(byId["keyword-title"], true);
  assert.equal(byId["keyword-slug"], true);
  assert.equal(byId["word-count"], true);
  assert.equal(result.score, 100);
});

test("analyzeBlogSeo reports a missing focus keyword instead of passing keyword checks", () => {
  const result = analyzeBlogSeo({ ...base, seo: { ...base.seo, focusKeyword: "" } });
  const keywordChecks = result.checks.filter((check) => check.id.startsWith("keyword-"));
  assert.ok(keywordChecks.every((check) => check.passed === false));
});

test("countWords ignores extra whitespace", () => {
  assert.equal(countWords("  one   two\nthree "), 3);
  assert.equal(countWords("   "), 0);
});

test("buildDuplicate creates a hidden draft with a unique slug and fresh block ids", () => {
  const withBlocks: Blog = {
    ...base,
    template: "CUSTOM",
    blocks: [{ id: "old-1", type: "PARAGRAPH", text: "Hello" }],
  };
  const copy = buildDuplicate(withBlocks, ["goa-beaches-guide-copy"]);
  assert.equal(copy.title, "Goa beaches guide for a long weekend (Copy)");
  assert.equal(copy.slug, "goa-beaches-guide-copy-2");
  assert.equal(copy.status, "DRAFT");
  assert.equal(copy.visibility, "HIDDEN");
  assert.equal(copy.isFeatured, false);
  assert.notEqual(copy.blocks[0]?.id, "old-1");
  assert.equal(copy.blocks[0]?.type, "PARAGRAPH");
  assert.ok(!("id" in copy));
});
