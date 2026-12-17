import type { RequestHandler } from "express";
import { createHmac, timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { BookingRequest } from "../models/BookingRequest";
import { Enquiry } from "../models/Enquiry";
import { PaymentAttempt } from "../models/PaymentAttempt";
import { User } from "../models/User";
import { beginProviderCheckout, paymentGateways, validateCcavenueCallback, validateSabpaisaCallback, verifyProviderPayment } from "../services/payments";
import { AppError } from "../utils/app-error";
import { env } from "../config/env";
import { guestPaymentSchema } from "../validators/payment.validators";

const createPaymentSchema = z.object({
  bookingRequestId: z.string().regex(/^[a-f\d]{24}$/i).optional(),
  enquiryId: z.string().regex(/^[a-f\d]{24}$/i).optional(),
  gateway: z.enum(["paypal", "cashfree", "ccavenue", "sabpaisa"]),
}).strict().refine((value) => Boolean(value.bookingRequestId) !== Boolean(value.enquiryId));

function validId(value: unknown): value is string {
  return typeof value === "string" && /^[a-f\d]{24}$/i.test(value);
}

function getCallbackField(body: unknown, ...keys: string[]): string | undefined {
  if (!body || typeof body !== "object") return undefined;
  for (const key of keys) {
    const value = (body as Record<string, unknown>)[key];
    if (typeof value === "string" && value.length > 0) return value;
  }
  return undefined;
}

async function setAttemptResult(attemptId: string, outcome: "pending" | "paid" | "failed"): Promise<void> {
  const attempt = await PaymentAttempt.findById(attemptId);
  if (!attempt) throw new AppError(404, "PAYMENT_NOT_FOUND", "This payment attempt was not found.");
  if (attempt.status === "paid") return;
  if (attempt.status !== "pending") {
    throw new AppError(409, "PAYMENT_ATTEMPT_EXPIRED", "This payment attempt is no longer active. Start a new payment.");
  }
  if (outcome === "pending") return;
  if (outcome === "failed") {
    await PaymentAttempt.updateOne({ _id: attempt.id, status: "pending" }, { $set: { status: "failed" } });
    if (attempt.enquiryId) {
      await Enquiry.updateOne(
        { _id: attempt.enquiryId, activePaymentAttemptId: attempt._id },
        { $unset: { activePaymentAttemptId: 1 } },
      );
    } else if (attempt.bookingRequestId) {
      await BookingRequest.updateOne(
        { _id: attempt.bookingRequestId, activePaymentAttemptId: attempt._id },
        { $unset: { activePaymentAttemptId: 1 } },
      );
    }
    return;
  }

  if (attempt.enquiryId) {
    if (!attempt.userId) throw new AppError(409, "PAYMENT_SOURCE_MISSING", "This payment is missing its customer account.");
    const enquiryResult = await Enquiry.updateOne(
      {
        _id: attempt.enquiryId,
        customerUserId: attempt.userId,
        paymentStatus: "unpaid",
        payableAmount: attempt.amount,
        payableCurrency: attempt.currency,
        activePaymentAttemptId: attempt._id,
      },
      { $set: { paymentStatus: "paid", completedPaymentAttemptId: attempt._id }, $unset: { activePaymentAttemptId: 1 } },
    );
    if (enquiryResult.modifiedCount !== 1) {
      const enquiry = await Enquiry.findById(attempt.enquiryId).select("paymentStatus completedPaymentAttemptId");
      if (enquiry?.paymentStatus === "paid" && enquiry.completedPaymentAttemptId?.toString() === attempt.id) {
        await PaymentAttempt.updateOne({ _id: attempt.id, status: "pending" }, { $set: { status: "paid" } });
        return;
      }
      if (enquiry?.paymentStatus === "paid") {
        await PaymentAttempt.updateOne({ _id: attempt.id, status: "pending" }, { $set: { status: "failed" } });
        throw new AppError(409, "PAYMENT_ALREADY_COMPLETED", "This enquiry has already been paid. Contact support if you were charged again.");
      }
      throw new AppError(409, "ENQUIRY_NOT_PAYABLE", "This enquiry is no longer payable. Contact travel support.");
    }
    await PaymentAttempt.updateOne({ _id: attempt.id, status: "pending" }, { $set: { status: "paid" } });
    return;
  }
  if (!attempt.bookingRequestId) {
    if (attempt.userId || !attempt.guestName || !attempt.guestEmail || !attempt.guestPhone) {
      throw new AppError(409, "PAYMENT_SOURCE_MISSING", "This payment is missing its payer details.");
    }
    await PaymentAttempt.updateOne({ _id: attempt.id, status: "pending" }, { $set: { status: "paid" } });
    return;
  }
  if (!attempt.userId) throw new AppError(409, "PAYMENT_SOURCE_MISSING", "This payment is missing its customer account.");

  const bookingResult = await BookingRequest.updateOne(
    {
      _id: attempt.bookingRequestId,
      userId: attempt.userId,
      status: "accepted",
      paymentStatus: "unpaid",
      payableAmount: attempt.amount,
      payableCurrency: attempt.currency,
      activePaymentAttemptId: attempt._id,
    },
    { $set: { paymentStatus: "paid", completedPaymentAttemptId: attempt._id }, $unset: { activePaymentAttemptId: 1 } },
  );
  if (bookingResult.modifiedCount !== 1) {
    const booking = await BookingRequest.findById(attempt.bookingRequestId)
      .select("paymentStatus completedPaymentAttemptId");
    if (booking?.paymentStatus === "paid" && booking.completedPaymentAttemptId?.toString() === attempt.id) {
      await PaymentAttempt.updateOne({ _id: attempt.id, status: "pending" }, { $set: { status: "paid" } });
      return;
    }
    if (booking?.paymentStatus === "paid") {
      await PaymentAttempt.updateOne({ _id: attempt.id, status: "pending" }, { $set: { status: "failed" } });
      throw new AppError(409, "BOOKING_ALREADY_PAID", "This booking has already been paid. Contact support if you were charged again.");
    }
    throw new AppError(409, "BOOKING_NOT_PAYABLE", "The booking is no longer payable. Contact travel support.");
  }
  await PaymentAttempt.updateOne({ _id: attempt.id, status: "pending" }, { $set: { status: "paid" } });
}

export const getPaymentOptions: RequestHandler = (_req, res) => {
  res.json({ ok: true, data: { gateways: paymentGateways() } });
};

export const createGuestPayment: RequestHandler = async (req, res) => {
  const input = guestPaymentSchema.parse(req.body);
  const phoneDigits = input.phone.replace(/\D/g, "");
  const phone = phoneDigits.slice(-10);
  if (phone.length !== 10) {
    throw new AppError(400, "INVALID_CUSTOMER_PHONE", "Enter a valid 10-digit mobile number.");
  }

  const attempt = await PaymentAttempt.create({
    gateway: input.gateway,
    status: "pending",
    amount: input.amount,
    currency: input.currency,
    guestName: input.name,
    guestEmail: input.email,
    guestPhone: input.phone,
  });
  try {
    const checkout = await beginProviderCheckout(input.gateway, attempt, {
      customerName: input.name,
      email: input.email,
      phone,
    });
    attempt.providerOrderId = checkout.providerOrderId;
    await attempt.save();
    res.status(201).json({ ok: true, data: { attemptId: attempt.id, checkout } });
  } catch (error) {
    await PaymentAttempt.updateOne({ _id: attempt.id, status: "pending" }, { $set: { status: "failed" } });
    throw error;
  }
};

export const listPayableBookings: RequestHandler = async (req, res) => {
  if (!req.auth) throw new AppError(401, "AUTHENTICATION_REQUIRED", "Sign in to continue.");
  const [requests, enquiries] = await Promise.all([
    BookingRequest.find({
      userId: req.auth.userId,
      status: "accepted",
      paymentStatus: "unpaid",
      payableAmount: { $gt: 0 },
      payableCurrency: { $type: "string" },
    }).sort({ updatedAt: -1 }).select("_id service travelDetails payableAmount payableCurrency updatedAt").lean(),
    Enquiry.find({
      customerUserId: req.auth.userId,
      paymentStatus: "unpaid",
      payableAmount: { $gt: 0 },
      payableCurrency: { $type: "string" },
    }).sort({ updatedAt: -1 }).select("_id type subject fields payableAmount payableCurrency updatedAt"),
  ]);

  const items = [
    ...requests.map((request) => ({
      sourceType: "booking" as const,
      id: String(request._id),
      service: request.service,
      travelDetails: request.travelDetails,
      amount: request.payableAmount,
      currency: request.payableCurrency,
      updatedAt: request.updatedAt,
    })),
    ...enquiries.map((enquiry) => ({
      sourceType: "enquiry" as const,
      id: enquiry.id,
      service: enquiry.type,
      subject: enquiry.subject,
      travelDetails: Object.fromEntries(enquiry.fields),
      amount: enquiry.payableAmount!,
      currency: enquiry.payableCurrency!,
      updatedAt: enquiry.updatedAt,
    })),
  ].sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());

  res.json({
    ok: true,
    data: {
      items,
      gateways: paymentGateways(),
    },
  });
};

export const createPayment: RequestHandler = async (req, res) => {
  if (!req.auth) throw new AppError(401, "AUTHENTICATION_REQUIRED", "Sign in to continue.");
  const input = createPaymentSchema.parse(req.body);
  const booking = input.bookingRequestId
    ? await BookingRequest.findOne({ _id: input.bookingRequestId, userId: req.auth.userId })
    : null;
  const enquiry = input.enquiryId
    ? await Enquiry.findOne({ _id: input.enquiryId, customerUserId: req.auth.userId })
    : null;
  let amount: number;
  let currency: string;
  let payer: { customerName: string; email: string; phone: string };
  if (input.bookingRequestId) {
    if (!booking) throw new AppError(404, "BOOKING_NOT_FOUND", "This booking request was not found.");
    if (booking.status !== "accepted" || booking.paymentStatus !== "unpaid" || !booking.payableAmount || !booking.payableCurrency) {
      throw new AppError(409, "BOOKING_NOT_PAYABLE", "Only an accepted, unpaid request with an admin-confirmed amount can be paid.");
    }
    amount = booking.payableAmount;
    currency = booking.payableCurrency;
    payer = { customerName: booking.customerName, email: booking.email, phone: booking.phone };
  } else {
    if (!enquiry) throw new AppError(404, "ENQUIRY_NOT_FOUND", "This enquiry was not found.");
    if (enquiry.paymentStatus !== "unpaid" || !enquiry.payableAmount || !enquiry.payableCurrency) {
      throw new AppError(409, "ENQUIRY_NOT_PAYABLE", "This enquiry does not have an active payment due.");
    }
    const user = await User.findOne({ _id: req.auth.userId, role: "customer" }).select("name email phone");
    if (!user) throw new AppError(404, "CUSTOMER_ACCOUNT_NOT_FOUND", "Your customer account could not be found.");
    amount = enquiry.payableAmount;
    currency = enquiry.payableCurrency;
    payer = { customerName: user.name, email: user.email, phone: user.phone };
  }
  const sourceId = booking?.id ?? enquiry!.id;
  const activeAttempt = await PaymentAttempt.findOne({
    ...(booking ? { bookingRequestId: sourceId } : { enquiryId: sourceId }),
    status: "pending",
  });
  if (activeAttempt) {
    throw new AppError(409, "PAYMENT_IN_PROGRESS", "A payment attempt is still open. Complete it or contact support before starting another.");
  }

  let attempt;
  try {
    attempt = await PaymentAttempt.create({
      ...(booking ? { bookingRequestId: booking._id } : { enquiryId: enquiry!._id }),
      userId: req.auth.userId,
      gateway: input.gateway,
      status: "pending",
      amount,
      currency,
    });
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === 11000) {
      throw new AppError(409, "PAYMENT_IN_PROGRESS", "A payment attempt is already open for this payment.");
    }
    throw error;
  }
  try {
    const claimedSource = booking
      ? await BookingRequest.updateOne(
        {
          _id: booking._id,
          userId: req.auth.userId,
          status: "accepted",
          paymentStatus: "unpaid",
          payableAmount: amount,
          payableCurrency: currency,
          activePaymentAttemptId: null,
        },
        { $set: { activePaymentAttemptId: attempt._id } },
      )
      : await Enquiry.updateOne(
        {
          _id: enquiry!._id,
          customerUserId: req.auth.userId,
          paymentStatus: "unpaid",
          payableAmount: amount,
          payableCurrency: currency,
          activePaymentAttemptId: null,
        },
        { $set: { activePaymentAttemptId: attempt._id } },
      );
    if (claimedSource.modifiedCount !== 1) {
      await PaymentAttempt.updateOne({ _id: attempt.id }, { $set: { status: "failed" } });
      throw new AppError(409, "PAYMENT_NOT_PAYABLE", "The payment details changed or another payment is in progress. Reload and try again.");
    }
    const checkout = await beginProviderCheckout(input.gateway, attempt, payer);
    attempt.providerOrderId = checkout.providerOrderId;
    await attempt.save();
    res.status(201).json({ ok: true, data: { attemptId: attempt.id, checkout } });
  } catch (error) {
    await PaymentAttempt.updateOne({ _id: attempt.id, status: "pending" }, { $set: { status: "failed" } });
    if (booking) {
      await BookingRequest.updateOne(
        { _id: booking._id, activePaymentAttemptId: attempt._id },
        { $unset: { activePaymentAttemptId: 1 } },
      );
    } else {
      await Enquiry.updateOne(
        { _id: enquiry!._id, activePaymentAttemptId: attempt._id },
        { $unset: { activePaymentAttemptId: 1 } },
      );
    }
    throw error;
  }
};

export const verifyPayment: RequestHandler = async (req, res) => {
  if (!req.auth) throw new AppError(401, "AUTHENTICATION_REQUIRED", "Sign in to continue.");
  const attemptId = String(req.params.id);
  if (!validId(attemptId)) throw new AppError(400, "INVALID_ID", "The payment reference is invalid.");
  const attempt = await PaymentAttempt.findOne({ _id: attemptId, userId: req.auth.userId });
  if (!attempt) throw new AppError(404, "PAYMENT_NOT_FOUND", "This payment attempt was not found.");
  if (attempt.status === "paid" || attempt.status === "failed") {
    res.json({ ok: true, data: { status: attempt.status } });
    return;
  }
  const outcome = await verifyProviderPayment(attempt, req.body?.providerOrderId);
  await setAttemptResult(attempt.id, outcome);
  const updated = await PaymentAttempt.findById(attempt._id).select("status");
  res.json({ ok: true, data: { status: updated?.status ?? outcome } });
};

export const verifyGuestPayment: RequestHandler = async (req, res) => {
  const attemptId = String(req.params.id);
  if (!validId(attemptId)) throw new AppError(400, "INVALID_ID", "The payment reference is invalid.");
  const attempt = await PaymentAttempt.findOne({
    _id: attemptId,
    userId: { $exists: false },
    bookingRequestId: { $exists: false },
    enquiryId: { $exists: false },
    guestName: { $exists: true },
  });
  if (!attempt) throw new AppError(404, "PAYMENT_NOT_FOUND", "This guest payment was not found.");
  if (attempt.status === "paid" || attempt.status === "failed") {
    res.json({ ok: true, data: { status: attempt.status } });
    return;
  }
  const providerOrderId = z.string().max(128).optional().parse(req.body?.providerOrderId);
  const outcome = await verifyProviderPayment(attempt, providerOrderId);
  await setAttemptResult(attempt.id, outcome);
  const updated = await PaymentAttempt.findById(attempt._id).select("status");
  res.json({ ok: true, data: { status: updated?.status ?? outcome } });
};

function paymentReturnUrl(attemptId: string, gateway: string, outcome: "paid" | "failed" | "pending", guest = false): string {
  const url = new URL(env.PAYMENT_RETURN_URL);
  if (guest) {
    url.pathname = "/payment-result";
    url.search = "";
    url.hash = "";
  }
  url.searchParams.set("attemptId", attemptId);
  url.searchParams.set("gateway", gateway);
  url.searchParams.set("result", outcome);
  return url.toString();
}

export const handleCcavenueCallback: RequestHandler = async (req, res) => {
  const attemptId = String(req.query.attemptId ?? "");
  if (!validId(attemptId)) throw new AppError(400, "INVALID_ID", "The payment reference is invalid.");
  const attempt = await PaymentAttempt.findOne({ _id: attemptId, gateway: "ccavenue" });
  if (!attempt) throw new AppError(404, "PAYMENT_NOT_FOUND", "This payment attempt was not found.");
  const encryptedResponse = getCallbackField(req.body, "encResp");
  if (!encryptedResponse) throw new AppError(400, "INVALID_PAYMENT_CALLBACK", "CCAvenue did not return a payment result.");
  const outcome = validateCcavenueCallback(attempt, encryptedResponse);
  await setAttemptResult(attempt.id, outcome);
  res.redirect(303, paymentReturnUrl(attempt.id, attempt.gateway, outcome, !attempt.userId));
};

export const handleSabpaisaCallback: RequestHandler = async (req, res) => {
  const attemptId = String(req.query.attemptId ?? "");
  if (!validId(attemptId)) throw new AppError(400, "INVALID_ID", "The payment reference is invalid.");
  const attempt = await PaymentAttempt.findOne({ _id: attemptId, gateway: "sabpaisa" });
  if (!attempt) throw new AppError(404, "PAYMENT_NOT_FOUND", "This payment attempt was not found.");
  const encryptedResponse = getCallbackField(req.body, "encResponse", "encData");
  const clientCode = getCallbackField(req.body, "clientCode");
  if (!encryptedResponse || !clientCode) {
    throw new AppError(400, "INVALID_PAYMENT_CALLBACK", "SabPaisa did not return a payment result.");
  }
  const outcome = validateSabpaisaCallback(attempt, clientCode, encryptedResponse);
  await setAttemptResult(attempt.id, outcome);
  res.redirect(303, paymentReturnUrl(attempt.id, attempt.gateway, outcome, !attempt.userId));
};

export const handleCashfreeWebhook: RequestHandler = async (req, res) => {
  if (!env.paymentGatewaysConfigured.cashfree) {
    throw new AppError(503, "PAYMENT_GATEWAY_UNAVAILABLE", "Cashfree webhook processing is not configured.");
  }
  const signature = req.header("x-webhook-signature");
  const timestamp = req.header("x-webhook-timestamp");
  const rawBody = (req as typeof req & { rawBody?: Buffer }).rawBody;
  if (!signature || !timestamp || !rawBody) {
    throw new AppError(400, "INVALID_PAYMENT_CALLBACK", "Cashfree webhook signature is missing.");
  }
  const expected = createHmac("sha256", env.CASHFREE_CLIENT_SECRET!)
    .update(timestamp)
    .update(rawBody)
    .digest();
  let received: Buffer;
  try {
    received = Buffer.from(signature, "base64");
  } catch {
    throw new AppError(401, "INVALID_PAYMENT_SIGNATURE", "Cashfree webhook signature is invalid.");
  }
  if (received.length !== expected.length || !timingSafeEqual(received, expected)) {
    throw new AppError(401, "INVALID_PAYMENT_SIGNATURE", "Cashfree webhook signature is invalid.");
  }

  const event = req.body as {
    type?: unknown;
    data?: {
      order?: { order_id?: unknown; order_amount?: unknown; order_currency?: unknown };
      payment?: { payment_status?: unknown; payment_amount?: unknown; payment_currency?: unknown };
    };
  };
  const order = event?.data?.order;
  const payment = event?.data?.payment;
  if (
    typeof order?.order_id !== "string" ||
    typeof order.order_amount !== "number" ||
    typeof order.order_currency !== "string" ||
    typeof payment?.payment_amount !== "number" ||
    typeof payment.payment_currency !== "string" ||
    typeof payment.payment_status !== "string"
  ) {
    throw new AppError(400, "INVALID_PAYMENT_CALLBACK", "Cashfree webhook data is incomplete.");
  }
  const attempt = await PaymentAttempt.findOne({ _id: order.order_id, gateway: "cashfree" });
  if (!attempt) throw new AppError(404, "PAYMENT_NOT_FOUND", "This payment attempt was not found.");
  if (
    order.order_currency !== attempt.currency ||
    payment.payment_currency !== attempt.currency ||
    !Number.isFinite(order.order_amount) ||
    !Number.isFinite(payment.payment_amount) ||
    Math.abs(order.order_amount - attempt.amount) > 0.000001 ||
    Math.abs(payment.payment_amount - attempt.amount) > 0.000001
  ) {
    throw new AppError(400, "PAYMENT_AMOUNT_MISMATCH", "Cashfree payment amount or currency does not match the booking.");
  }
  if (payment.payment_status === "SUCCESS") {
    await setAttemptResult(attempt.id, "paid");
  }
  res.status(200).json({ ok: true });
};
