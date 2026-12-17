import { Router, urlencoded } from "express";
import {
  createPayment,
  handleCashfreeWebhook,
  getPaymentOptions,
  handleCcavenueCallback,
  handleSabpaisaCallback,
  createGuestPayment,
  listPayableBookings,
  verifyGuestPayment,
  verifyPayment,
} from "../controllers/payment.controller";
import { authRateLimit } from "../middleware/auth-rate-limit";
import { guestPaymentRateLimit } from "../middleware/payment-rate-limit";
import { requireAuth } from "../middleware/auth";

export const paymentRouter = Router();

paymentRouter.get("/options", requireAuth, getPaymentOptions);
paymentRouter.post("/guest", guestPaymentRateLimit, createGuestPayment);
paymentRouter.post("/guest/:id/verify", guestPaymentRateLimit, verifyGuestPayment);
paymentRouter.get("/payable-bookings", requireAuth, listPayableBookings);
paymentRouter.post("/", requireAuth, authRateLimit, createPayment);
paymentRouter.post("/:id/verify", requireAuth, authRateLimit, verifyPayment);
paymentRouter.post(
  "/webhook/cashfree",
  handleCashfreeWebhook,
);
paymentRouter.post(
  "/callback/ccavenue",
  urlencoded({ extended: false, limit: "25kb" }),
  handleCcavenueCallback,
);
paymentRouter.post(
  "/callback/sabpaisa",
  urlencoded({ extended: false, limit: "25kb" }),
  handleSabpaisaCallback,
);
