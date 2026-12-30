import { Router } from "express";
import {
  createSubadmin,
  deleteSubadmin,
  getAdminCustomer,
  getAdminDashboard,
  listAdminCustomers,
  listAdminEnquiries,
  listSubadmins,
  resetSubadminPassword,
  updateSubadmin,
  updateAdminEnquiry,
} from "../controllers/admin.controller";
import { requireAuth, requirePermission, requireRole, requireStaff } from "../middleware/auth";
import { authRateLimit } from "../middleware/auth-rate-limit";
import {
  getAdminContent,
  listAdminContent,
  listContentRevisions,
  saveAdminContentCardImage,
  saveAdminContent,
} from "../controllers/content.controller";
import { adminBlogRouter } from "./blog.routes";
import { adminMediaRouter } from "./media.routes";
import { listAdminPayments } from "../controllers/payment.admin.controller";

export const adminRouter = Router();

adminRouter.use(requireAuth, requireStaff);
adminRouter.get("/dashboard", requirePermission("dashboard"), getAdminDashboard);
adminRouter.get("/payments", requirePermission("bookingRequests"), authRateLimit, listAdminPayments);
adminRouter.get("/enquiries", requirePermission("enquiries"), authRateLimit, listAdminEnquiries);
adminRouter.patch("/enquiries/:id", requirePermission("enquiries"), authRateLimit, updateAdminEnquiry);
adminRouter.get("/customers", requirePermission("customerAccounts"), authRateLimit, listAdminCustomers);
adminRouter.get("/customers/:id", requirePermission("customerAccounts"), authRateLimit, getAdminCustomer);
adminRouter.use("/blogs", requirePermission("websiteCms"), authRateLimit, adminBlogRouter);
adminRouter.use("/media", requirePermission("websiteCms"), adminMediaRouter);
adminRouter.get("/content", requirePermission("websiteCms"), listAdminContent);
adminRouter.patch("/content/:key/card-image", requirePermission("websiteCms"), saveAdminContentCardImage);
adminRouter.get("/content/:key", requirePermission("websiteCms"), getAdminContent);
adminRouter.put("/content/:key", requirePermission("websiteCms"), saveAdminContent);
adminRouter.get("/content/:key/revisions", requirePermission("websiteCms"), listContentRevisions);
const subadminRouter = Router();
subadminRouter.use(requireAuth, requireRole("admin"));
subadminRouter.get("/", listSubadmins);
subadminRouter.post("/", createSubadmin);
subadminRouter.patch("/:id", updateSubadmin);
subadminRouter.put("/:id/password", resetSubadminPassword);
subadminRouter.delete("/:id", deleteSubadmin);
adminRouter.use("/subadmins", subadminRouter);
