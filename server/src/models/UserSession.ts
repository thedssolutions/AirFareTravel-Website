import { Schema, model, models } from "mongoose";

export interface UserSessionRecord {
  userId: Schema.Types.ObjectId;
  deviceLabel: string;
  userAgent: string;
  expiresAt: Date;
  lastSeenAt: Date;
  revokedAt?: Date;
  purgeAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const userSessionSchema = new Schema<UserSessionRecord>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    deviceLabel: { type: String, required: true, trim: true, maxlength: 120 },
    userAgent: { type: String, required: true, trim: true, maxlength: 512 },
    expiresAt: { type: Date, required: true },
    lastSeenAt: { type: Date, required: true, default: Date.now },
    revokedAt: { type: Date },
    purgeAt: { type: Date, required: true },
  },
  { timestamps: true, versionKey: false },
);

userSessionSchema.index({ userId: 1, createdAt: -1 });
userSessionSchema.index({ purgeAt: 1 }, { expireAfterSeconds: 0 });

export const UserSession =
  models.UserSession ?? model<UserSessionRecord>("UserSession", userSessionSchema);
