import { cloneBlock } from "@/lib/blog/blocks";
import { uniqueSlug } from "@/lib/blog/slug";
import type { Blog, BlogInput } from "@/lib/domain/blog";

/**
 * Copy of a blog for the "Duplicate" action. The copy is a hidden draft with a unique slug,
 * so it never goes live by accident.
 */
export function buildDuplicate(source: Blog, takenSlugs: Iterable<string>): BlogInput {
  const base = structuredClone(source) as Partial<Blog>;
  delete base.id;
  delete base.updatedAt;
  return {
    ...(base as BlogInput),
    title: `${source.title} (Copy)`,
    slug: uniqueSlug(`${source.slug}-copy`, takenSlugs),
    status: "DRAFT",
    visibility: "HIDDEN",
    isFeatured: false,
    blocks: source.blocks.map(cloneBlock),
    tags: [...source.tags],
    galleryImages: [...source.galleryImages],
    seo: { ...source.seo },
  };
}
