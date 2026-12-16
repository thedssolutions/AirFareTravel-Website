import type { RequestHandler } from "express";
import type { FilterQuery } from "mongoose";
import { z } from "zod";
import { BlogPost, type BlogPostRecord } from "../models/BlogPost";
import { AppError } from "../utils/app-error";
import { blogInputSchema, blogListQuerySchema, blogVisibilitySchema } from "../validators/content.validators";

function parseId(value: string): string {
  if (!/^[a-f\d]{24}$/i.test(value)) throw new AppError(400, "INVALID_ID", "The blog ID is invalid.");
  return value;
}

function responseBlog(blog: { toObject: () => Record<string, unknown> } | Record<string, unknown>) {
  const value = "toObject" in blog && typeof blog.toObject === "function" ? blog.toObject() : blog;
  const { _id, ...rest } = value;
  return { ...rest, id: String(_id) };
}

function publicBlogResponse(blog: { toObject: () => Record<string, unknown> } | Record<string, unknown>) {
  const { createdBy: _createdBy, ...item } = responseBlog(blog);
  return item;
}

function publicBlogFilter(): FilterQuery<BlogPostRecord> {
  return {
    status: "PUBLISHED",
    visibility: "VISIBLE",
    publishDate: { $lte: new Date().toISOString().slice(0, 10) },
  };
}

function throwDuplicateSlug(error: unknown): never {
  if (typeof error === "object" && error !== null && "code" in error && error.code === 11000) {
    throw new AppError(409, "BLOG_SLUG_EXISTS", "A blog post with this slug already exists.");
  }
  throw error;
}

export const listAdminBlogs: RequestHandler = async (req, res) => {
  const query = blogListQuerySchema.parse(req.query);
  const filter: FilterQuery<BlogPostRecord> = {};
  if (query.category) filter.category = query.category;
  if (query.status) filter.status = query.status;
  if (query.visibility) filter.visibility = query.visibility;
  if (query.q) {
    const regex = new RegExp(query.q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    filter.$or = [{ title: regex }, { slug: regex }, { excerpt: regex }, { tags: regex }];
  }

  const [items, total] = await Promise.all([
    BlogPost.find(filter).sort({ [query.sortBy]: query.sortDir === "asc" ? 1 : -1 })
      .skip((query.page - 1) * query.limit).limit(query.limit),
    BlogPost.countDocuments(filter),
  ]);
  res.json({
    ok: true,
    data: {
      items: items.map(responseBlog),
      pagination: { page: query.page, limit: query.limit, total, pages: Math.ceil(total / query.limit) },
    },
  });
};

export const getAdminBlog: RequestHandler = async (req, res) => {
  const id = parseId(String(req.params.id));
  const item = await BlogPost.findById(id);
  if (!item) throw new AppError(404, "BLOG_NOT_FOUND", "This blog post was not found.");
  res.json({ ok: true, data: { item: responseBlog(item) } });
};

export const createAdminBlog: RequestHandler = async (req, res) => {
  if (!req.auth) throw new AppError(401, "AUTHENTICATION_REQUIRED", "Sign in to continue.");
  const input = blogInputSchema.parse(req.body);
  try {
    const item = await BlogPost.create({ ...input, createdBy: req.auth.userId });
    res.status(201).json({ ok: true, data: { item: responseBlog(item) } });
  } catch (error) {
    throwDuplicateSlug(error);
  }
};

export const updateAdminBlog: RequestHandler = async (req, res) => {
  const id = parseId(String(req.params.id));
  const input = blogInputSchema.partial().strict().parse(req.body);
  if (Object.keys(input).length === 0) throw new AppError(400, "EMPTY_UPDATE", "Provide at least one field to update.");
  try {
    const item = await BlogPost.findByIdAndUpdate(id, { $set: input }, { new: true, runValidators: true });
    if (!item) throw new AppError(404, "BLOG_NOT_FOUND", "This blog post was not found.");
    res.json({ ok: true, data: { item: responseBlog(item) } });
  } catch (error) {
    throwDuplicateSlug(error);
  }
};

export const updateBlogVisibility: RequestHandler = async (req, res) => {
  const id = parseId(String(req.params.id));
  const visibility = blogVisibilitySchema.parse(req.body.visibility);
  const item = await BlogPost.findByIdAndUpdate(id, { $set: { visibility } }, { new: true, runValidators: true });
  if (!item) throw new AppError(404, "BLOG_NOT_FOUND", "This blog post was not found.");
  res.json({ ok: true, data: { item: responseBlog(item) } });
};

export const bulkUpdateBlogVisibility: RequestHandler = async (req, res) => {
  const input = z.object({
    ids: z.array(z.string().regex(/^[a-f\d]{24}$/i)).min(1).max(100),
    visibility: blogVisibilitySchema,
  }).strict().parse(req.body);
  const result = await BlogPost.updateMany(
    { _id: { $in: input.ids } },
    { $set: { visibility: input.visibility } },
    { runValidators: true },
  );
  res.json({ ok: true, data: { updated: result.modifiedCount } });
};

export const duplicateAdminBlog: RequestHandler = async (req, res) => {
  if (!req.auth) throw new AppError(401, "AUTHENTICATION_REQUIRED", "Sign in to continue.");
  const id = parseId(String(req.params.id));
  const source = await BlogPost.findById(id).lean();
  if (!source) throw new AppError(404, "BLOG_NOT_FOUND", "This blog post was not found.");
  let slug = `${source.slug}-copy`;
  let suffix = 2;
  while (await BlogPost.exists({ slug })) {
    slug = `${source.slug}-copy-${suffix}`;
    suffix += 1;
  }
  const { _id: _sourceId, createdAt: _createdAt, updatedAt: _updatedAt, ...copy } = source;
  const item = await BlogPost.create({
    ...copy,
    title: `Copy of ${source.title}`.slice(0, 180),
    slug,
    status: "DRAFT",
    visibility: "HIDDEN",
    createdBy: req.auth.userId,
  });
  res.status(201).json({ ok: true, data: { item: responseBlog(item) } });
};

export const deleteAdminBlog: RequestHandler = async (req, res) => {
  const id = parseId(String(req.params.id));
  const item = await BlogPost.findByIdAndDelete(id);
  if (!item) throw new AppError(404, "BLOG_NOT_FOUND", "This blog post was not found.");
  res.json({ ok: true, data: { deleted: 1 } });
};

export const bulkDeleteAdminBlogs: RequestHandler = async (req, res) => {
  const ids = z.array(z.string().regex(/^[a-f\d]{24}$/i)).min(1).max(100).parse(req.body.ids);
  const result = await BlogPost.deleteMany({ _id: { $in: ids } });
  res.json({ ok: true, data: { deleted: result.deletedCount } });
};

export const listPublishedBlogs: RequestHandler = async (req, res) => {
  const query = blogListQuerySchema.pick({ page: true, limit: true, q: true, category: true }).parse(req.query);
  const filter: FilterQuery<BlogPostRecord> = publicBlogFilter();
  if (query.category) filter.category = query.category;
  if (query.q) {
    const regex = new RegExp(query.q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    filter.$or = [{ title: regex }, { excerpt: regex }, { tags: regex }];
  }
  const [items, total] = await Promise.all([
    BlogPost.find(filter).sort({ isFeatured: -1, publishDate: -1 }).skip((query.page - 1) * query.limit).limit(query.limit),
    BlogPost.countDocuments(filter),
  ]);
  res.json({
    ok: true,
    data: { items: items.map(publicBlogResponse), pagination: { page: query.page, limit: query.limit, total, pages: Math.ceil(total / query.limit) } },
  });
};

export const getPublishedBlog: RequestHandler = async (req, res) => {
  const slug = String(req.params.slug);
  const item = await BlogPost.findOne({ ...publicBlogFilter(), slug });
  if (!item) throw new AppError(404, "BLOG_NOT_FOUND", "This blog post was not found.");
  res.json({ ok: true, data: { item: publicBlogResponse(item) } });
};
