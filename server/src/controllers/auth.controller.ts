import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import type { RequestHandler } from "express";
import bcrypt from "bcryptjs";
import jwt, { type JwtPayload } from "jsonwebtoken";
import { env } from "../config/env";
import { issueAccessToken, setAuthCookie } from "../middleware/auth";
import { User } from "../models/User";
import { UserSession } from "../models/UserSession";
import { deleteCloudinaryImage, requireCloudinary, uploadImage } from "../lib/cloudinary";
import { isMailConfigured, sendPasswordResetEmail } from "../services/mailer";
import { AppError } from "../utils/app-error";
import type { AdminPermission, InsurancePreferences, UserRole } from "../models/User";
import {
  bootstrapAdminSchema,
  changePasswordSchema,
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
  updateProfileSchema,
} from "../validators/auth.validators";

const PASSWORD_HASH_ROUNDS = 12;

function duplicateEmail(error: unknown): boolean {
  return typeof error === "object" && error !== null && "code" in error && error.code === 11000;
}

function safeUser(user: {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  permissions?: AdminPermission[];
  avatarUrl?: string;
  dateOfBirth?: Date;
  gender?: "female" | "male" | "non-binary" | "prefer-not-to-say";
  nationality?: string;
  passportNumber?: string;
  passportExpiryDate?: Date;
  passportIssuingCountry?: string;
  panCardNumber?: string;
  preferredSeat?: "no-preference" | "window" | "aisle";
  preferredMeal?: "no-preference" | "vegetarian" | "vegan" | "jain" | "non-vegetarian";
  autoAddInsurance?: boolean;
  insurancePreferences?: InsurancePreferences;
  frequentFlyerDetails?: Array<{ airline: string; membershipNumber: string }>;
}) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    avatarUrl: user.avatarUrl ?? null,
    dateOfBirth: user.dateOfBirth?.toISOString().slice(0, 10) ?? null,
    gender: user.gender ?? null,
    nationality: user.nationality ?? null,
    passportNumber: user.passportNumber ?? null,
    passportExpiryDate: user.passportExpiryDate?.toISOString().slice(0, 10) ?? null,
    passportIssuingCountry: user.passportIssuingCountry ?? null,
    panCardNumber: user.panCardNumber ?? null,
    preferredSeat: user.preferredSeat ?? "no-preference",
    preferredMeal: user.preferredMeal ?? "no-preference",
    autoAddInsurance: user.autoAddInsurance ?? false,
    insurancePreferences: user.insurancePreferences ?? {
      domesticHotel: false,
      domesticFlight: false,
      internationalHotel: false,
      internationalFlight: false,
    },
    frequentFlyerDetails: user.frequentFlyerDetails ?? [],
    permissions: user.role === "admin"
      ? ["dashboard","inventory","customerAccounts","enquiries","bookingRequests","websiteCms","userProfile","subadmins"]
      : (user.permissions ?? []),
  };
}

function describeDevice(userAgent: string): string {
  const browser = /Edg\//i.test(userAgent) ? "Microsoft Edge"
    : /Firefox\//i.test(userAgent) ? "Firefox"
    : /Chrome\//i.test(userAgent) ? "Chrome"
    : /Safari\//i.test(userAgent) ? "Safari"
    : "Unknown browser";
  const operatingSystem = /Windows/i.test(userAgent) ? "Windows"
    : /iPhone|iPad|iPod/i.test(userAgent) ? "iOS"
    : /Android/i.test(userAgent) ? "Android"
    : /Mac OS X|Macintosh/i.test(userAgent) ? "macOS"
    : /Linux/i.test(userAgent) ? "Linux"
    : "Unknown device";
  return `${browser} on ${operatingSystem}`;
}

async function sendSession(
  user: Parameters<typeof safeUser>[0],
  req: Parameters<RequestHandler>[0],
  res: Parameters<RequestHandler>[1],
  status = 200,
): Promise<void> {
  const now = new Date();
  const userAgent = (req.header("user-agent") ?? "Unknown device").slice(0, 512);
  const session = await UserSession.create({
    userId: user.id,
    deviceLabel: describeDevice(userAgent),
    userAgent,
    expiresAt: new Date(now.getTime() + env.JWT_TTL_SECONDS * 1000),
    lastSeenAt: now,
    purgeAt: new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000),
  });
  const accessToken = issueAccessToken(user.id, user.role, session.id);
  setAuthCookie(res, accessToken);
  res.status(status).json({ ok: true, data: { user: safeUser(user), accessToken } });
}

export const register: RequestHandler = async (req, res) => {
  const input = registerSchema.parse(req.body);
  const passwordHash = await bcrypt.hash(input.password, PASSWORD_HASH_ROUNDS);

  try {
    const user = await User.create({ ...input, passwordHash, role: "customer" });
    await sendSession(user, req, res, 201);
  } catch (error) {
    if (duplicateEmail(error)) {
      throw new AppError(409, "EMAIL_ALREADY_REGISTERED", "An account with this email already exists.");
    }
    throw error;
  }
};

export const login: RequestHandler = async (req, res) => {
  const input = loginSchema.parse(req.body);
  const user = await User.findOne({ email: input.email }).select("+passwordHash");
  const matches = user ? await bcrypt.compare(input.password, user.passwordHash) : false;

  if (!user || !matches) {
    throw new AppError(401, "INVALID_CREDENTIALS", "Email or password is incorrect.");
  }

  await sendSession(user, req, res);
};

export const getCurrentUser: RequestHandler = async (req, res) => {
  if (!req.auth) throw new AppError(401, "AUTHENTICATION_REQUIRED", "Sign in to continue.");
  const user = await User.findById(req.auth.userId);
  if (!user) throw new AppError(401, "INVALID_TOKEN", "Your account is no longer available.");
  res.json({ ok: true, data: { user: safeUser(user) } });
};

export const updateProfile: RequestHandler = async (req, res) => {
  if (!req.auth) throw new AppError(401, "AUTHENTICATION_REQUIRED", "Sign in to continue.");
  const input = updateProfileSchema.parse(req.body);
  const user = await User.findById(req.auth.userId);
  if (!user) throw new AppError(401, "INVALID_TOKEN", "Your account is no longer available.");

  try {
    user.name = input.name;
    user.email = input.email;
    user.phone = input.phone;
    if (input.dateOfBirth !== undefined) user.dateOfBirth = input.dateOfBirth ? new Date(`${input.dateOfBirth}T00:00:00.000Z`) : undefined;
    if (input.gender !== undefined) user.gender = input.gender ?? undefined;
    if (input.nationality !== undefined) user.nationality = input.nationality || undefined;
    if (input.passportNumber !== undefined) user.passportNumber = input.passportNumber || undefined;
    if (input.passportExpiryDate !== undefined) user.passportExpiryDate = input.passportExpiryDate ? new Date(`${input.passportExpiryDate}T00:00:00.000Z`) : undefined;
    if (input.passportIssuingCountry !== undefined) user.passportIssuingCountry = input.passportIssuingCountry || undefined;
    if (input.panCardNumber !== undefined) user.panCardNumber = input.panCardNumber || undefined;
    if (input.preferredSeat !== undefined) user.preferredSeat = input.preferredSeat ?? undefined;
    if (input.preferredMeal !== undefined) user.preferredMeal = input.preferredMeal ?? undefined;
    if (input.autoAddInsurance !== undefined) user.autoAddInsurance = input.autoAddInsurance;
    if (input.insurancePreferences !== undefined) user.insurancePreferences = input.insurancePreferences;
    if (input.frequentFlyerDetails !== undefined) user.frequentFlyerDetails = input.frequentFlyerDetails;
    await user.save();
  } catch (error) {
    if (duplicateEmail(error)) {
      throw new AppError(409, "EMAIL_ALREADY_REGISTERED", "An account with this email already exists.");
    }
    throw error;
  }

  res.json({ ok: true, data: { user: safeUser(user) } });
};

const avatarUploadLimitBytes = 8 * 1024 * 1024;
const avatarMimeTypes = ["image/jpeg", "image/png", "image/webp"];

function hasValidImageSignature(mimeType: string, buffer: Buffer) {
  if (mimeType === "image/jpeg") return buffer.length > 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  if (mimeType === "image/png") return buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  if (mimeType === "image/webp") return buffer.toString("ascii", 0, 4) === "RIFF" && buffer.toString("ascii", 8, 12) === "WEBP";
  return false;
}

export const uploadCurrentUserAvatar: RequestHandler = async (req, res) => {
  if (!req.auth) throw new AppError(401, "AUTHENTICATION_REQUIRED", "Sign in to continue.");
  const mimeType = req.header("content-type")?.split(";")[0].trim().toLowerCase() ?? "";
  if (!avatarMimeTypes.includes(mimeType)) {
    throw new AppError(415, "UNSUPPORTED_MEDIA_TYPE", "Upload a JPG, PNG, or WebP image.");
  }
  if (!Buffer.isBuffer(req.body) || req.body.length === 0) {
    throw new AppError(400, "EMPTY_MEDIA_FILE", "The uploaded image is empty.");
  }
  if (req.body.length > avatarUploadLimitBytes) {
    throw new AppError(413, "MEDIA_TOO_LARGE", "The profile image must be 8 MB or smaller.");
  }
  if (!hasValidImageSignature(mimeType, req.body)) {
    throw new AppError(400, "INVALID_IMAGE", "The uploaded file does not match its image type.");
  }

  const user = await User.findById(req.auth.userId).select("+avatarPublicId");
  if (!user) throw new AppError(401, "INVALID_TOKEN", "Your account is no longer available.");

  requireCloudinary();
  const uploaded = await uploadImage(req.body, `customer-avatar-${user.id}-${Date.now()}`);
  const oldPublicId = user.avatarPublicId;
  user.avatarUrl = uploaded.url;
  user.avatarPublicId = uploaded.publicId;
  try {
    await user.save();
  } catch (error) {
    try {
      await deleteCloudinaryImage(uploaded.publicId);
    } catch (cleanupError) {
      console.error("Could not remove a profile image that was not saved.", cleanupError);
    }
    throw error;
  }

  let oldImageCleanupFailed = false;
  if (oldPublicId) {
    try {
      await deleteCloudinaryImage(oldPublicId);
    } catch (error) {
      oldImageCleanupFailed = true;
      console.error("Could not remove the previous customer profile image.", error);
    }
  }

  res.json({ ok: true, data: { user: safeUser(user), oldImageCleanupFailed } });
};

export const deleteCurrentUserAvatar: RequestHandler = async (req, res) => {
  if (!req.auth) throw new AppError(401, "AUTHENTICATION_REQUIRED", "Sign in to continue.");
  const user = await User.findById(req.auth.userId).select("+avatarPublicId");
  if (!user) throw new AppError(401, "INVALID_TOKEN", "Your account is no longer available.");

  if (user.avatarPublicId) await deleteCloudinaryImage(user.avatarPublicId);
  user.avatarUrl = undefined;
  user.avatarPublicId = undefined;
  await user.save();
  res.json({ ok: true, data: { user: safeUser(user) } });
};

export const changePassword: RequestHandler = async (req, res) => {
  if (!req.auth) throw new AppError(401, "AUTHENTICATION_REQUIRED", "Sign in to continue.");
  const input = changePasswordSchema.parse(req.body);
  const user = await User.findById(req.auth.userId).select("+passwordHash");
  if (!user) throw new AppError(401, "INVALID_TOKEN", "Your account is no longer available.");

  const matches = await bcrypt.compare(input.currentPassword, user.passwordHash);
  if (!matches) throw new AppError(400, "CURRENT_PASSWORD_INCORRECT", "The current password is incorrect.");
  if (await bcrypt.compare(input.newPassword, user.passwordHash)) {
    throw new AppError(400, "PASSWORD_UNCHANGED", "New password must be different from the current password.");
  }

  user.passwordHash = await bcrypt.hash(input.newPassword, PASSWORD_HASH_ROUNDS);
  await user.save();
  await UserSession.updateMany(
    { userId: user._id, _id: { $ne: req.auth.sessionId }, revokedAt: null },
    { $set: { revokedAt: new Date() } },
  );
  res.json({ ok: true, data: { passwordChanged: true } });
};

export const logout: RequestHandler = async (req, res) => {
  const authorization = req.header("authorization");
  const token = req.cookies?.accessToken ??
    (authorization?.startsWith("Bearer ") ? authorization.slice(7) : undefined);
  if (token) {
    let payload: string | JwtPayload | undefined;
    try {
      payload = jwt.verify(token, env.JWT_SECRET);
    } catch (error) {
      if (!(error instanceof jwt.JsonWebTokenError)) throw error;
    }
    if (
      payload &&
      typeof payload !== "string" &&
      typeof payload.sub === "string" &&
      typeof payload.sid === "string"
    ) {
      await UserSession.updateOne(
        { _id: payload.sid, userId: payload.sub, revokedAt: null },
        { $set: { revokedAt: new Date() } },
      );
    }
  }
  res.clearCookie("accessToken", {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  });
  res.json({ ok: true, data: { signedOut: true } });
};

export const forgotPassword: RequestHandler = async (req, res) => {
  const { email } = forgotPasswordSchema.parse(req.body);
  if (!isMailConfigured()) {
    throw new AppError(503, "EMAIL_NOT_CONFIGURED", "Password reset email is not configured.");
  }

  const user = await User.findOne({ email }).select("+resetPasswordTokenHash +resetPasswordExpiresAt");
  if (!user) {
    res.status(202).json({ ok: true, data: { message: "If an account exists, password reset instructions will be sent." } });
    return;
  }

  const token = randomBytes(32).toString("hex");
  user.resetPasswordTokenHash = createHash("sha256").update(token).digest("hex");
  user.resetPasswordExpiresAt = new Date(Date.now() + 30 * 60 * 1000);
  await user.save();

  const resetUrl = new URL(env.PASSWORD_RESET_URL);
  resetUrl.searchParams.set("token", token);
  try {
    await sendPasswordResetEmail(user.email, resetUrl.toString());
  } catch (error) {
    user.resetPasswordTokenHash = undefined;
    user.resetPasswordExpiresAt = undefined;
    await user.save();
    throw error;
  }

  res.status(202).json({ ok: true, data: { message: "If an account exists, password reset instructions will be sent." } });
};

export const resetPassword: RequestHandler = async (req, res) => {
  const input = resetPasswordSchema.parse(req.body);
  const tokenHash = createHash("sha256").update(input.token).digest("hex");
  const user = await User.findOne({
    resetPasswordTokenHash: tokenHash,
    resetPasswordExpiresAt: { $gt: new Date() },
  }).select("+passwordHash +resetPasswordTokenHash +resetPasswordExpiresAt");

  if (!user) throw new AppError(400, "RESET_TOKEN_INVALID", "This password reset link is invalid or expired.");

  user.passwordHash = await bcrypt.hash(input.password, PASSWORD_HASH_ROUNDS);
  user.resetPasswordTokenHash = undefined;
  user.resetPasswordExpiresAt = undefined;
  await user.save();
  await UserSession.updateMany(
    { userId: user._id, revokedAt: null },
    { $set: { revokedAt: new Date() } },
  );
  res.json({ ok: true, data: { passwordReset: true } });
};

export const bootstrapAdmin: RequestHandler = async (req, res) => {
  if (!env.ADMIN_SETUP_KEY) {
    throw new AppError(503, "ADMIN_SETUP_DISABLED", "Set ADMIN_SETUP_KEY on the API server before creating an admin.");
  }

  const supplied = req.header("x-admin-setup-key") ?? "";
  const suppliedBuffer = Buffer.from(supplied);
  const expectedBuffer = Buffer.from(env.ADMIN_SETUP_KEY);
  if (
    suppliedBuffer.length !== expectedBuffer.length ||
    !timingSafeEqual(suppliedBuffer, expectedBuffer)
  ) {
    throw new AppError(403, "INVALID_SETUP_KEY", "The admin setup key is invalid.");
  }

  if (await User.exists({ role: "admin" })) {
    throw new AppError(409, "ADMIN_ALREADY_EXISTS", "An admin account has already been created.");
  }

  const input = bootstrapAdminSchema.parse(req.body);
  const passwordHash = await bcrypt.hash(input.password, PASSWORD_HASH_ROUNDS);
  try {
    const user = await User.create({ ...input, passwordHash, role: "admin" });
    await sendSession(user, req, res, 201);
  } catch (error) {
    if (duplicateEmail(error)) {
      throw new AppError(409, "EMAIL_ALREADY_REGISTERED", "An account with this email already exists.");
    }
    throw error;
  }
};
