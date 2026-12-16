import type { BlogCategory, BlogSortField, BlogStatus, BlogVisibility } from "@/lib/domain/blog";

export interface BlogFilterState {
  search: string;
  category: BlogCategory | "ALL";
  status: BlogStatus | "ALL";
  visibility: BlogVisibility | "ALL";
  sortBy: BlogSortField;
  sortDir: "asc" | "desc";
}

export const EMPTY_BLOG_FILTERS: BlogFilterState = {
  search: "",
  category: "ALL",
  status: "ALL",
  visibility: "ALL",
  sortBy: "updatedAt",
  sortDir: "desc",
};

export const BLOG_SORT_OPTIONS: { value: string; label: string; sortBy: BlogSortField; sortDir: "asc" | "desc" }[] = [
  { value: "updatedAt:desc", label: "Recently updated", sortBy: "updatedAt", sortDir: "desc" },
  { value: "publishDate:desc", label: "Newest publish date", sortBy: "publishDate", sortDir: "desc" },
  { value: "publishDate:asc", label: "Oldest publish date", sortBy: "publishDate", sortDir: "asc" },
  { value: "title:asc", label: "Title A–Z", sortBy: "title", sortDir: "asc" },
];
