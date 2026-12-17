import type { RequestHandler } from "express";
import { env } from "../config/env";
import { UserSession } from "../models/UserSession";
import { AppError } from "../utils/app-error";

function requireSessionContext(req: Parameters<RequestHandler>[0]) {
  if (!req.auth) throw new AppError(401, "AUTHENTICATION_REQUIRED", "Sign in to continue.");
  return req.auth;
}

export const listAccountSessions: RequestHandler = async (req, res) => {
  const auth = requireSessionContext(req);
  const now = new Date();
  const sessions = await UserSession.find({
    userId: auth.userId,
    purgeAt: { $gt: now },
  })
    .select("_id deviceLabel createdAt lastSeenAt expiresAt revokedAt")
    .sort({ lastSeenAt: -1 })
    .limit(30)
    .lean();

  res.json({
    ok: true,
    data: {
      sessions: sessions.map((session) => ({
        id: String(session._id),
        deviceLabel: session.deviceLabel,
        createdAt: session.createdAt,
        lastSeenAt: session.lastSeenAt,
        isCurrent: String(session._id) === auth.sessionId,
        isActive: !session.revokedAt && session.expiresAt > now,
        status: session.revokedAt ? "revoked" : session.expiresAt > now ? "active" : "expired",
      })),
    },
  });
};

export const revokeAccountSession: RequestHandler = async (req, res) => {
  const auth = requireSessionContext(req);
  const sessionId = String(req.params.id);
  if (!/^[a-f\d]{24}$/i.test(sessionId)) {
    throw new AppError(400, "INVALID_SESSION_ID", "The device session ID is invalid.");
  }

  const session = await UserSession.findOneAndUpdate(
    {
      _id: sessionId,
      userId: auth.userId,
      revokedAt: null,
      expiresAt: { $gt: new Date() },
    },
    { $set: { revokedAt: new Date() } },
    { new: true },
  ).select("_id");
  if (!session) throw new AppError(404, "SESSION_NOT_FOUND", "This active device session was not found.");

  if (session.id === auth.sessionId) {
    res.clearCookie("accessToken", {
      httpOnly: true,
      secure: env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
    });
  }
  res.json({ ok: true, data: { revoked: true } });
};

export const revokeOtherAccountSessions: RequestHandler = async (req, res) => {
  const auth = requireSessionContext(req);
  const now = new Date();
  const result = await UserSession.updateMany(
    {
      userId: auth.userId,
      _id: { $ne: auth.sessionId },
      revokedAt: null,
      expiresAt: { $gt: now },
      purgeAt: { $gt: now },
    },
    { $set: { revokedAt: now } },
  );
  res.json({ ok: true, data: { revokedCount: result.modifiedCount } });
};
