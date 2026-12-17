import type { RequestHandler } from "express";
import { z } from "zod";
import { BookingRequest } from "../models/BookingRequest";
import { Enquiry } from "../models/Enquiry";
import { PaymentAttempt, type PaymentGateway, type PaymentAttemptStatus } from "../models/PaymentAttempt";

const paymentListQuery = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(50),
  status: z.enum(["pending", "paid", "failed"]).optional(),
  gateway: z.enum(["paypal", "cashfree", "ccavenue", "sabpaisa"]).optional(),
}).strict();

export const listAdminPayments: RequestHandler = async (req, res) => {
  const query = paymentListQuery.parse(req.query);
  const filter: { status?: PaymentAttemptStatus; gateway?: PaymentGateway } = {};
  if (query.status) filter.status = query.status;
  if (query.gateway) filter.gateway = query.gateway;

  const [attempts, total, statusCounts, paidTotals, totalPayments] = await Promise.all([
    PaymentAttempt.find(filter)
      .sort({ createdAt: -1 })
      .skip((query.page - 1) * query.limit)
      .limit(query.limit)
      .lean(),
    PaymentAttempt.countDocuments(filter),
    PaymentAttempt.aggregate<{ _id: PaymentAttemptStatus; count: number }>([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]),
    PaymentAttempt.aggregate<{ _id: string; amount: number }>([
      { $match: { status: "paid" } },
      { $group: { _id: "$currency", amount: { $sum: "$amount" } } },
      { $sort: { _id: 1 } },
    ]),
    PaymentAttempt.countDocuments(),
  ]);
  const bookingIds = attempts.flatMap((attempt) => attempt.bookingRequestId ? [attempt.bookingRequestId] : []);
  const enquiryIds = attempts.flatMap((attempt) => attempt.enquiryId ? [attempt.enquiryId] : []);
  const [bookings, enquiries] = await Promise.all([
    BookingRequest.find({ _id: { $in: bookingIds } })
    .select("_id customerName email service")
    .lean(),
    Enquiry.find({ _id: { $in: enquiryIds } }).select("_id type subject fields").lean(),
  ]);
  const bookingById = new Map(bookings.map((booking) => [String(booking._id), booking]));
  const enquiryById = new Map(enquiries.map((enquiry) => [String(enquiry._id), enquiry]));
  const counts = Object.fromEntries(statusCounts.map(({ _id, count }) => [_id, count]));

  res.json({
    ok: true,
    data: {
      items: attempts.map((attempt) => {
        const booking = attempt.bookingRequestId ? bookingById.get(String(attempt.bookingRequestId)) : undefined;
        const enquiry = attempt.enquiryId ? enquiryById.get(String(attempt.enquiryId)) : undefined;
        const fields = enquiry?.fields instanceof Map ? Object.fromEntries(enquiry.fields) : enquiry?.fields ?? {};
        const email = Object.entries(fields).find(([key]) =>
          ["email", "customeremail"].includes(key.toLowerCase().replace(/[^a-z]/g, "")),
        )?.[1] ?? "";
        const name = Object.entries(fields).find(([key]) =>
          ["name", "fullname", "customername"].includes(key.toLowerCase().replace(/[^a-z]/g, "")),
        )?.[1] ?? "";
        return {
          id: String(attempt._id),
          sourceType: attempt.guestName ? "guest" : attempt.enquiryId ? "enquiry" : "booking",
          sourceId: String(attempt.enquiryId ?? attempt.bookingRequestId ?? attempt._id),
          customerName: attempt.guestName ?? booking?.customerName ?? (name || "Customer unavailable"),
          customerEmail: attempt.guestEmail ?? booking?.email ?? email,
          service: booking?.service ?? enquiry?.type ?? (attempt.guestName ? "direct payment" : "unknown"),
          subject: enquiry?.subject,
          gateway: attempt.gateway,
          status: attempt.status,
          amount: attempt.amount,
          currency: attempt.currency,
          createdAt: attempt.createdAt,
        };
      }),
      summary: {
        total: totalPayments,
        paid: counts.paid ?? 0,
        pending: counts.pending ?? 0,
        failed: counts.failed ?? 0,
        paidTotals: paidTotals.map(({ _id, amount }) => ({ currency: _id, amount })),
      },
      pagination: {
        page: query.page,
        limit: query.limit,
        total,
        pages: Math.ceil(total / query.limit),
      },
    },
  });
};
