import { Router } from "express";
import { createEnquiry } from "../controllers/enquiry.controller";
import { enquiryRateLimit } from "../middleware/enquiry-rate-limit";
import { validateEnquiry } from "../validators/enquiry.validator";
import { optionalAuth } from "../middleware/auth";

export const enquiryRouter = Router();

enquiryRouter.post("/", optionalAuth, enquiryRateLimit, validateEnquiry, createEnquiry);
