import type { RequestHandler } from "express";
import { CoTraveller } from "../models/CoTraveller";
import { AppError } from "../utils/app-error";
import { coTravellerInputSchema, customerRecordIdSchema } from "../validators/customer.validators";

function requireUserId(req: Parameters<RequestHandler>[0]) {
  if (!req.auth) throw new AppError(401, "AUTHENTICATION_REQUIRED", "Sign in to continue.");
  return req.auth.userId;
}

function coTravellerResponse(item: {
  id: string;
  fullName: string;
  dateOfBirth?: Date;
  gender?: string;
  relationship: string;
  nationality?: string;
  createdAt: Date;
}) {
  return {
    id: item.id,
    fullName: item.fullName,
    dateOfBirth: item.dateOfBirth?.toISOString().slice(0, 10) ?? null,
    gender: item.gender ?? null,
    relationship: item.relationship,
    nationality: item.nationality ?? null,
    createdAt: item.createdAt,
  };
}

export const listCoTravellers: RequestHandler = async (req, res) => {
  const userId = requireUserId(req);
  const items = await CoTraveller.find({ userId }).sort({ createdAt: -1 });
  res.json({ ok: true, data: { items: items.map(coTravellerResponse) } });
};

export const createCoTraveller: RequestHandler = async (req, res) => {
  const userId = requireUserId(req);
  const input = coTravellerInputSchema.parse(req.body);
  const { dateOfBirth, ...fields } = input;
  const item = await CoTraveller.create({
    userId,
    ...fields,
    dateOfBirth: dateOfBirth ? new Date(`${dateOfBirth}T00:00:00.000Z`) : undefined,
  });
  res.status(201).json({ ok: true, data: { item: coTravellerResponse(item) } });
};

export const updateCoTraveller: RequestHandler = async (req, res) => {
  const userId = requireUserId(req);
  const id = customerRecordIdSchema.safeParse(String(req.params.id));
  if (!id.success) throw new AppError(400, "INVALID_ID", "The traveller ID is invalid.");
  const input = coTravellerInputSchema.parse(req.body);
  const { dateOfBirth, ...fields } = input;
  const setFields: Record<string, unknown> = {};
  const unsetFields: Record<string, 1> = {};
  for (const [key, value] of Object.entries(fields)) {
    if (value === null) unsetFields[key] = 1;
    else setFields[key] = value;
  }
  if (dateOfBirth === null) unsetFields.dateOfBirth = 1;
  else if (dateOfBirth !== undefined) setFields.dateOfBirth = new Date(`${dateOfBirth}T00:00:00.000Z`);
  const item = await CoTraveller.findOneAndUpdate(
    { _id: id.data, userId },
    { $set: setFields, ...(Object.keys(unsetFields).length ? { $unset: unsetFields } : {}) },
    { new: true, runValidators: true },
  );
  if (!item) throw new AppError(404, "TRAVELLER_NOT_FOUND", "This traveller was not found.");
  res.json({ ok: true, data: { item: coTravellerResponse(item) } });
};

export const deleteCoTraveller: RequestHandler = async (req, res) => {
  const userId = requireUserId(req);
  const id = customerRecordIdSchema.safeParse(String(req.params.id));
  if (!id.success) throw new AppError(400, "INVALID_ID", "The traveller ID is invalid.");
  const item = await CoTraveller.findOneAndDelete({ _id: id.data, userId });
  if (!item) throw new AppError(404, "TRAVELLER_NOT_FOUND", "This traveller was not found.");
  res.json({ ok: true, data: { deleted: 1 } });
};
