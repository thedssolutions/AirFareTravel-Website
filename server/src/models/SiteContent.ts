import { Schema, model, models, type Model } from "mongoose";
import type { PublishStatus } from "./types";

export type SiteContentRecord = {
  key: string;
  value: unknown;
  status: PublishStatus;
  createdBy: Schema.Types.ObjectId;
  updatedBy: Schema.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
};

const siteContentSchema = new Schema<SiteContentRecord>(
  {
    key: { type: String, required: true, unique: true, trim: true, maxlength: 100 },
    value: { type: Schema.Types.Mixed, required: true },
    status: { type: String, enum: ["DRAFT", "PUBLISHED"], required: true, index: true },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    updatedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true, versionKey: false, strict: "throw" },
);

export const SiteContent: Model<SiteContentRecord> =
  (models.SiteContent as Model<SiteContentRecord> | undefined) ??
  model<SiteContentRecord>("SiteContent", siteContentSchema);
