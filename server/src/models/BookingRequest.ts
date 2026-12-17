import { Schema, model, models } from "mongoose";
import type { OfferPriceUnit, OfferService } from "./TravelOffer";

export type BookingRequestStatus = "pending" | "contacted" | "accepted" | "declined" | "cancelled";
export type BookingPaymentStatus = "unpaid" | "paid";

export interface BookingRequestRecord {
  service: OfferService;
  offerId?: Schema.Types.ObjectId;
  userId?: Schema.Types.ObjectId;
  customerName: string;
  email: string;
  phone: string;
  message?: string;
  travelDetails: Record<string, string>;
  priceSnapshot?: {
    name: string;
    amount: number;
    currency: string;
    unit: OfferPriceUnit;
  };
  payableAmount?: number;
  payableCurrency?: string;
  paymentStatus: BookingPaymentStatus;
  activePaymentAttemptId?: Schema.Types.ObjectId;
  completedPaymentAttemptId?: Schema.Types.ObjectId;
  status: BookingRequestStatus;
  createdAt: Date;
  updatedAt: Date;
}

const bookingRequestSchema = new Schema<BookingRequestRecord>(
  {
    service: { type: String, enum: ["flights", "hotels", "buses", "cabs", "cruises", "holidays"], required: true, index: true },
    offerId: { type: Schema.Types.ObjectId, ref: "TravelOffer" },
    userId: { type: Schema.Types.ObjectId, ref: "User", index: true },
    customerName: { type: String, required: true, trim: true, maxlength: 100 },
    email: { type: String, required: true, lowercase: true, trim: true, maxlength: 254 },
    phone: { type: String, required: true, trim: true, maxlength: 30 },
    message: { type: String, trim: true, maxlength: 2000 },
    travelDetails: { type: Map, of: String, required: true },
    priceSnapshot: {
      name: { type: String, trim: true, maxlength: 140 },
      amount: { type: Number, min: 0 },
      currency: { type: String, uppercase: true, match: /^[A-Z]{3}$/ },
      unit: { type: String, enum: ["per_person", "per_night", "per_seat", "per_trip", "per_vehicle", "per_package"] },
    },
    payableAmount: { type: Number, min: 0 },
    payableCurrency: { type: String, uppercase: true, match: /^[A-Z]{3}$/ },
    paymentStatus: { type: String, enum: ["unpaid", "paid"], default: "unpaid", index: true },
    activePaymentAttemptId: { type: Schema.Types.ObjectId, ref: "PaymentAttempt" },
    completedPaymentAttemptId: { type: Schema.Types.ObjectId, ref: "PaymentAttempt" },
    status: {
      type: String,
      enum: ["pending", "contacted", "accepted", "declined", "cancelled"],
      default: "pending",
      index: true,
    },
  },
  { timestamps: true, versionKey: false },
);

bookingRequestSchema.index({ createdAt: -1 });

export const BookingRequest =
  models.BookingRequest ?? model<BookingRequestRecord>("BookingRequest", bookingRequestSchema);
