import { ApiError, apiRequest } from "@/lib/api-client";
import type { Blog, BlogInput, BlogListQuery, BlogVisibility } from "@/lib/domain/blog";
import type { PaginatedResult } from "@/lib/domain/types";

type BlogListResponse = {
  ok: true;
  data: {
    items: Blog[];
    pagination: { page: number; limit: number; total: number };
  };
};
type BlogItemResponse = { ok: true; data: { item: Blog } };

function listQuery(query: BlogListQuery): URLSearchParams {
  const params = new URLSearchParams({
    page: String(query.page),
    limit: String(query.pageSize),
    sortBy: query.sortBy,
    sortDir: query.sortDir,
  });
  if (query.search) params.set("q", query.search);
  if (query.category) params.set("category", query.category);
  if (query.status) params.set("status", query.status);
  if (query.visibility) params.set("visibility", query.visibility);
  return params;
}

export async function listBlogs(query: BlogListQuery): Promise<PaginatedResult<Blog>> {
  const response = await apiRequest<BlogListResponse>(`/admin/blogs?${listQuery(query)}`);
  return {
    items: response.data.items,
    total: response.data.pagination.total,
    page: response.data.pagination.page,
    pageSize: response.data.pagination.limit,
  };
}

export async function listAllBlogs(): Promise<Blog[]> {
  const response = await apiRequest<BlogListResponse>("/admin/blogs?page=1&limit=100&sortBy=title&sortDir=asc");
  return response.data.items;
}

export async function getBlog(id: string): Promise<Blog | null> {
  try {
    const response = await apiRequest<BlogItemResponse>(`/admin/blogs/${encodeURIComponent(id)}`);
    return response.data.item;
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

export async function createBlog(input: BlogInput): Promise<Blog> {
  const response = await apiRequest<BlogItemResponse>("/admin/blogs", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return response.data.item;
}

export async function updateBlog(id: string, input: BlogInput): Promise<Blog> {
  const response = await apiRequest<BlogItemResponse>(`/admin/blogs/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify(input),
  });
  return response.data.item;
}

export async function duplicateBlog(id: string): Promise<Blog> {
  const response = await apiRequest<BlogItemResponse>(`/admin/blogs/${encodeURIComponent(id)}/duplicate`, {
    method: "POST",
  });
  return response.data.item;
}

export async function setBlogVisibility(
  ids: string[],
  visibility: BlogVisibility,
): Promise<{ updated: number }> {
  const response = await apiRequest<{ ok: true; data: { updated: number } }>("/admin/blogs/bulk-visibility", {
    method: "PATCH",
    body: JSON.stringify({ ids, visibility }),
  });
  return response.data;
}

export async function bulkDeleteBlogs(ids: string[]): Promise<{ deleted: number }> {
  const response = await apiRequest<{ ok: true; data: { deleted: number } }>("/admin/blogs", {
    method: "DELETE",
    body: JSON.stringify({ ids }),
  });
  return response.data;
}
