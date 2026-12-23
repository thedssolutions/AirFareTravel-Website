import { createHash } from "node:crypto";
import type { RequestHandler } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";
import { env } from "../config/env";
import type { UserRole } from "../models/User";
import { User, type AdminPermission } from "../models/User";
import { UserSession } from "../models/UserSession";
import { AppError } from "../utils/app-error";

function isUserRole(role: unknown): role is UserRole {
  return role === "customer" || role === "admin" || role === "subadmin";
}

export function authCookieName(clientType: string | undefined): string {
  if (clientType === "admin") return "staffAccessToken";
  if (clientType === "customer") return "customerAccessToken";
  return "accessToken";
}

export function readToken(req: Parameters<RequestHandler>[0]): string | undefined {
  const authorization = req.header("authorization");
  if (authorization?.startsWith("Bearer ")) return authorization.slice(7);
  return req.cookies?.[authCookieName(req.header("x-client-type"))];
}

export function clearAuthCookie(
  res: Parameters<RequestHandler>[1],
  req: Parameters<RequestHandler>[0],
): void {
  const options = {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
  };
  res.clearCookie(authCookieName(req.header("x-client-type")), options);
  res.clearCookie("accessToken", options);
}

function isDuplicateKeyError(error: unknown): boolean {
  return typeof error === "object" && error !== null && "code" in error && error.code === 11000;
}

async function resolveSessionAuth(
  token: string,
  req: Parameters<RequestHandler>[0],
  res: Parameters<RequestHandler>[1],
) {
  let payload: string | JwtPayload;
  try {
    payload = jwt.verify(token, env.JWT_SECRET);
  } catch {
    return null;
  }
  if (typeof payload === "string" || typeof payload.sub !== "string") return null;

  if (payload.sid === undefined) {
    if (typeof payload.exp !== "number") return null;
    const user = await User.findById(payload.sub).select("_id role");
    if (!user || !isUserRole(user.role)) return null;

    const now = new Date();
    const userAgent = (req.header("user-agent") ?? "Unknown device").slice(0, 512);
    const sessionId = createHash("sha256").update(token).digest("hex").slice(0, 24);
    let session = await UserSession.findById(sessionId);
    if (!session) {
      try {
        session = await UserSession.create({
          _id: sessionId,
          userId: user.id,
          deviceLabel: "Existing browser session",
          userAgent,
          expiresAt: new Date(now.getTime() + env.JWT_TTL_SECONDS * 1000),
          lastSeenAt: now,
          purgeAt: new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000),
        });
      } catch (error) {
        if (!isDuplicateKeyError(error)) throw error;
        session = await UserSession.findById(sessionId);
        if (!session) throw error;
      }
    }
    if (
      session.userId.toString() !== user.id ||
      session.revokedAt ||
      session.expiresAt <= now ||
      session.purgeAt <= now
    ) return null;

    setAuthCookie(res, issueAccessToken(user.id, user.role, session.id), user.role);
    return { userId: user.id, role: user.role, sessionId: session.id };
  }

  if (typeof payload.sid !== "string" || !isUserRole(payload.role)) return null;

  const now = new Date();
  const session = await UserSession.findOne({
    _id: payload.sid,
    userId: payload.sub,
    revokedAt: null,
    expiresAt: { $gt: now },
    purgeAt: { $gt: now },
  }).select("_id lastSeenAt").lean();
  if (!session || Array.isArray(session)) return null;

  const lastSeenThreshold = new Date(now.getTime() - 5 * 60 * 1000);
  if (session.lastSeenAt < lastSeenThreshold) {
    await UserSession.updateOne(
      { _id: session._id, revokedAt: null, lastSeenAt: { $lt: lastSeenThreshold } },
      { $set: { lastSeenAt: now } },
    );
  }

  return { userId: payload.sub, role: payload.role, sessionId: payload.sid };
}

export const requireAuth: RequestHandler = async (req, res, next) => {
  const token = readToken(req);
  if (!token) {
    next(new AppError(401, "AUTHENTICATION_REQUIRED", "Sign in to continue."));
    return;
  }

  const auth = await resolveSessionAuth(token, req, res);
  if (!auth) {
    next(new AppError(401, "INVALID_TOKEN", "Your session is invalid or has expired."));
    return;
  }
  req.auth = auth;
  next();
};

export const optionalAuth: RequestHandler = async (req, res, next) => {
  const token = readToken(req);
  if (!token) {
    next();
    return;
  }

  const auth = await resolveSessionAuth(token, req, res);
  if (!auth) {
    next(new AppError(401, "INVALID_TOKEN", "Your session is invalid or has expired."));
    return;
  }
  req.auth = auth;
  next();
};

export function requireRole(role: UserRole): RequestHandler {
  return (req, _res, next) => {
    if (!req.auth) {
      next(new AppError(401, "AUTHENTICATION_REQUIRED", "Sign in to continue."));
      return;
    }
    if (req.auth.role !== role) {
      next(new AppError(403, "FORBIDDEN", "You do not have permission to access this resource."));
      return;
    }
    next();
  };
}

export const requireStaff: RequestHandler = (req, _res, next) => {
  if (!req.auth) {
    next(new AppError(401, "AUTHENTICATION_REQUIRED", "Sign in to continue."));
    return;
  }
  if (req.auth.role !== "admin" && req.auth.role !== "subadmin") {
    next(new AppError(403, "FORBIDDEN", "Admin access is required."));
    return;
  }
  next();
};

export function requirePermission(permission: AdminPermission): RequestHandler {
  return async (req, _res, next) => {
    if (!req.auth) {
      next(new AppError(401, "AUTHENTICATION_REQUIRED", "Sign in to continue."));
      return;
    }
    if (req.auth.role === "admin") {
      next();
      return;
    }
    if (req.auth.role !== "subadmin") {
      next(new AppError(403, "FORBIDDEN", "Staff access is required."));
      return;
    }
    try {
      const user = await User.findById(req.auth.userId).select("permissions");
      if (!user?.permissions?.includes(permission)) {
        next(new AppError(403, "PERMISSION_DENIED", "You do not have access to this section."));
        return;
      }
      next();
    } catch (error) {
      next(error);
    }
  };
}

export function issueAccessToken(userId: string, role: UserRole, sessionId: string): string {
  return jwt.sign({ role, sid: sessionId } satisfies JwtPayload, env.JWT_SECRET, {
    subject: userId,
    expiresIn: env.JWT_TTL_SECONDS,
  });
}

export function setAuthCookie(
  res: Parameters<RequestHandler>[1],
  token: string,
  role: UserRole,
): void {
  res.cookie(role === "customer" ? "customerAccessToken" : "staffAccessToken", token, {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: env.JWT_TTL_SECONDS * 1000,
    path: "/",
  });
  res.clearCookie("accessToken", {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  });
}
