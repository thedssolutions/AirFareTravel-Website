import { Schema, model, models, type Model } from "mongoose";

export interface MediaAssetRecord {
  fileName?: string;
  cloudinaryPublicId?: string;
  cloudinaryUrl?: string;
  name: string;
  mimeType: string;
  sizeBytes: number;
  createdBy: Schema.Types.ObjectId;
  createdAt: Date;
}

const mediaAssetSchema = new Schema<MediaAssetRecord>(
  {
    fileName: { type: String, unique: true, sparse: true, match: /^[a-f\d]{24}\.(?:jpg|png|webp|gif)$/ },
    cloudinaryPublicId: { type: String, unique: true, sparse: true, trim: true, maxlength: 255 },
    cloudinaryUrl: { type: String, trim: true, maxlength: 2000 },
    name: { type: String, required: true, trim: true, maxlength: 180 },
    mimeType: { type: String, required: true, enum: ["image/jpeg", "image/png", "image/webp", "image/gif"] },
    sizeBytes: { type: Number, required: true, min: 1, max: 8 * 1024 * 1024 },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false }, versionKey: false },
);

export const MediaAsset: Model<MediaAssetRecord> =
  (models.MediaAsset as Model<MediaAssetRecord> | undefined) ??
  model<MediaAssetRecord>("MediaAsset", mediaAssetSchema);
