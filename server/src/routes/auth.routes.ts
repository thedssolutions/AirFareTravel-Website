import { Router, raw } from "express";
import {
  bootstrapAdmin,
  changePassword,
  deleteCurrentUserAvatar,
  forgotPassword,
  getCurrentUser,
  login,
  logout,
  register,
  resetPassword,
  updateProfile,
  uploadCurrentUserAvatar,
} from "../controllers/auth.controller";
import { authRateLimit } from "../middleware/auth-rate-limit";
import { requireAuth } from "../middleware/auth";
import {
  listAccountSessions,
  revokeAccountSession,
  revokeOtherAccountSessions,
} from "../controllers/session.controller";
import {
  createCoTraveller,
  deleteCoTraveller,
  listCoTravellers,
  updateCoTraveller,
} from "../controllers/co-traveller.controller";

export const authRouter = Router();

authRouter.post("/register", authRateLimit, register);
authRouter.post("/login", authRateLimit, login);
authRouter.post("/logout", logout);
authRouter.get("/me", requireAuth, getCurrentUser);
authRouter.put("/me", requireAuth, updateProfile);
authRouter.get("/me/sessions", requireAuth, listAccountSessions);
authRouter.delete("/me/sessions/:id", requireAuth, revokeAccountSession);
authRouter.post("/me/sessions/revoke-others", requireAuth, revokeOtherAccountSessions);
authRouter.post(
  "/me/avatar",
  requireAuth,
  raw({ type: ["image/jpeg", "image/png", "image/webp"], limit: 8 * 1024 * 1024 }),
  uploadCurrentUserAvatar,
);
authRouter.delete("/me/avatar", requireAuth, deleteCurrentUserAvatar);
authRouter.get("/me/travellers", requireAuth, listCoTravellers);
authRouter.post("/me/travellers", requireAuth, createCoTraveller);
authRouter.put("/me/travellers/:id", requireAuth, updateCoTraveller);
authRouter.delete("/me/travellers/:id", requireAuth, deleteCoTraveller);
authRouter.put("/password/change", requireAuth, changePassword);
authRouter.post("/password/forgot", authRateLimit, forgotPassword);
authRouter.post("/password/reset", authRateLimit, resetPassword);
authRouter.post("/bootstrap-admin", authRateLimit, bootstrapAdmin);
