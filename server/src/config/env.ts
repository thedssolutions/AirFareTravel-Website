import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().min(1).max(65535).default(5000),
  PUBLIC_API_URL: z.string().url().default("https://api.airfaretravelinfo.com"),
  MONGODB_URI: z.string().min(1).default("mongodb://127.0.0.1:27017/airfare_travel"),
  CORS_ORIGINS: z.string().default("https://airfaretravelinfo.com,http://127.0.0.1:3000,https://air-fare-travel-website-lyoy.vercel.app,http://127.0.0.1:3001"),
  TRUST_PROXY: z.coerce.number().int().min(0).max(5).default(0),
  RATE_LIMIT_WINDOW_MS: z.coerce.number().int().positive().default(60_000),
  RATE_LIMIT_MAX: z.coerce.number().int().positive().default(5),
  JWT_SECRET: z.string().min(32).default("local-development-secret-change-before-deploy-123456"),
  JWT_TTL_SECONDS: z.coerce.number().int().positive().default(30 * 24 * 60 * 60),
  ADMIN_SETUP_KEY: z.preprocess(
    (value) => value === "" ? undefined : value,
    z.string().min(32).optional(),
  ),
  ADMIN_EMAIL: z.preprocess(
    (value) => value === "" ? undefined : value,
    z.string().trim().email().max(254).transform((email) => email.toLowerCase()).optional(),
  ),
  ADMIN_PASSWORD: z.preprocess(
    (value) => value === "" ? undefined : value,
    z.string().min(8).max(72).refine(
      (password) => Buffer.byteLength(password, "utf8") <= 72,
      "Admin password must not exceed 72 UTF-8 bytes.",
    ).optional(),
  ),
  ADMIN_NAME: z.preprocess(
    (value) => value === "" ? undefined : value,
    z.string().trim().min(2).max(100).optional(),
  ),
  ADMIN_PHONE: z.preprocess(
    (value) => value === "" ? undefined : value,
    z.string().trim().min(7).max(30).regex(/^[+\d][\d\s()\-+.]*$/).optional(),
  ),
  PASSWORD_RESET_URL: z.string().url().default("https://airfaretravelinfo.com/my-account/reset-password"),
  SMTP_HOST: z.preprocess((value) => value === "" ? undefined : value, z.string().optional()),
  SMTP_PORT: z.coerce.number().int().min(1).max(65535).default(587),
  SMTP_USER: z.preprocess((value) => value === "" ? undefined : value, z.string().optional()),
  SMTP_PASS: z.preprocess((value) => value === "" ? undefined : value, z.string().optional()),
  MAIL_FROM: z.preprocess((value) => value === "" ? undefined : value, z.string().optional()),
  MAIL_TO: z.preprocess((value) => value === "" ? undefined : value, z.string().optional()),
  CLOUDINARY_CLOUD_NAME: z.preprocess((value) => value === "" ? undefined : value, z.string().min(1).optional()),
  CLOUDINARY_API_KEY: z.preprocess((value) => value === "" ? undefined : value, z.string().min(1).optional()),
  CLOUDINARY_API_SECRET: z.preprocess((value) => value === "" ? undefined : value, z.string().min(1).optional()),
  PAYMENT_RETURN_URL: z.string().url().default("https://airfaretravelinfo.com/my-account/payments"),
  PAYPAL_CLIENT_ID: z.preprocess((value) => value === "" ? undefined : value, z.string().trim().min(1).optional()),
  PAYPAL_CLIENT_SECRET: z.preprocess((value) => value === "" ? undefined : value, z.string().trim().min(1).optional()),
  PAYPAL_ENVIRONMENT: z.enum(["sandbox", "production"]).default("sandbox"),
  CASHFREE_CLIENT_ID: z.preprocess((value) => value === "" ? undefined : value, z.string().trim().min(1).optional()),
  CASHFREE_CLIENT_SECRET: z.preprocess((value) => value === "" ? undefined : value, z.string().trim().min(1).optional()),
  CASHFREE_ENVIRONMENT: z.enum(["sandbox", "production"]).default("sandbox"),
  CCAVENUE_MERCHANT_ID: z.preprocess((value) => value === "" ? undefined : value, z.string().min(1).optional()),
  CCAVENUE_ACCESS_CODE: z.preprocess((value) => value === "" ? undefined : value, z.string().min(1).optional()),
  CCAVENUE_WORKING_KEY: z.preprocess((value) => value === "" ? undefined : value, z.string().min(1).optional()),
  CCAVENUE_CHECKOUT_URL: z.string().url().default("https://secure.ccavenue.com/transaction/transaction.do?command=initiateTransaction"),
  SABPAISA_CLIENT_CODE: z.preprocess((value) => value === "" ? undefined : value, z.string().min(1).optional()),
  SABPAISA_TRANS_USERNAME: z.preprocess((value) => value === "" ? undefined : value, z.string().min(1).optional()),
  SABPAISA_TRANS_PASSWORD: z.preprocess((value) => value === "" ? undefined : value, z.string().min(1).optional()),
  SABPAISA_AUTH_KEY: z.preprocess((value) => value === "" ? undefined : value, z.string().length(16).optional()),
  SABPAISA_AUTH_IV: z.preprocess((value) => value === "" ? undefined : value, z.string().length(16).optional()),
  SABPAISA_ENVIRONMENT: z.enum(["sandbox", "production"]).default("sandbox"),
}).superRefine((value, context) => {
  const adminSettings = [
    value.ADMIN_EMAIL,
    value.ADMIN_PASSWORD,
    value.ADMIN_NAME,
    value.ADMIN_PHONE,
  ];
  if (adminSettings.some(Boolean) && adminSettings.some((setting) => !setting)) {
    context.addIssue({
      code: "custom",
      message: "Configure ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME, and ADMIN_PHONE together.",
      path: ["ADMIN_EMAIL"],
    });
  }

  const cloudinarySettings = [
    value.CLOUDINARY_CLOUD_NAME,
    value.CLOUDINARY_API_KEY,
    value.CLOUDINARY_API_SECRET,
  ];
  if (cloudinarySettings.some(Boolean) && cloudinarySettings.some((setting) => !setting)) {
    context.addIssue({
      code: "custom",
      message: "Cloudinary cloud name, API key, and API secret must be configured together.",
      path: ["CLOUDINARY_CLOUD_NAME"],
    });
  }
  const paymentSettings = [
    [value.PAYPAL_CLIENT_ID, value.PAYPAL_CLIENT_SECRET],
    [value.CASHFREE_CLIENT_ID, value.CASHFREE_CLIENT_SECRET],
    [value.CCAVENUE_MERCHANT_ID, value.CCAVENUE_ACCESS_CODE, value.CCAVENUE_WORKING_KEY],
    [value.SABPAISA_CLIENT_CODE, value.SABPAISA_TRANS_USERNAME, value.SABPAISA_TRANS_PASSWORD, value.SABPAISA_AUTH_KEY, value.SABPAISA_AUTH_IV],
  ];
  for (const settings of paymentSettings) {
    if (settings.some(Boolean) && settings.some((setting) => !setting)) {
      context.addIssue({
        code: "custom",
        message: "Each payment gateway must be configured with all of its credentials.",
        path: ["PAYPAL_CLIENT_ID"],
      });
    }
  }
  const paymentEnabled = paymentSettings.some((settings) => settings.every(Boolean));
  if (value.NODE_ENV === "production" && paymentEnabled) {
    const publicUrls = [value.PUBLIC_API_URL, value.PAYMENT_RETURN_URL].map((url) => new URL(url));
    if (publicUrls.some((url) => url.protocol !== "https:" || ["localhost", "127.0.0.1"].includes(url.hostname))) {
      context.addIssue({
        code: "custom",
        message: "Production payment callbacks and return pages must use public HTTPS URLs.",
        path: ["PAYMENT_RETURN_URL"],
      });
    }
  }
});

const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
  console.error("Invalid environment configuration:", parsedEnv.error.flatten().fieldErrors);
  throw new Error("The API environment configuration is invalid.");
}

if (
  parsedEnv.data.NODE_ENV === "production" &&
  parsedEnv.data.JWT_SECRET === "local-development-secret-change-before-deploy-123456"
) {
  throw new Error("Set a unique JWT_SECRET before running the API in production.");
}

export const env = {
  ...parsedEnv.data,
  paymentGatewaysConfigured: {
    paypal: Boolean(parsedEnv.data.PAYPAL_CLIENT_ID && parsedEnv.data.PAYPAL_CLIENT_SECRET),
    cashfree: Boolean(parsedEnv.data.CASHFREE_CLIENT_ID && parsedEnv.data.CASHFREE_CLIENT_SECRET),
    ccavenue: Boolean(parsedEnv.data.CCAVENUE_MERCHANT_ID && parsedEnv.data.CCAVENUE_ACCESS_CODE && parsedEnv.data.CCAVENUE_WORKING_KEY),
    sabpaisa: Boolean(parsedEnv.data.SABPAISA_CLIENT_CODE && parsedEnv.data.SABPAISA_TRANS_USERNAME && parsedEnv.data.SABPAISA_TRANS_PASSWORD && parsedEnv.data.SABPAISA_AUTH_KEY && parsedEnv.data.SABPAISA_AUTH_IV),
  },
  cloudinaryConfigured: Boolean(
    parsedEnv.data.CLOUDINARY_CLOUD_NAME &&
    parsedEnv.data.CLOUDINARY_API_KEY &&
    parsedEnv.data.CLOUDINARY_API_SECRET,
  ),
  corsOrigins: parsedEnv.data.CORS_ORIGINS.split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
};
