import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import type { RequestHandler } from "express";
import bcrypt from "bcryptjs";
import { env } from "../config/env";
import { issueAccessToken, setAuthCookie } from "../middleware/auth";
import { User } from "../models/User";
import { isMailConfigured, sendPasswordResetEmail } from "../services/mailer";
import { AppError } from "../utils/app-error";
import type { AdminPermission, UserRole } from "../models/User";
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

function safeUser(user: { id: string; name: string; email: string; phone: string; role: UserRole; permissions?: AdminPermission[] }) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    permissions: user.role === "admin"
      ? ["dashboard","inventory","customerAccounts","enquiries","bookingRequests","websiteCms","userProfile","subadmins"]
      : (user.permissions ?? []),
  };
}

function sendSession(user: Parameters<typeof safeUser>[0], res: Parameters<RequestHandler>[1], status = 200): void {
  const accessToken = issueAccessToken(user.id, user.role);
  setAuthCookie(res, accessToken);
  res.status(status).json({ ok: true, data: { user: safeUser(user), accessToken } });
}

export const register: RequestHandler = async (req, res) => {
  const input = registerSchema.parse(req.body);
  const passwordHash = await bcrypt.hash(input.password, PASSWORD_HASH_ROUNDS);

  try {
    const user = await User.create({ ...input, passwordHash, role: "customer" });
    sendSession(user, res, 201);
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

  sendSession(user, res);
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
    await user.save();
  } catch (error) {
    if (duplicateEmail(error)) {
      throw new AppError(409, "EMAIL_ALREADY_REGISTERED", "An account with this email already exists.");
    }
    throw error;
  }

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
  res.json({ ok: true, data: { passwordChanged: true } });
};

export const logout: RequestHandler = (_req, res) => {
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
    sendSession(user, res, 201);
  } catch (error) {
    if (duplicateEmail(error)) {
      throw new AppError(409, "EMAIL_ALREADY_REGISTERED", "An account with this email already exists.");
    }
    throw error;
  }
};
