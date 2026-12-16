import type { RequestHandler } from "express";
import bcrypt from "bcryptjs";
import { BookingRequest } from "../models/BookingRequest";
import { Enquiry } from "../models/Enquiry";
import { OFFER_SERVICES, getTravelOfferModel } from "../models/TravelOffer";
import { User } from "../models/User";
import { AppError } from "../utils/app-error";
import {
  adminIdSchema,
  adminListQuerySchema,
  createSubadminSchema,
  resetSubadminPasswordSchema,
  updateSubadminSchema,
  updateEnquirySchema,
} from "../validators/admin.validators";

const enquiryStatuses = ["new", "contacted", "closed"] as const;

function escapedRegex(value: string): RegExp {
  return new RegExp(value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
}

function parseId(value: string): string {
  const parsed = adminIdSchema.safeParse(value);
  if (!parsed.success) throw new AppError(400, "INVALID_ID", "The requested ID is invalid.");
  return parsed.data;
}

export const getAdminDashboard: RequestHandler = async (_req, res) => {
  const [customers, enquiryCounts, bookingCounts, activeOffers] = await Promise.all([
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
  ]);

  const counts = (items: Array<{ _id: string; count: number }>) =>
    Object.fromEntries(items.map(({ _id, count }) => [_id, count]));

  res.json({
    ok: true,
    data: {
      customers,
      enquiries: { total: enquiryCounts.reduce((sum, item) => sum + item.count, 0), byStatus: counts(enquiryCounts) },
      bookingRequests: { total: bookingCounts.reduce((sum, item) => sum + item.count, 0), byStatus: counts(bookingCounts) },
      activeOffers: Object.fromEntries(activeOffers),
      generatedAt: new Date().toISOString(),
    },
  });
};

export const listAdminEnquiries: RequestHandler = async (req, res) => {
  const query = adminListQuerySchema.parse(req.query);
  if (query.status && !enquiryStatuses.includes(query.status as (typeof enquiryStatuses)[number])) {
    throw new AppError(400, "INVALID_STATUS", "The enquiry status filter is invalid.");
  }
  const filter: Record<string, unknown> = {};
  if (query.status) filter.status = query.status;
  if (query.q) {
    const regex = escapedRegex(query.q);
    filter.$or = [
      { type: regex },
      { subject: regex },
      { sourcePage: regex },
      { "fields.name": regex },
      { "fields.email": regex },
      { "fields.phone": regex },
    ];
  }

  const [items, total] = await Promise.all([
    Enquiry.find(filter).sort({ createdAt: -1 }).skip((query.page - 1) * query.limit).limit(query.limit),
    Enquiry.countDocuments(filter),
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
        createdAt: item.createdAt,
        updatedAt: item.updatedAt,
      })),
      pagination: { page: query.page, limit: query.limit, total, pages: Math.ceil(total / query.limit) },
    },
  });
};

export const updateAdminEnquiry: RequestHandler = async (req, res) => {
  const id = parseId(String(req.params.id));
  const input = updateEnquirySchema.parse(req.body);
  const enquiry = await Enquiry.findByIdAndUpdate(
    id,
    { $set: input },
    { new: true, runValidators: true },
  );
  if (!enquiry) throw new AppError(404, "ENQUIRY_NOT_FOUND", "This enquiry was not found.");
  res.json({
    ok: true,
    data: {
      item: {
        id: enquiry.id,
        type: enquiry.type,
        subject: enquiry.subject,
        sourcePage: enquiry.sourcePage,
        fields: Object.fromEntries(enquiry.fields),
        status: enquiry.status,
        internalNote: enquiry.internalNote ?? "",
        createdAt: enquiry.createdAt,
        updatedAt: enquiry.updatedAt,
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
