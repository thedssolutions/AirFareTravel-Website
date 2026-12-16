import { unlink } from "node:fs/promises";
import { resolve } from "node:path";
import type { RequestHandler } from "express";
import { Types } from "mongoose";
import { env } from "../config/env";
import { MediaAsset } from "../models/MediaAsset";
import type { MediaAssetRecord } from "../models/MediaAsset";
import { deleteCloudinaryImage, requireCloudinary, uploadImage } from "../lib/cloudinary";
import { AppError } from "../utils/app-error";
import { adminListQuerySchema, adminIdSchema } from "../validators/admin.validators";

const uploadDirectory = resolve(__dirname, "../../uploads");
const extensions: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

function mediaResponse(asset: MediaAssetRecord & { _id: Types.ObjectId }) {
  return {
    id: asset._id.toString(),
    name: asset.name,
    url: asset.cloudinaryUrl ?? `${env.PUBLIC_API_URL.replace(/\/$/, "")}/uploads/${asset.fileName}`,
    mimeType: asset.mimeType,
    sizeBytes: asset.sizeBytes,
    createdAt: asset.createdAt,
  };
}

export const listAdminMedia: RequestHandler = async (req, res) => {
  const query = adminListQuerySchema.parse(req.query);
  const filter = query.q ? { name: new RegExp(query.q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i") } : {};
  const [items, total] = await Promise.all([
    MediaAsset.find(filter).sort({ createdAt: -1 }).skip((query.page - 1) * query.limit).limit(query.limit),
    MediaAsset.countDocuments(filter),
  ]);
  res.json({
    ok: true,
    data: {
      items: items.map(mediaResponse),
      pagination: { page: query.page, limit: query.limit, total, pages: Math.ceil(total / query.limit) },
    },
  });
};

export const uploadAdminMedia: RequestHandler = async (req, res) => {
  if (!req.auth) throw new AppError(401, "AUTHENTICATION_REQUIRED", "Sign in to continue.");
  const mimeType = req.header("content-type")?.split(";")[0].trim().toLowerCase() ?? "";
  const extension = extensions[mimeType];
  if (!extension) {
    throw new AppError(415, "UNSUPPORTED_MEDIA_TYPE", "Upload a JPG, PNG, WebP, or GIF image.");
  }
  if (!Buffer.isBuffer(req.body) || req.body.length === 0) {
    throw new AppError(400, "EMPTY_MEDIA_FILE", "The uploaded image is empty.");
  }
  const encodedName = req.header("x-file-name") ?? "";
  let decodedName: string;
  try {
    decodedName = decodeURIComponent(encodedName);
  } catch {
    throw new AppError(400, "INVALID_FILE_NAME", "The uploaded file name is invalid.");
  }
  const name = decodedName.replace(/[\u0000-\u001f/\\]/g, "_").trim().slice(0, 180) || "image";
  requireCloudinary();
  const uploaded = await uploadImage(req.body, new Types.ObjectId().toString());
  try {
    const asset = await MediaAsset.create({
      cloudinaryPublicId: uploaded.publicId,
      cloudinaryUrl: uploaded.url,
      name,
      mimeType,
      sizeBytes: req.body.length,
      createdBy: req.auth.userId,
    });
    res.status(201).json({ ok: true, data: { item: mediaResponse(asset) } });
  } catch (error) {
    try {
      await deleteCloudinaryImage(uploaded.publicId);
    } catch (cleanupError) {
      console.error("Could not remove an unrecorded Cloudinary image.", cleanupError);
    }
    throw error;
  }
};

export const deleteAdminMedia: RequestHandler = async (req, res) => {
  const parsedId = adminIdSchema.safeParse(String(req.params.id));
  if (!parsedId.success) throw new AppError(400, "INVALID_ID", "The media ID is invalid.");
  const asset = await MediaAsset.findById(parsedId.data);
  if (!asset) throw new AppError(404, "MEDIA_NOT_FOUND", "This media item was not found.");
  if (asset.cloudinaryPublicId) {
    await deleteCloudinaryImage(asset.cloudinaryPublicId);
  } else if (asset.fileName) {
    await unlink(resolve(uploadDirectory, asset.fileName));
  }
  await asset.deleteOne();
  res.json({ ok: true, data: { deleted: 1 } });
};

export const mediaUploadLimitBytes = 8 * 1024 * 1024;
