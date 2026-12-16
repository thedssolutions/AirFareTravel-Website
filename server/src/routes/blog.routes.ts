import { Router } from "express";
import {
  createAdminBlog,
  deleteAdminBlog,
  duplicateAdminBlog,
  getAdminBlog,
  getPublishedBlog,
  listAdminBlogs,
  listPublishedBlogs,
  bulkDeleteAdminBlogs,
  bulkUpdateBlogVisibility,
  updateAdminBlog,
  updateBlogVisibility,
} from "../controllers/blog.controller";

export const publicBlogRouter = Router();
export const adminBlogRouter = Router();

publicBlogRouter.get("/", listPublishedBlogs);
publicBlogRouter.get("/:slug", getPublishedBlog);

adminBlogRouter.get("/", listAdminBlogs);
adminBlogRouter.post("/", createAdminBlog);
adminBlogRouter.delete("/", bulkDeleteAdminBlogs);
adminBlogRouter.patch("/bulk-visibility", bulkUpdateBlogVisibility);
adminBlogRouter.get("/:id", getAdminBlog);
adminBlogRouter.post("/:id/duplicate", duplicateAdminBlog);
adminBlogRouter.patch("/:id", updateAdminBlog);
adminBlogRouter.patch("/:id/visibility", updateBlogVisibility);
adminBlogRouter.delete("/:id", deleteAdminBlog);
