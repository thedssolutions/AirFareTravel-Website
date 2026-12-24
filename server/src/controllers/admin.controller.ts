import type { RequestHandler } from "express";
import bcrypt from "bcryptjs";
import { BookingRequest } from "../models/BookingRequest";
import { Enquiry } from "../models/Enquiry";
import { OFFER_SERVICES, getTravelOfferModel } from "../models/TravelOffer";
import { User } from "../models/User";
import { SiteContent } from "../models/SiteContent";
import { AppError } from "../utils/app-error";
import { validatePayableAmountCurrency } from "../utils/payment-amount";
import {
  adminIdSchema,
  adminListQuerySchema,
  createSubadminSchema,
  resetSubadminPasswordSchema,
  updateSubadminSchema,
  updateEnquirySchema,
} from "../validators/admin.validators";

const enquiryStatuses = ["new", "contacted", "quoted", "closed"] as const;

function escapedRegex(value: string): RegExp {
  return new RegExp(value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
}

function parseId(value: string): string {
  const parsed = adminIdSchema.safeParse(value);
  if (!parsed.success) throw new AppError(400, "INVALID_ID", "The requested ID is invalid.");
  return parsed.data;
}

export const getAdminDashboard: RequestHandler = async (_req, res) => {
  const [customers, enquiryCounts, bookingCounts, activeOffers, cmsCounts] = await Promise.all([
    User.countDocuments({ role: "customer" }),
    Enquiry.aggregate<{ _id: string; count: number }>([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]),
    BookingRequest.aggregate<{ _id: string; count: number }>([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]),
    Promise.all(OFFER_SERVICES.map(async (service) => {
      const Offer = getTravelOfferModel(service);
      return [service, await Offer.countDocuments({ active: true })] as const;
    })),
    SiteContent.aggregate<{ _id: string; count: number }>([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]),
  ]);

  const counts = (items: Array<{ _id: string; count: number }>) =>
    Object.fromEntries(items.map(({ _id, count }) => [_id, count]));

  res.set("Cache-Control", "no-store");
  res.json({
    ok: true,
    data: {
      customers,
      enquiries: { total: enquiryCounts.reduce((sum, item) => sum + item.count, 0), byStatus: counts(enquiryCounts) },
      bookingRequests: { total: bookingCounts.reduce((sum, item) => sum + item.count, 0), byStatus: counts(bookingCounts) },
      activeOffers: Object.fromEntries(activeOffers),
      cms: {
        total: cmsCounts.reduce((sum, item) => sum + item.count, 0),
        byStatus: counts(cmsCounts),
      },
      generatedAt: new Date().toISOString(),
    },
  });
};

export const listAdminEnquiries: RequestHandler = async (req, res) => {
  const query = adminListQuerySchema.parse(req.query);
  if (query.status && !enquiryStatuses.includes(query.status as (typeof enquiryStatuses)[number])) {
    throw new AppError(400, "INVALID_STATUS", "The enquiry status filter is invalid.");
  }
  const baseFilter: Record<string, unknown> = {};
  const andFilters: Record<string, unknown>[] = [];
  if (query.type) {
    const typeRegex = new RegExp(`^${escapedRegex(query.type)}$`, "i");
    andFilters.push({ $or: [{ type: typeRegex }, { "fields.service": typeRegex }] });
  }
  if (query.q) {
    const regex = escapedRegex(query.q);
    andFilters.push({ $or: [
      { type: regex },
      { subject: regex },
      { sourcePage: regex },
      { "fields.service": regex },
      { "fields.name": regex },
      { "fields.fullName": regex },
      { "fields.email": regex },
      { "fields.customerEmail": regex },
      { "fields.phone": regex },
      { "fields.mobile": regex },
      { "fields.from": regex },
      { "fields.to": regex },
      { "fields.origin": regex },
      { "fields.destination": regex },
      { "fields.departureCity": regex },
      { "fields.destinationCity": regex },
      { "fields.route": regex },
    ] });
  }
  if (andFilters.length) baseFilter.$and = andFilters;
  const filter: Record<string, unknown> = { ...baseFilter };
  if (query.status) filter.status = query.status;

  const [items, total, statusCounts, typeGroups] = await Promise.all([
    Enquiry.find(filter).sort({ createdAt: -1 }).skip((query.page - 1) * query.limit).limit(query.limit),
    Enquiry.countDocuments(filter),
    Enquiry.aggregate<{ _id: string; count: number }>([
      { $match: baseFilter },
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]),
    Enquiry.aggregate<{ _id: string }>([
      { $project: { _id: 0, category: { $ifNull: ["$fields.service", "$type"] } } },
      { $group: { _id: { $toLower: "$category" } } },
      { $sort: { _id: 1 } },
    ]),
  ]);

  res.json({
    ok: true,
    data: {
      items: items.map((item) => ({
        id: item.id,
        type: item.type,
        subject: item.subject,
        sourcePage: item.sourcePage,
        fields: Object.fromEntries(item.fields),
        status: item.status,
        internalNote: item.internalNote ?? "",
        payableAmount: item.payableAmount,
        payableCurrency: item.payableCurrency,
        paymentStatus: item.paymentStatus ?? "inactive",
        paymentInProgress: Boolean(item.activePaymentAttemptId),
        createdAt: item.createdAt,
        updatedAt: item.updatedAt,
      })),
      pagination: { page: query.page, limit: query.limit, total, pages: Math.ceil(total / query.limit) },
      statusCounts: Object.fromEntries(statusCounts.map(({ _id, count }) => [_id, count])),
      types: typeGroups.map(({ _id }) => _id),
    },
  });
};

export const updateAdminEnquiry: RequestHandler = async (req, res) => {
  const id = parseId(String(req.params.id));
  const input = updateEnquirySchema.parse(req.body);
  const enquiry = await Enquiry.findById(id);
  if (!enquiry) throw new AppError(404, "ENQUIRY_NOT_FOUND", "This enquiry was not found.");
  const changesPayment = input.paymentActive !== undefined ||
    input.payableAmount !== undefined ||
    input.payableCurrency !== undefined;
  const amountChanged = input.payableAmount !== undefined && input.payableAmount !== enquiry.payableAmount;
  const currencyChanged = input.payableCurrency !== undefined && input.payableCurrency !== enquiry.payableCurrency;
  if (enquiry.paymentStatus === "paid" && changesPayment) {
    throw new AppError(409, "PAYMENT_ALREADY_COMPLETED", "A completed payment cannot be changed.");
  }
  if (enquiry.activePaymentAttemptId && (amountChanged || currencyChanged || input.paymentActive === false)) {
    throw new AppError(409, "PAYMENT_IN_PROGRESS", "The amount cannot be changed while a payment is in progress.");
  }
  const payableAmount = input.payableAmount ?? enquiry.payableAmount;
  const payableCurrency = input.payableCurrency ?? enquiry.payableCurrency;
  if ((input.paymentActive || input.payableAmount !== undefined || input.payableCurrency !== undefined) &&
    payableAmount !== undefined && payableCurrency) {
    validatePayableAmountCurrency(payableAmount, payableCurrency);
  }

  const update: Record<string, unknown> = {};
  if (input.status !== undefined) update.status = input.status;
  if (input.internalNote !== undefined) update.internalNote = input.internalNote;
  if (input.payableAmount !== undefined) update.payableAmount = input.payableAmount;
  if (input.payableCurrency !== undefined) update.payableCurrency = input.payableCurrency;
  if (input.paymentActive === true) {
    let customer = enquiry.customerUserId
      ? await User.findOne({ _id: enquiry.customerUserId, role: "customer" }).select("_id")
      : null;
    if (!customer) {
      const email = [...enquiry.fields.entries()]
        .find(([key]) => ["email", "customeremail"].includes(key.toLowerCase().replace(/[^a-z]/g, "")))?.[1]
        ?.trim().toLowerCase();
      if (!email) {
        throw new AppError(400, "CUSTOMER_EMAIL_REQUIRED", "Add a customer email to this enquiry before activating payment.");
      }
      customer = await User.findOne({ role: "customer", email }).select("_id");
    }
    if (!customer) {
      throw new AppError(409, "CUSTOMER_ACCOUNT_NOT_FOUND", "No customer account matches this enquiry email. The customer must create an account with this email before payment can be activated.");
    }
    update.paymentStatus = "unpaid";
    update.customerUserId = customer._id;
  } else if (input.paymentActive === false) {
    update.paymentStatus = "inactive";
  }

  const filter: Record<string, unknown> = {
    _id: enquiry._id,
    paymentStatus: enquiry.paymentStatus === "inactive"
      ? { $in: ["inactive", null] }
      : enquiry.paymentStatus,
    activePaymentAttemptId: enquiry.activePaymentAttemptId ?? null,
  };
  const updated = await Enquiry.findOneAndUpdate(
    filter,
    {
      ...(Object.keys(update).length ? { $set: update } : {}),
      ...(input.paymentActive === false ? { $unset: { customerUserId: 1 } } : {}),
    },
    { new: true, runValidators: true },
  );
  if (!updated) throw new AppError(409, "ENQUIRY_CHANGED", "This enquiry changed while you were editing it. Reload and try again.");
  res.json({
    ok: true,
    data: {
      item: {
        id: updated.id,
        type: updated.type,
        subject: updated.subject,
        sourcePage: updated.sourcePage,
        fields: Object.fromEntries(updated.fields),
        status: updated.status,
        internalNote: updated.internalNote ?? "",
        payableAmount: updated.payableAmount,
        payableCurrency: updated.payableCurrency,
        paymentStatus: updated.paymentStatus ?? "inactive",
        paymentInProgress: Boolean(updated.activePaymentAttemptId),
        createdAt: updated.createdAt,
        updatedAt: updated.updatedAt,
      },
    },
  });
};

export const listAdminCustomers: RequestHandler = async (req, res) => {
  const query = adminListQuerySchema.parse(req.query);
  if (query.status && query.status !== "active") {
    throw new AppError(400, "INVALID_STATUS", "The customer status filter is invalid.");
  }

  const filter: Record<string, unknown> = { role: "customer" };
  if (query.q) {
    const regex = escapedRegex(query.q);
    filter.$or = [{ name: regex }, { email: regex }, { phone: regex }];
  }

  const [users, total] = await Promise.all([
    User.find(filter).select("name email phone role createdAt").sort({ createdAt: -1 }).skip((query.page - 1) * query.limit).limit(query.limit),
    User.countDocuments(filter),
  ]);
  const ids = users.map((user) => user._id);
  const activity = ids.length
    ? await BookingRequest.aggregate<{ _id: string; total: number; latest: Date }>([
        { $match: { userId: { $in: ids } } },
        { $group: { _id: "$userId", total: { $sum: 1 }, latest: { $max: "$createdAt" } } },
      ])
    : [];
  const activityById = new Map(activity.map((item) => [String(item._id), item]));

  res.json({
    ok: true,
    data: {
      items: users.map((user) => {
        const stats = activityById.get(String(user._id));
        return {
          id: user.id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          status: "active",
          registeredAt: user.createdAt,
          bookingRequests: stats?.total ?? 0,
          lastRequestAt: stats?.latest ?? null,
        };
      }),
      pagination: { page: query.page, limit: query.limit, total, pages: Math.ceil(total / query.limit) },
    },
  });
};

export const getAdminCustomer: RequestHandler = async (req, res) => {
  const id = parseId(String(req.params.id));
  const customer = await User.findOne({ _id: id, role: "customer" })
    .select("name email phone createdAt");
  if (!customer) throw new AppError(404, "CUSTOMER_NOT_FOUND", "This customer was not found.");
  const requests = await BookingRequest.find({
    $or: [{ userId: customer._id }, { email: customer.email }],
  }).sort({ createdAt: -1 }).limit(100).lean();
  res.json({
    ok: true,
    data: {
      customer: {
        id: customer.id,
        name: customer.name,
        email: customer.email,
        phone: customer.phone,
        status: "active",
        registeredAt: customer.createdAt,
      },
      bookingRequests: requests,
    },
  });
};

export const listSubadmins: RequestHandler = async (_req, res) => {
  const users = await User.find({ role: "subadmin" }).select("name email phone permissions createdAt updatedAt").sort({ createdAt: -1 });
  res.json({
    ok: true,
    data: {
      items: users.map((user) => ({
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        permissions: user.permissions ?? [],
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      })),
    },
  });
};

export const createSubadmin: RequestHandler = async (req, res) => {
  const input = createSubadminSchema.parse(req.body);
  const passwordHash = await bcrypt.hash(input.password, 12);
  try {
    const user = await User.create({
      name: input.name,
      email: input.email,
      phone: input.phone,
      passwordHash,
      role: "subadmin",
      permissions: input.permissions,
    });
    res.status(201).json({
      ok: true,
      data: {
        item: {
          id: user.id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          permissions: user.permissions ?? [],
          createdAt: user.createdAt,
          updatedAt: user.updatedAt,
        },
      },
    });
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === 11000) {
      throw new AppError(409, "EMAIL_ALREADY_REGISTERED", "An account with this email already exists.");
    }
    throw error;
  }
};

export const updateSubadmin: RequestHandler = async (req, res) => {
  const id = parseId(String(req.params.id));
  const input = updateSubadminSchema.parse(req.body);
  const user = await User.findOne({ _id: id, role: "subadmin" });
  if (!user) throw new AppError(404, "SUBADMIN_NOT_FOUND", "This sub-admin account was not found.");
  try {
    if (input.name !== undefined) user.name = input.name;
    if (input.email !== undefined) user.email = input.email;
    if (input.phone !== undefined) user.phone = input.phone;
    if (input.permissions !== undefined) user.permissions = input.permissions;
    await user.save();
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === 11000) {
      throw new AppError(409, "EMAIL_ALREADY_REGISTERED", "An account with this email already exists.");
    }
    throw error;
  }
  res.json({
    ok: true,
    data: {
      item: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        permissions: user.permissions ?? [],
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
    },
  });
};

export const resetSubadminPassword: RequestHandler = async (req, res) => {
  const id = parseId(String(req.params.id));
  const input = resetSubadminPasswordSchema.parse(req.body);
  const user = await User.findOne({ _id: id, role: "subadmin" }).select("+passwordHash");
  if (!user) throw new AppError(404, "SUBADMIN_NOT_FOUND", "This sub-admin account was not found.");
  user.passwordHash = await bcrypt.hash(input.password, 12);
  await user.save();
  res.json({ ok: true, data: { passwordReset: true } });
};

export const deleteSubadmin: RequestHandler = async (req, res) => {
  const id = parseId(String(req.params.id));
  const user = await User.findOneAndDelete({ _id: id, role: "subadmin" });
  if (!user) throw new AppError(404, "SUBADMIN_NOT_FOUND", "This sub-admin account was not found.");
  res.json({ ok: true, data: { deleted: true } });
};
