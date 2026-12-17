import { Schema, model, models } from "mongoose";
export type PaymentGateway = "paypal" | "cashfree" | "ccavenue" | "sabpaisa";

export type PaymentAttemptStatus = "pending" | "paid" | "failed";

export interface PaymentAttemptRecord {
  bookingRequestId?: Schema.Types.ObjectId;
  enquiryId?: Schema.Types.ObjectId;
  userId: Schema.Types.ObjectId;
  gateway: PaymentGateway;
  status: PaymentAttemptStatus;
  amount: number;
  currency: string;
  providerOrderId?: string;
  createdAt: Date;
  updatedAt: Date;
}

const paymentAttemptSchema = new Schema<PaymentAttemptRecord>(
  {
    bookingRequestId: { type: Schema.Types.ObjectId, ref: "BookingRequest" },
    enquiryId: { type: Schema.Types.ObjectId, ref: "Enquiry" },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    gateway: { type: String, enum: ["paypal", "cashfree", "ccavenue", "sabpaisa"], required: true },
    status: { type: String, enum: ["pending", "paid", "failed"], default: "pending", index: true },
    amount: { type: Number, required: true, min: 0 },
    currency: { type: String, required: true, uppercase: true, match: /^[A-Z]{3}$/ },
    providerOrderId: { type: String, trim: true, maxlength: 128 },
  },
  { timestamps: true, versionKey: false },
);
paymentAttemptSchema.set("autoIndex", false);
paymentAttemptSchema.pre("validate", function validatePaymentSource() {
  if (Boolean(this.bookingRequestId) === Boolean(this.enquiryId)) {
    throw new Error("A payment attempt must belong to exactly one booking or enquiry.");
  }
});

paymentAttemptSchema.index(
  { bookingRequestId: 1 },
  { unique: true, partialFilterExpression: { status: "pending", bookingRequestId: { $exists: true } } },
);
paymentAttemptSchema.index(
  { enquiryId: 1 },
  { unique: true, partialFilterExpression: { status: "pending", enquiryId: { $exists: true } } },
);

export const PaymentAttempt =
  models.PaymentAttempt ?? model<PaymentAttemptRecord>("PaymentAttempt", paymentAttemptSchema);
