"use client";

import { useCallback, useMemo, useState } from "react";
import ConfirmDialog from "@/components/main/shared/confirm-dialog";
import EmptyState from "@/components/main/shared/empty-state";
import ListPager from "@/components/main/shared/list-pager";
import Notice, { type NoticeState } from "@/components/main/shared/notice";
import SelectionBar from "@/components/main/shared/selection-bar";
import { Button, buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { useAsyncResource } from "@/hooks/use-async-resource";
import type { Blog, BlogListQuery, BlogVisibility } from "@/lib/domain/blog";
import { bulkDeleteBlogs, duplicateBlog, listBlogs, setBlogVisibility } from "@/services/admin/blogs";
import BlogFilters from "./blog-filters";
import BlogTable from "./blog-table";
import { EMPTY_BLOG_FILTERS, type BlogFilterState } from "./types";

const PAGE_SIZE = 8;

function toQuery(filters: BlogFilterState, page: number): BlogListQuery {
  return {
    page,
    pageSize: PAGE_SIZE,
    search: filters.search || undefined,
    category: filters.category === "ALL" ? undefined : filters.category,
    status: filters.status === "ALL" ? undefined : filters.status,
    visibility: filters.visibility === "ALL" ? undefined : filters.visibility,
    sortBy: filters.sortBy,
    sortDir: filters.sortDir,
  };
}

export default function BlogList() {
  const [filters, setFilters] = useState<BlogFilterState>(EMPTY_BLOG_FILTERS);
  const [page, setPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [pendingDelete, setPendingDelete] = useState<string[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<NoticeState | null>(null);

  const query = useMemo(() => toQuery(filters, page), [filters, page]);
  const loader = useCallback(() => listBlogs(query), [query]);
  const blogs = useAsyncResource(loader);

  const rows = blogs.data?.items ?? [];
  const total = blogs.data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const selected = [...selectedIds];

  const updateFilters = (next: BlogFilterState) => {
    setFilters(next);
    setPage(1);
    setSelectedIds(new Set());
  };

  const toggleOne = (id: string) => {
    setSelectedIds((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleAll = (checked: boolean) => {
    setSelectedIds(checked ? new Set(rows.map((blog) => blog.id)) : new Set());
  };

  const run = async (action: () => Promise<string>) => {
    setBusy(true);
    setNotice(null);
    try {
      const message = await action();
      setNotice({ tone: "success", text: message });
      setSelectedIds(new Set());
      blogs.reload();
    } catch (error) {
      setNotice({ tone: "error", text: error instanceof Error ? error.message : "The action failed." });
    } finally {
      setBusy(false);
    }
  };

  const changeVisibility = (ids: string[], visibility: BlogVisibility, label: string) =>
    run(async () => {
      const result = await setBlogVisibility(ids, visibility);
      return `${result.updated} post(s) ${label}.`;
    });

  const toggleVisibility = (blog: Blog) => {
    const next: BlogVisibility = blog.visibility === "VISIBLE" ? "HIDDEN" : "VISIBLE";
    return changeVisibility([blog.id], next, next === "HIDDEN" ? "hidden" : "shown");
  };

  const duplicate = (blog: Blog) =>
    run(async () => {
      const copy = await duplicateBlog(blog.id);
      return `Created "${copy.title}" as a hidden draft.`;
    });

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    const ids = pendingDelete;
    await run(async () => {
      const result = await bulkDeleteBlogs(ids);
      return `Deleted ${result.deleted} post(s).`;
    });
    setPendingDelete(null);
  };

  const deleteTitle = pendingDelete && pendingDelete.length === 1
    ? "Delete this post?"
    : `Delete ${pendingDelete?.length ?? 0} posts?`;

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-gray-500 dark:text-gray-400">{total} posts</p>
        <Link href="/blogs/new" className={buttonVariants({ size: "sm" })}>
          New post
        </Link>
      </div>

      <BlogFilters value={filters} onChange={updateFilters} />

      <div className="mt-6">
        <Notice notice={notice} />
        <SelectionBar selectedCount={selected.length} onClear={() => setSelectedIds(new Set())}>
          <Button size="sm" variant="outline" disabled={busy} onClick={() => changeVisibility(selected, "VISIBLE", "shown")}>
            Show
          </Button>
          <Button size="sm" variant="outline" disabled={busy} onClick={() => changeVisibility(selected, "HIDDEN", "hidden")}>
            Hide
          </Button>
          <Button size="sm" variant="destructive" disabled={busy} onClick={() => setPendingDelete(selected)}>
            Delete
          </Button>
        </SelectionBar>

        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/3">
          {blogs.loading && rows.length === 0 ? (
            <EmptyState title="Loading posts…" />
          ) : rows.length === 0 ? (
            <EmptyState title="No posts match these filters" description="Try clearing the filters or create a new post." />
          ) : (
            <BlogTable
              rows={rows}
              selectedIds={selectedIds}
              busy={busy}
              onToggle={toggleOne}
              onToggleAll={toggleAll}
              onToggleVisibility={toggleVisibility}
              onDuplicate={duplicate}
              onDelete={(blog) => setPendingDelete([blog.id])}
            />
          )}
        </div>

        <ListPager page={page} totalPages={totalPages} onPageChange={setPage} />
      </div>

      <ConfirmDialog
        open={pendingDelete !== null}
        onOpenChange={(open) => {
          if (!open) setPendingDelete(null);
        }}
        title={deleteTitle}
        description="Deleted posts are permanently removed. This cannot be undone."
        confirmLabel="Delete"
        pending={busy}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
