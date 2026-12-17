import { z } from "zod";

const page = z.coerce.number().int().min(1).default(1);
const limit = z.coerce.number().int().min(1).max(100).default(50);

export const adminListQuerySchema = z.object({
  page,
  limit,
  q: z.string().trim().max(120).optional(),
  status: z.string().trim().max(20).optional(),
  type: z.string().trim().max(60).optional(),
}).strict();

export const updateEnquirySchema = z.object({
  status: z.enum(["new", "contacted", "quoted", "closed"]).optional(),
  internalNote: z.string().trim().max(2000).optional(),
  paymentActive: z.boolean().optional(),
  payableAmount: z.number().positive().max(100_000_000).optional(),
  payableCurrency: z.string().trim().toUpperCase().regex(/^[A-Z]{3}$/).optional(),
}).strict().refine((value) => Object.keys(value).length > 0).superRefine((value, context) => {
  if (value.paymentActive && (!value.payableAmount || !value.payableCurrency)) {
    context.addIssue({
      code: "custom",
      message: "Set a positive payment amount and currency before activating payment.",
      path: ["payableAmount"],
    });
  }
});

export const adminIdSchema = z.string().regex(/^[a-f\d]{24}$/i);

export type AdminListQuery = z.infer<typeof adminListQuerySchema>;

const permissionValues = z.enum([
  "dashboard",
  "inventory",
  "customerAccounts",
  "enquiries",
  "bookingRequests",
  "websiteCms",
  "userProfile",
  "subadmins",
]);

export const createSubadminSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(254).transform((value) => value.toLowerCase()),
  phone: z.string().trim().min(7).max(30),
  password: z.string().min(8).max(72),
  permissions: z.array(permissionValues).refine((values) => values.length <= 8),
}).strict();

export const updateSubadminSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  email: z.string().trim().email().max(254).transform((value) => value.toLowerCase()).optional(),
  phone: z.string().trim().min(7).max(30).optional(),
  permissions: z.array(permissionValues).optional(),
}).refine((value) => Object.keys(value).length > 0).strict();

export const resetSubadminPasswordSchema = z.object({
  password: z.string().min(8).max(72),
}).strict();
