import { Router } from "express";
import {
  bootstrapAdmin,
  changePassword,
  forgotPassword,
  getCurrentUser,
  login,
  logout,
  register,
  resetPassword,
  updateProfile,
} from "../controllers/auth.controller";
import { authRateLimit } from "../middleware/auth-rate-limit";
import { requireAuth } from "../middleware/auth";

export const authRouter = Router();

authRouter.post("/register", authRateLimit, register);
authRouter.post("/login", authRateLimit, login);
authRouter.post("/logout", logout);
authRouter.get("/me", requireAuth, getCurrentUser);
authRouter.put("/me", requireAuth, updateProfile);
authRouter.put("/password/change", requireAuth, changePassword);
authRouter.post("/password/forgot", authRateLimit, forgotPassword);
authRouter.post("/password/reset", authRateLimit, resetPassword);
authRouter.post("/bootstrap-admin", authRateLimit, bootstrapAdmin);
