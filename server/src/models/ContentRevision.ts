import { Schema, model, models, type Model } from "mongoose";

export interface ContentRevisionRecord {
  entityType: string;
  entityId: string;
  summary: string;
  createdBy: Schema.Types.ObjectId;
  data: unknown;
  createdAt: Date;
}

const contentRevisionSchema = new Schema<ContentRevisionRecord>(
  {
    entityType: { type: String, required: true, trim: true, maxlength: 40, index: true },
    entityId: { type: String, required: true, trim: true, maxlength: 100, index: true },
    summary: { type: String, required: true, trim: true, maxlength: 160 },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    data: { type: Schema.Types.Mixed, required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false }, versionKey: false },
);

contentRevisionSchema.index({ entityId: 1, createdAt: -1 });

export const ContentRevision: Model<ContentRevisionRecord> =
  (models.ContentRevision as Model<ContentRevisionRecord> | undefined) ??
  model<ContentRevisionRecord>("ContentRevision", contentRevisionSchema);
