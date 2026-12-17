import { z } from "zod";

const dateOnlySchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine((value) => {
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === value &&
    value <= new Date().toISOString().slice(0, 10);
}, "Enter a valid date.");

export const customerRecordIdSchema = z.string().regex(/^[a-f\d]{24}$/i);

export const coTravellerInputSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  dateOfBirth: dateOnlySchema.nullable().optional(),
  gender: z.enum(["female", "male", "non-binary", "prefer-not-to-say"]).nullable().optional(),
  relationship: z.enum(["spouse", "child", "parent", "friend", "other"]),
  nationality: z.string().trim().max(80).nullable().optional(),
}).strict();

export const wishlistItemInputSchema = z.object({
  category: z.enum(["flight", "hotel", "holiday", "other"]),
  title: z.string().trim().min(2).max(120),
  destination: z.string().trim().max(120).optional(),
  travelDate: dateOnlySchema.nullable().optional(),
  notes: z.string().trim().max(500).optional(),
}).strict();
