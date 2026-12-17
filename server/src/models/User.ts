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

export type CustomerGender = "female" | "male" | "non-binary" | "prefer-not-to-say";
export type SeatPreference = "no-preference" | "window" | "aisle";
export type MealPreference = "no-preference" | "vegetarian" | "vegan" | "jain" | "non-vegetarian";

export interface FrequentFlyerDetail {
  airline: string;
  membershipNumber: string;
}

export interface InsurancePreferences {
  domesticHotel: boolean;
  domesticFlight: boolean;
  internationalHotel: boolean;
  internationalFlight: boolean;
}

export interface UserRecord {
  name: string;
  email: string;
  phone: string;
  avatarUrl?: string;
  avatarPublicId?: string;
  dateOfBirth?: Date;
  gender?: CustomerGender;
  nationality?: string;
  passportNumber?: string;
  passportExpiryDate?: Date;
  passportIssuingCountry?: string;
  panCardNumber?: string;
  preferredSeat?: SeatPreference;
  preferredMeal?: MealPreference;
  autoAddInsurance?: boolean;
  insurancePreferences?: InsurancePreferences;
  frequentFlyerDetails?: FrequentFlyerDetail[];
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
    avatarUrl: { type: String, trim: true, maxlength: 2048 },
    avatarPublicId: { type: String, select: false },
    dateOfBirth: { type: Date },
    gender: { type: String, enum: ["female", "male", "non-binary", "prefer-not-to-say"] },
    nationality: { type: String, trim: true, maxlength: 80 },
    passportNumber: { type: String, trim: true, maxlength: 30 },
    passportExpiryDate: { type: Date },
    passportIssuingCountry: { type: String, trim: true, maxlength: 80 },
    panCardNumber: { type: String, trim: true, uppercase: true, maxlength: 10 },
    preferredSeat: { type: String, enum: ["no-preference", "window", "aisle"] },
    preferredMeal: { type: String, enum: ["no-preference", "vegetarian", "vegan", "jain", "non-vegetarian"] },
    autoAddInsurance: { type: Boolean, default: false },
    insurancePreferences: {
      domesticHotel: { type: Boolean, default: false },
      domesticFlight: { type: Boolean, default: false },
      internationalHotel: { type: Boolean, default: false },
      internationalFlight: { type: Boolean, default: false },
    },
    frequentFlyerDetails: {
      type: [{
        airline: { type: String, required: true, trim: true, maxlength: 80 },
        membershipNumber: { type: String, required: true, trim: true, maxlength: 80 },
      }],
      default: [],
    },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ["customer", "admin", "subadmin"], default: "customer", index: true },
    permissions: { type: [String], default: [], select: true },
    resetPasswordTokenHash: { type: String, select: false },
    resetPasswordExpiresAt: { type: Date, select: false },
  },
  { timestamps: true, versionKey: false },
);

export const User = models.User ?? model<UserRecord>("User", userSchema);
