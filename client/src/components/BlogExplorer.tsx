"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { BLOG_CATEGORIES, type BlogPost } from "@/lib/content";
import { fmtDate } from "@/lib/format";
import MediaBox from "@/components/ui/MediaBox";
import { EmptyState } from "@/components/ui/states";

const PER_PAGE = 6;

export function BlogCard({ post }: { post: BlogPost }) {
  return (
    <article className="card card-hover flex h-full flex-col overflow-hidden">
      <MediaBox src={post.image} alt={post.title} icon="📝" label={post.category} className="h-40" />
      <div className="flex flex-1 flex-col p-4">
        <p className="text-xs text-slate-500">{fmtDate(post.date)} · {post.category}{post.sample ? " · Sample" : ""}</p>
        <h3 className="mt-1 text-lg font-semibold"><Link href={`/blogs/${post.slug}`} className="hover:text-brand">{post.title}</Link></h3>
        <p className="mt-2 flex-1 text-sm text-slate-600">{post.excerpt}</p>
        <Link href={`/blogs/${post.slug}`} className="mt-3 text-sm font-semibold text-brand">Read More →</Link>
      </div>
    </article>
  );
}

export default function BlogExplorer({ posts }: { posts: BlogPost[] }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("All");
  const [page, setPage] = useState(1);

  const sorted = useMemo(() => [...posts].sort((a, b) => b.date.localeCompare(a.date)), [posts]);
  const filtered = useMemo(() => {
    const n = q.trim().toLowerCase();
    return sorted.filter((p) => (cat === "All" || p.category === cat) && (!n || `${p.title} ${p.excerpt}`.toLowerCase().includes(n)));
  }, [sorted, q, cat]);

  const pages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const cur = Math.min(page, pages);
  const visible = filtered.slice((cur - 1) * PER_PAGE, cur * PER_PAGE);
  const featured = cur === 1 && !q && cat === "All" ? sorted[0] : undefined;
  const grid = featured ? visible.filter((p) => p.slug !== featured.slug) : visible;
  const cats = ["All", ...new Set([...BLOG_CATEGORIES.filter((c) => posts.some((p) => p.category === c)), ...posts.map((p) => p.category)])];

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Categories">
          {cats.map((c) => (
            <button key={c} type="button" aria-pressed={cat === c} onClick={() => { setCat(c); setPage(1); }} className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${cat === c ? "bg-brand text-white" : "bg-slate-100 hover:bg-slate-200"}`}>{c}</button>
          ))}
        </div>
        <div className="sm:w-72">
          <label htmlFor="blog-q" className="sr-only">Search articles</label>
          <input id="blog-q" type="search" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="Search articles" className="input" />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-8"><EmptyState title="No articles found" text="Try another search or category." action={{ label: "Clear", onClick: () => { setQ(""); setCat("All"); } }} /></div>
      ) : (
        <>
          {featured && (
            <article className="card mt-8 grid overflow-hidden md:grid-cols-2">
              <MediaBox src={featured.image} alt={featured.title} icon="📝" label="Featured" className="h-56 md:h-full" />
              <div className="p-6 sm:p-8">
                <p className="eyebrow">Featured article</p>
                <h2 className="mt-2 text-2xl font-bold"><Link href={`/blogs/${featured.slug}`} className="hover:text-brand">{featured.title}</Link></h2>
                <p className="mt-1 text-xs text-slate-500">{fmtDate(featured.date)} · {featured.category}{featured.sample ? " · Sample" : ""}</p>
                <p className="mt-3 text-slate-600">{featured.excerpt}</p>
                <Link href={`/blogs/${featured.slug}`} className="btn-primary mt-5">Read More</Link>
              </div>
            </article>
          )}
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{grid.map((p) => <BlogCard key={p.slug} post={p} />)}</div>
          {pages > 1 && (
            <nav aria-label="Pagination" className="mt-10 flex items-center justify-center gap-2">
              <button type="button" className="btn-outline" disabled={cur === 1} onClick={() => setPage(cur - 1)}>Previous</button>
              <span className="text-sm text-slate-600">Page {cur} of {pages}</span>
              <button type="button" className="btn-outline" disabled={cur === pages} onClick={() => setPage(cur + 1)}>Next</button>
            </nav>
          )}
        </>
      )}
    </div>
  );
}
