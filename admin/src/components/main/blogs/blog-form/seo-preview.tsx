"use client";

import { publicUrl } from "@/lib/site";

interface SeoPreviewProps {
  title: string;
  slug: string;
  description: string;
}

/** Approximate search-result snippet. Search engines may truncate or rewrite it. */
export default function SeoPreview({ title, slug, description }: SeoPreviewProps) {
  const url = publicUrl(`/blog/${slug || "your-post-slug"}`);
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
      <p className="mb-2 text-xs font-medium uppercase tracking-wide text-gray-400">Search preview</p>
      <p className="truncate text-xs text-gray-600 dark:text-gray-400">{url}</p>
      <p className="mt-1 line-clamp-1 text-lg text-brand-600 dark:text-brand-400">{title || "Post title"}</p>
      <p className="mt-1 line-clamp-2 text-sm text-gray-600 dark:text-gray-300">
        {description || "Add a meta description to control the snippet shown in search results."}
      </p>
    </div>
  );
}
