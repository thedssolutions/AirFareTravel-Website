import { Schema, model, models } from "mongoose";
import type { BookingPaymentStatus } from "./BookingRequest";

export interface EnquiryRecord {
  type: string;
  subject: string;
  sourcePage?: string;
  fields: Map<string, string>;
  status: "new" | "contacted" | "quoted" | "closed";
  internalNote?: string;
  customerUserId?: Schema.Types.ObjectId;
  payableAmount?: number;
  payableCurrency?: string;
  paymentStatus: "inactive" | BookingPaymentStatus;
  activePaymentAttemptId?: Schema.Types.ObjectId;
  completedPaymentAttemptId?: Schema.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const enquirySchema = new Schema<EnquiryRecord>(
  {
    type: {
      type: String,
      required: true,
      trim: true,
      maxlength: 60,
      index: true,
    },
    subject: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },
    sourcePage: {
      type: String,
      trim: true,
      maxlength: 200,
    },
    fields: {
      type: Map,
      of: String,
      required: true,
    },
    status: {
      type: String,
      enum: ["new", "contacted", "quoted", "closed"],
      default: "new",
      index: true,
    },
    internalNote: { type: String, trim: true, maxlength: 2000, default: "" },
    customerUserId: { type: Schema.Types.ObjectId, ref: "User", index: true },
    payableAmount: { type: Number, min: 0 },
    payableCurrency: { type: String, uppercase: true, match: /^[A-Z]{3}$/ },
    paymentStatus: { type: String, enum: ["inactive", "unpaid", "paid"], default: "inactive", index: true },
    activePaymentAttemptId: { type: Schema.Types.ObjectId, ref: "PaymentAttempt" },
    completedPaymentAttemptId: { type: Schema.Types.ObjectId, ref: "PaymentAttempt" },
  },
  {
    timestamps: true,
    versionKey: false,
    strict: "throw",
  },
);

enquirySchema.index({ createdAt: -1 });

export const Enquiry = models.Enquiry ?? model<EnquiryRecord>("Enquiry", enquirySchema);
