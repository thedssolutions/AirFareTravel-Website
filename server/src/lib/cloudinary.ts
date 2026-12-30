import { v2 as cloudinary } from "cloudinary";
import { env } from "../config/env";
import { AppError } from "../utils/app-error";

if (env.cloudinaryConfigured) {
  cloudinary.config({
    cloud_name: env.CLOUDINARY_CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET,
    secure: true,
  });
}

export function requireCloudinary() {
  if (!env.cloudinaryConfigured) {
    throw new AppError(503, "MEDIA_STORAGE_NOT_CONFIGURED", "Configure Cloudinary credentials on the API server to manage images.");
  }
  return cloudinary;
}

export async function uploadImage(buffer: Buffer, publicId: string) {
  const client = requireCloudinary();
  return new Promise<{ publicId: string; url: string }>((resolve, reject) => {
    const stream = client.uploader.upload_stream(
      { folder: "airfare-travel/media", public_id: publicId, resource_type: "image", overwrite: false },
      (error, result) => {
        if (error) {
          console.error("Cloudinary image upload failed.", error);
          const reason = env.NODE_ENV === "production" ? "" : ` ${error.message}`;
          reject(new AppError(502, "CLOUDINARY_UPLOAD_FAILED", `Cloudinary could not store this image.${reason}`));
          return;
        }
        if (!result?.public_id || !result.secure_url) {
          reject(new AppError(502, "CLOUDINARY_UPLOAD_FAILED", "Cloudinary returned incomplete image details."));
          return;
        }
        resolve({ publicId: result.public_id, url: result.secure_url });
      },
    );
    stream.end(buffer);
  });
}

export async function deleteCloudinaryImage(publicId: string) {
  return requireCloudinary().uploader.destroy(publicId, { resource_type: "image", invalidate: true });
}
