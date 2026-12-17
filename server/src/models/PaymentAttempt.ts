import { Schema, model, models } from "mongoose";
export type PaymentGateway = "paypal" | "cashfree" | "ccavenue" | "sabpaisa";

export type PaymentAttemptStatus = "pending" | "paid" | "failed";

export interface PaymentAttemptRecord {
  bookingRequestId?: Schema.Types.ObjectId;
  enquiryId?: Schema.Types.ObjectId;
  userId?: Schema.Types.ObjectId;
  guestName?: string;
  guestEmail?: string;
  guestPhone?: string;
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
    userId: { type: Schema.Types.ObjectId, ref: "User", index: true },
    guestName: { type: String, trim: true, maxlength: 100 },
    guestEmail: { type: String, trim: true, lowercase: true, maxlength: 254 },
    guestPhone: { type: String, trim: true, maxlength: 24 },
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
  const hasBooking = Boolean(this.bookingRequestId);
  const hasEnquiry = Boolean(this.enquiryId);
  const hasGuest = Boolean(this.guestName && this.guestEmail && this.guestPhone);
  const sourceCount = Number(hasBooking) + Number(hasEnquiry) + Number(hasGuest);
  if (sourceCount !== 1 || (!hasGuest && !this.userId) || (hasGuest && this.userId)) {
    throw new Error("A payment attempt must belong to one booking, enquiry, or guest payer.");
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
