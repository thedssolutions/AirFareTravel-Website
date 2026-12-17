import { Router } from "express";
import { createBookingRequest, listBookingRequests, listMyBookingRequests, updateBookingRequest } from "../controllers/booking.controller";
import { authRateLimit } from "../middleware/auth-rate-limit";
import { enquiryRateLimit } from "../middleware/enquiry-rate-limit";
import { optionalAuth, requireAuth, requirePermission, requireStaff } from "../middleware/auth";

export const bookingRequestRouter = Router();
export const adminBookingRequestRouter = Router();

bookingRequestRouter.get("/mine", requireAuth, listMyBookingRequests);
bookingRequestRouter.post("/", optionalAuth, enquiryRateLimit, createBookingRequest);

adminBookingRequestRouter.use(requireAuth, requireStaff, requirePermission("bookingRequests"));
adminBookingRequestRouter.get("/", authRateLimit, listBookingRequests);
adminBookingRequestRouter.patch("/:id", authRateLimit, updateBookingRequest);
