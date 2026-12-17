import type { RequestHandler } from "express";
import { WishlistItem } from "../models/WishlistItem";
import { AppError } from "../utils/app-error";
import { customerRecordIdSchema, wishlistItemInputSchema } from "../validators/customer.validators";

function requireUserId(req: Parameters<RequestHandler>[0]) {
  if (!req.auth) throw new AppError(401, "AUTHENTICATION_REQUIRED", "Sign in to continue.");
  return req.auth.userId;
}

function wishlistItemResponse(item: {
  id: string;
  category: string;
  title: string;
  destination?: string;
  travelDate?: Date;
  notes?: string;
  createdAt: Date;
}) {
  return {
    id: item.id,
    category: item.category,
    title: item.title,
    destination: item.destination ?? "",
    travelDate: item.travelDate?.toISOString().slice(0, 10) ?? null,
    notes: item.notes ?? "",
    createdAt: item.createdAt,
  };
}

export const listWishlistItems: RequestHandler = async (req, res) => {
  const userId = requireUserId(req);
  const items = await WishlistItem.find({ userId }).sort({ createdAt: -1 });
  res.json({ ok: true, data: { items: items.map(wishlistItemResponse) } });
};

export const createWishlistItem: RequestHandler = async (req, res) => {
  const userId = requireUserId(req);
  const input = wishlistItemInputSchema.parse(req.body);
  const { travelDate, ...fields } = input;
  const item = await WishlistItem.create({
    userId,
    ...fields,
    travelDate: travelDate ? new Date(`${travelDate}T00:00:00.000Z`) : undefined,
  });
  res.status(201).json({ ok: true, data: { item: wishlistItemResponse(item) } });
};

export const deleteWishlistItem: RequestHandler = async (req, res) => {
  const userId = requireUserId(req);
  const id = customerRecordIdSchema.safeParse(String(req.params.id));
  if (!id.success) throw new AppError(400, "INVALID_ID", "The wishlist item ID is invalid.");
  const item = await WishlistItem.findOneAndDelete({ _id: id.data, userId });
  if (!item) throw new AppError(404, "WISHLIST_ITEM_NOT_FOUND", "This wishlist item was not found.");
  res.json({ ok: true, data: { deleted: 1 } });
};
