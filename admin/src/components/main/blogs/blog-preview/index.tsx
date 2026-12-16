"use client";

import { useEffect, useState } from "react";
import EmptyState from "@/components/main/shared/empty-state";
import { Button, buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import type { Blog } from "@/lib/domain/blog";
import { getBlog } from "@/services/admin/blogs";
import RenderBlog from "./render-blog";

type ViewWidth = "DESKTOP" | "TABLET" | "MOBILE";

const VIEW_WIDTH: Record<ViewWidth, { label: string; px: number }> = {
  DESKTOP: { label: "Desktop", px: 1280 },
  TABLET: { label: "Tablet", px: 768 },
  MOBILE: { label: "Mobile", px: 390 },
};

interface BlogPreviewProps {
  blogId: string;
}

export default function BlogPreview({ blogId }: BlogPreviewProps) {
  const [blog, setBlog] = useState<Blog | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "missing">("loading");
  const [view, setView] = useState<ViewWidth>("DESKTOP");

  useEffect(() => {
    let cancelled = false;
    getBlog(blogId)
      .then((found) => {
        if (cancelled) return;
        if (!found) {
          setState("missing");
          return;
        }
        setBlog(found);
        setState("ready");
      })
      .catch(() => {
        if (!cancelled) setState("missing");
      });
    return () => {
      cancelled = true;
    };
  }, [blogId]);

  if (state === "loading") return <EmptyState title="Loading preview…" />;
  if (state === "missing" || !blog) return <EmptyState title="Post not found" description="It may have been deleted or is no longer available." />;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Preview width">
          {(Object.keys(VIEW_WIDTH) as ViewWidth[]).map((key) => (
            <Button
              key={key}
              size="sm"
              variant={view === key ? "default" : "outline"}
              aria-pressed={view === key}
              onClick={() => setView(key)}
            >
              {VIEW_WIDTH[key].label} · {VIEW_WIDTH[key].px}px
            </Button>
          ))}
        </div>
        <Link href={`/blogs/${blog.id}`} className={buttonVariants({ variant: "outline", size: "sm" })}>
          Back to editor
        </Link>
      </div>

      <div className="overflow-x-auto rounded-2xl bg-gray-100 p-4 dark:bg-gray-900">
        <div
          className="mx-auto overflow-hidden rounded-xl border border-gray-200 bg-white shadow-theme-sm"
          style={{ width: VIEW_WIDTH[view].px }}
          data-testid="preview-frame"
        >
          <RenderBlog blog={blog} />
        </div>
      </div>
    </div>
  );
}
