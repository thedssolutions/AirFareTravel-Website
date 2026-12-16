import { Router, raw } from "express";
import {
  deleteAdminMedia,
  listAdminMedia,
  mediaUploadLimitBytes,
  uploadAdminMedia,
} from "../controllers/media.controller";
import { authRateLimit } from "../middleware/auth-rate-limit";

export const adminMediaRouter = Router();

adminMediaRouter.get("/", authRateLimit, listAdminMedia);
adminMediaRouter.post(
  "/",
  authRateLimit,
  raw({
    type: ["image/jpeg", "image/png", "image/webp", "image/gif"],
    limit: mediaUploadLimitBytes,
  }),
  uploadAdminMedia,
);
adminMediaRouter.delete("/:id", authRateLimit, deleteAdminMedia);
