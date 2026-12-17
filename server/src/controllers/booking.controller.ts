import type { RequestHandler } from "express";
import { BookingRequest } from "../models/BookingRequest";
import { getTravelOfferModel } from "../models/TravelOffer";
import { User } from "../models/User";
import { AppError } from "../utils/app-error";
import { validatePayableAmountCurrency } from "../utils/payment-amount";
import { createBookingRequestSchema, updateBookingRequestSchema } from "../validators/booking.validators";

export const createBookingRequest: RequestHandler = async (req, res) => {
  const input = createBookingRequestSchema.parse(req.body);
  const Offer = getTravelOfferModel(input.service);
  const offer = input.offerId
    ? await Offer.findOne({ _id: input.offerId, service: input.service, active: true })
    : null;

  if (input.offerId && !offer) {
    throw new AppError(404, "OFFER_NOT_AVAILABLE", "This travel option is no longer available.");
  }

  const user = req.auth ? await User.findById(req.auth.userId).select("_id") : null;
  const request = await BookingRequest.create({
    ...input,
    userId: user?._id,
    priceSnapshot: offer
      ? { name: offer.name, amount: offer.price, currency: offer.currency, unit: offer.priceUnit }
      : undefined,
  });

  res.status(202).json({
    ok: true,
    data: {
      id: request.id,
      status: request.status,
      message: "Your booking request was received. This is not a confirmed booking or ticket.",
    },
  });
};

export const listBookingRequests: RequestHandler = async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 50));
  const allowedStatuses = ["pending", "contacted", "accepted", "declined", "cancelled"];
  const status = req.query.status;
  if (status !== undefined && (typeof status !== "string" || !allowedStatuses.includes(status))) {
    throw new AppError(400, "INVALID_STATUS", "The booking request status filter is invalid.");
  }
  const filter = status ? { status } : {};
  const [items, total] = await Promise.all([
    BookingRequest.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    BookingRequest.countDocuments(filter),
  ]);
  res.json({ ok: true, data: { items, pagination: { page, limit, total, pages: Math.ceil(total / limit) } } });
};

export const listMyBookingRequests: RequestHandler = async (req, res) => {
  if (!req.auth) throw new AppError(401, "AUTHENTICATION_REQUIRED", "Sign in to continue.");
  const requests = await BookingRequest.find({ userId: req.auth.userId })
    .sort({ createdAt: -1 });
  const items = requests.map((request) => {
    const data = request.toObject({ flattenMaps: true });
    return {
      id: request.id,
      service: request.service,
      status: request.status,
      travelDetails: data.travelDetails,
      priceSnapshot: request.priceSnapshot,
      createdAt: request.createdAt,
    };
  });
  res.json({ ok: true, data: { items } });
};

export const updateBookingRequest: RequestHandler = async (req, res) => {
  const id = String(req.params.id);
  if (!/^[a-f\d]{24}$/i.test(id)) {
    throw new AppError(400, "INVALID_ID", "The booking request ID is invalid.");
  }
  const input = updateBookingRequestSchema.parse(req.body);
  if (input.payableAmount !== undefined && input.payableCurrency) {
    validatePayableAmountCurrency(input.payableAmount, input.payableCurrency);
  }
  const item = await BookingRequest.findById(id);
  if (!item) throw new AppError(404, "BOOKING_REQUEST_NOT_FOUND", "This booking request was not found.");
  if (item.paymentStatus === "paid" && input.status !== "accepted") {
    throw new AppError(409, "PAYMENT_ALREADY_COMPLETED", "A paid request cannot be moved to another status.");
  }
  if (item.paymentStatus === "paid" &&
    ((input.payableAmount !== undefined && input.payableAmount !== item.payableAmount) ||
      (input.payableCurrency !== undefined && input.payableCurrency !== item.payableCurrency))) {
    throw new AppError(409, "PAYMENT_ALREADY_COMPLETED", "The amount and currency cannot be changed after payment.");
  }
  if (item.activePaymentAttemptId && (
    input.status !== "accepted" ||
    (input.payableAmount !== undefined && input.payableAmount !== item.payableAmount) ||
    (input.payableCurrency !== undefined && input.payableCurrency !== item.payableCurrency)
  )) {
    throw new AppError(409, "PAYMENT_IN_PROGRESS", "The booking cannot be changed while a payment is in progress.");
  }
  const update: Record<string, unknown> = { status: input.status };
  if (item.paymentStatus === undefined) update.paymentStatus = "unpaid";
  if (input.payableAmount !== undefined) update.payableAmount = input.payableAmount;
  if (input.payableCurrency !== undefined) update.payableCurrency = input.payableCurrency;
  const updatedItem = await BookingRequest.findOneAndUpdate(
    { _id: item._id, activePaymentAttemptId: null, paymentStatus: item.paymentStatus, status: item.status },
    { $set: update },
    { new: true, runValidators: true },
  );
  if (!updatedItem) {
    const currentItem = await BookingRequest.findById(id).select("activePaymentAttemptId");
    if (currentItem?.activePaymentAttemptId) {
      throw new AppError(409, "PAYMENT_IN_PROGRESS", "The booking cannot be changed while a payment is in progress.");
    }
    throw new AppError(409, "BOOKING_UPDATED", "This booking changed while you were editing it. Reload and try again.");
  }
  res.json({ ok: true, data: { item: updatedItem } });
};
