"use client";

import StatusBadge from "@/components/main/shared/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Table, TableBody, TableCell, TableHeader, TableRow } from "@/components/ui/table";
import { CopyIcon, EyeCloseIcon, EyeIcon, PencilIcon, TrashBinIcon } from "@/icons";
import { Link } from "@/i18n/navigation";
import { BLOG_CATEGORY_OPTIONS } from "@/lib/domain/labels";
import type { Blog } from "@/lib/domain/blog";
import { formatDateTime, formatDay } from "@/lib/format";
import { labelFor } from "@/lib/options";

interface BlogTableProps {
  rows: Blog[];
  selectedIds: Set<string>;
  busy: boolean;
  onToggle: (id: string) => void;
  onToggleAll: (checked: boolean) => void;
  onToggleVisibility: (blog: Blog) => void;
  onDuplicate: (blog: Blog) => void;
  onDelete: (blog: Blog) => void;
}

const HEADINGS = ["Post", "Category", "Status", "Visibility", "Publish date", "Last updated", ""];

export default function BlogTable({
  rows,
  selectedIds,
  busy,
  onToggle,
  onToggleAll,
  onToggleVisibility,
  onDuplicate,
  onDelete,
}: BlogTableProps) {
  const allSelected = rows.length > 0 && rows.every((blog) => selectedIds.has(blog.id));
  const iconButton = buttonVariants({ variant: "ghost", size: "icon-sm" });

  return (
    <div className="max-w-full overflow-x-auto">
      <Table>
        <TableHeader className="border-b border-gray-100 dark:border-gray-800">
          <TableRow>
            <TableCell isHeader className="w-10 px-4 py-3">
              <Checkbox checked={allSelected} onCheckedChange={(checked) => onToggleAll(Boolean(checked))} aria-label="Select all on this page" />
            </TableCell>
            {HEADINGS.map((heading) => (
              <TableCell key={heading || "actions"} isHeader className="px-4 py-3 text-start text-xs font-medium text-gray-500 dark:text-gray-400">
                {heading}
              </TableCell>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody className="divide-y divide-gray-100 dark:divide-gray-800">
          {rows.map((blog) => (
            <TableRow key={blog.id}>
              <TableCell className="px-4 py-3">
                <Checkbox checked={selectedIds.has(blog.id)} onCheckedChange={() => onToggle(blog.id)} aria-label={`Select ${blog.title}`} />
              </TableCell>
              <TableCell className="max-w-xs px-4 py-3">
                <p className="truncate text-sm font-medium text-gray-800 dark:text-white/90">{blog.title}</p>
                <p className="truncate text-xs text-gray-500 dark:text-gray-400">/{blog.slug}</p>
                {blog.isFeatured && (
                  <Badge variant="light" color="primary" size="sm" className="mt-1">
                    Featured
                  </Badge>
                )}
              </TableCell>
              <TableCell className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">
                {labelFor(BLOG_CATEGORY_OPTIONS, blog.category)}
              </TableCell>
              <TableCell className="px-4 py-3">
                <StatusBadge value={blog.status} />
              </TableCell>
              <TableCell className="px-4 py-3">
                <StatusBadge value={blog.visibility} />
              </TableCell>
              <TableCell className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">{formatDay(blog.publishDate)}</TableCell>
              <TableCell className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">{formatDateTime(blog.updatedAt)}</TableCell>
              <TableCell className="px-4 py-3">
                <div className="flex items-center justify-end gap-1">
                  <Link href={`/blogs/${blog.id}/preview`} className={iconButton} aria-label={`Preview ${blog.title}`} title="Preview">
                    <EyeIcon className="size-4" />
                  </Link>
                  <Link href={`/blogs/${blog.id}`} className={iconButton} aria-label={`Edit ${blog.title}`} title="Edit">
                    <PencilIcon className="size-4" />
                  </Link>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    disabled={busy}
                    onClick={() => onToggleVisibility(blog)}
                    aria-label={blog.visibility === "VISIBLE" ? `Hide ${blog.title}` : `Show ${blog.title}`}
                    title={blog.visibility === "VISIBLE" ? "Hide" : "Show"}
                  >
                    {blog.visibility === "VISIBLE" ? <EyeCloseIcon className="size-4" /> : <EyeIcon className="size-4" />}
                  </Button>
                  <Button variant="ghost" size="icon-sm" disabled={busy} onClick={() => onDuplicate(blog)} aria-label={`Duplicate ${blog.title}`} title="Duplicate">
                    <CopyIcon className="size-4" />
                  </Button>
                  <Button variant="ghost" size="icon-sm" disabled={busy} onClick={() => onDelete(blog)} aria-label={`Delete ${blog.title}`} title="Delete" className="text-red-500 hover:text-red-600">
                    <TrashBinIcon className="size-4" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
