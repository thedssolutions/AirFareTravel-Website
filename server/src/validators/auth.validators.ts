import { z } from "zod";

const emailSchema = z.string().trim().email().max(254).transform((email) => email.toLowerCase());
const passwordSchema = z.string().min(8).max(72).refine(
  (password) => Buffer.byteLength(password, "utf8") <= 72,
  "Password must not exceed 72 UTF-8 bytes.",
);
const phoneSchema = z.string().trim().min(7).max(30)
  .regex(/^[+\d][\d\s()\-+.]*$/)
  .refine((value) => {
    const digits = value.replace(/[^\d]/g, "");
    return digits.length >= 7 && digits.length <= 15;
  }, "Enter a valid phone number.");

const dateOnlySchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine((value) => {
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === value &&
    value <= new Date().toISOString().slice(0, 10);
}, "Enter a valid date.");

const documentDateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine((value) => {
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}, "Enter a valid date.");

const frequentFlyerSchema = z.object({
  airline: z.string().trim().min(2).max(80),
  membershipNumber: z.string().trim().min(2).max(80),
}).strict();

const insurancePreferencesSchema = z.object({
  domesticHotel: z.boolean(),
  domesticFlight: z.boolean(),
  internationalHotel: z.boolean(),
  internationalFlight: z.boolean(),
}).strict();

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: emailSchema,
  phone: phoneSchema,
  password: passwordSchema,
}).strict();

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1).max(1024),
}).strict();

export const forgotPasswordSchema = z.object({
  email: emailSchema,
}).strict();

export const resetPasswordSchema = z.object({
  token: z.string().min(32).max(256),
  password: passwordSchema,
}).strict();

export const bootstrapAdminSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: emailSchema,
  phone: phoneSchema,
  password: passwordSchema,
}).strict();

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: emailSchema,
  phone: phoneSchema,
  dateOfBirth: dateOnlySchema.nullable().optional(),
  gender: z.enum(["female", "male", "non-binary", "prefer-not-to-say"]).nullable().optional(),
  nationality: z.string().trim().max(80).nullable().optional(),
  passportNumber: z.string().trim().max(30).nullable().optional(),
  passportExpiryDate: documentDateSchema.nullable().optional(),
  passportIssuingCountry: z.string().trim().max(80).nullable().optional(),
  panCardNumber: z.string().trim().regex(/^[A-Z]{5}[0-9]{4}[A-Z]$/i).transform((value) => value.toUpperCase()).nullable().optional(),
  preferredSeat: z.enum(["no-preference", "window", "aisle"]).nullable().optional(),
  preferredMeal: z.enum(["no-preference", "vegetarian", "vegan", "jain", "non-vegetarian"]).nullable().optional(),
  autoAddInsurance: z.boolean().optional(),
  insurancePreferences: insurancePreferencesSchema.optional(),
  frequentFlyerDetails: z.array(frequentFlyerSchema).max(10).optional(),
}).strict();

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1).max(72),
  newPassword: passwordSchema,
}).strict();
