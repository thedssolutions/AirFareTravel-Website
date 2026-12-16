import { Schema, model, models } from "mongoose";

export type UserRole = "customer" | "admin" | "subadmin";
export type AdminPermission =
  | "dashboard"
  | "inventory"
  | "customerAccounts"
  | "enquiries"
  | "bookingRequests"
  | "websiteCms"
  | "userProfile"
  | "subadmins";

export interface UserRecord {
  name: string;
  email: string;
  phone: string;
  passwordHash: string;
  role: UserRole;
  permissions?: AdminPermission[];
  resetPasswordTokenHash?: string;
  resetPasswordExpiresAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<UserRecord>(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 254 },
    phone: { type: String, required: true, trim: true, maxlength: 30 },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ["customer", "admin", "subadmin"], default: "customer", index: true },
    permissions: { type: [String], default: [], select: true },
    resetPasswordTokenHash: { type: String, select: false },
    resetPasswordExpiresAt: { type: Date, select: false },
  },
  { timestamps: true, versionKey: false },
);

export const User = models.User ?? model<UserRecord>("User", userSchema);
