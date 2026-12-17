import { Schema, model, models } from "mongoose";
import type { CustomerGender } from "./User";

export type TravellerRelationship = "spouse" | "child" | "parent" | "friend" | "other";

export interface CoTravellerRecord {
  userId: Schema.Types.ObjectId;
  fullName: string;
  dateOfBirth?: Date;
  gender?: CustomerGender;
  relationship: TravellerRelationship;
  nationality?: string;
  createdAt: Date;
  updatedAt: Date;
}

const coTravellerSchema = new Schema<CoTravellerRecord>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    fullName: { type: String, required: true, trim: true, maxlength: 100 },
    dateOfBirth: { type: Date },
    gender: { type: String, enum: ["female", "male", "non-binary", "prefer-not-to-say"] },
    relationship: { type: String, enum: ["spouse", "child", "parent", "friend", "other"], required: true },
    nationality: { type: String, trim: true, maxlength: 80 },
  },
  { timestamps: true, versionKey: false },
);

coTravellerSchema.index({ userId: 1, createdAt: -1 });

export const CoTraveller =
  models.CoTraveller ?? model<CoTravellerRecord>("CoTraveller", coTravellerSchema);
