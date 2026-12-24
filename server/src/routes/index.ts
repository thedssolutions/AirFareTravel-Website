import { Router } from "express";
import mongoose from "mongoose";
import { adminBusesRouter, busesRouter } from "./buses.routes";
import { adminCabsRouter, cabsRouter } from "./cabs.routes";
import { adminCruisesRouter, cruisesRouter } from "./cruises.routes";
import { adminFlightsRouter, flightsRouter } from "./flights.routes";
import { adminHolidaysRouter, holidaysRouter } from "./holidays.routes";
import { adminHotelsRouter, hotelsRouter } from "./hotels.routes";
import { authRouter } from "./auth.routes";
import { adminBookingRequestRouter, bookingRequestRouter } from "./booking.routes";
import { wishlistRouter } from "./wishlist.routes";
import { enquiryRouter } from "./enquiry.routes";
import { adminRouter } from "./admin.routes";
import { publicBlogRouter } from "./blog.routes";
import { getPublishedContent, getPublishedPageBySlug } from "../controllers/content.controller";
import { paymentRouter } from "./payment.routes";

export const apiRouter = Router();

apiRouter.get("/health", (_req, res) => {
  const databaseConnected = mongoose.connection.readyState === 1;
  res.status(databaseConnected ? 200 : 503).json({
    ok: databaseConnected,
    data: {
      status: databaseConnected ? "healthy" : "database_unavailable",
      database: databaseConnected ? "connected" : "disconnected",
    },
  });
});

apiRouter.use("/enquiries", enquiryRouter);
apiRouter.use("/blogs", publicBlogRouter);
apiRouter.get("/content/:key", getPublishedContent);
apiRouter.get("/pages/:slug", getPublishedPageBySlug);
apiRouter.use("/admin", adminRouter);
apiRouter.use("/auth", authRouter);
apiRouter.use("/wishlist", wishlistRouter);
apiRouter.use("/booking-requests", bookingRequestRouter);
apiRouter.use("/payments", paymentRouter);
apiRouter.use("/admin/booking-requests", adminBookingRequestRouter);
apiRouter.use("/flights", flightsRouter);
apiRouter.use("/hotels", hotelsRouter);
apiRouter.use("/buses", busesRouter);
apiRouter.use("/cabs", cabsRouter);
apiRouter.use("/cruises", cruisesRouter);
apiRouter.use("/holidays", holidaysRouter);
apiRouter.use("/admin/catalog/flights", adminFlightsRouter);
apiRouter.use("/admin/catalog/hotels", adminHotelsRouter);
apiRouter.use("/admin/catalog/buses", adminBusesRouter);
apiRouter.use("/admin/catalog/cabs", adminCabsRouter);
apiRouter.use("/admin/catalog/cruises", adminCruisesRouter);
apiRouter.use("/admin/catalog/holidays", adminHolidaysRouter);
