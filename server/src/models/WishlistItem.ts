import { Schema, model, models } from "mongoose";

export type WishlistCategory = "flight" | "hotel" | "holiday" | "other";

export interface WishlistItemRecord {
  userId: Schema.Types.ObjectId;
  category: WishlistCategory;
  title: string;
  destination?: string;
  travelDate?: Date;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const wishlistItemSchema = new Schema<WishlistItemRecord>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    category: { type: String, enum: ["flight", "hotel", "holiday", "other"], required: true },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    destination: { type: String, trim: true, maxlength: 120 },
    travelDate: { type: Date },
    notes: { type: String, trim: true, maxlength: 500 },
  },
  { timestamps: true, versionKey: false },
);

wishlistItemSchema.index({ userId: 1, createdAt: -1 });

export const WishlistItem =
  models.WishlistItem ?? model<WishlistItemRecord>("WishlistItem", wishlistItemSchema);
