import type { RequestHandler } from "express";
import { ContentRevision } from "../models/ContentRevision";
import { SiteContent } from "../models/SiteContent";
import { AppError } from "../utils/app-error";
import {
  contentKeySchema,
  saveContentCardImageSchema,
  saveContentSchema,
} from "../validators/content.validators";

function parseKey(value: string): string {
  const parsed = contentKeySchema.safeParse(value);
  if (!parsed.success) throw new AppError(400, "INVALID_CONTENT_KEY", "The content key is invalid.");
  return parsed.data;
}

export const getAdminContent: RequestHandler = async (req, res) => {
  const key = parseKey(String(req.params.key));
  const item = await SiteContent.findOne({ key }).lean();
  if (!item) throw new AppError(404, "CONTENT_NOT_FOUND", "This content has not been saved yet.");
  res.json({
    ok: true,
    data: { item: { key: item.key, value: item.value, status: item.status, updatedAt: item.updatedAt } },
  });
};

export const listAdminContent: RequestHandler = async (req, res) => {
  const prefix = String(req.query.prefix ?? "");
  if (!prefix || prefix.length > 80 || !/^[a-z][a-z0-9:-]*$/.test(prefix)) {
    throw new AppError(400, "INVALID_CONTENT_PREFIX", "The content prefix is invalid.");
  }
  const regex = new RegExp(`^${prefix.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`);
  const items = await SiteContent.find({ key: regex }).sort({ key: 1 }).limit(100).lean();
  res.json({
    ok: true,
    data: {
      items: items.map((item) => ({
        key: item.key,
        value: item.value,
        status: item.status,
        updatedAt: item.updatedAt,
      })),
    },
  });
};

export const saveAdminContent: RequestHandler = async (req, res) => {
  if (!req.auth) throw new AppError(401, "AUTHENTICATION_REQUIRED", "Sign in to continue.");
  const key = parseKey(String(req.params.key));
  const input = saveContentSchema.parse(req.body);
  const item = await SiteContent.findOneAndUpdate(
    { key },
    {
      $set: { value: input.value, status: input.status, updatedBy: req.auth.userId },
      $setOnInsert: { createdBy: req.auth.userId },
    },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
  );
  await ContentRevision.create({
    entityType: "site-content",
    entityId: key,
    summary: `${input.status === "PUBLISHED" ? "Published" : "Saved draft"} ${key}`,
    createdBy: req.auth.userId,
    data: input.value,
  });
  res.json({
    ok: true,
    data: { item: { key: item.key, value: item.value, status: item.status, updatedAt: item.updatedAt } },
  });
};

export const saveAdminContentCardImage: RequestHandler = async (req, res) => {
  if (!req.auth) throw new AppError(401, "AUTHENTICATION_REQUIRED", "Sign in to continue.");
  const key = parseKey(String(req.params.key));
  if (!key.startsWith("page:")) {
    throw new AppError(400, "INVALID_CONTENT_KEY", "Card images can only be saved on managed pages.");
  }
  const input = saveContentCardImageSchema.parse(req.body);
  const item = await SiteContent.findOneAndUpdate(
    {
      key,
      "value.sections": {
        $elemMatch: {
          id: input.sectionId,
          cards: {
            $elemMatch: { id: input.cardId },
          },
        },
      },
    },
    {
      $set: {
        "value.sections.$[section].cards.$[card].imageUrl": input.imageUrl,
        updatedBy: req.auth.userId,
      },
    },
    {
      new: true,
      runValidators: true,
      arrayFilters: [
        { "section.id": input.sectionId },
        { "card.id": input.cardId },
      ],
    },
  );
  if (!item) {
    throw new AppError(404, "CONTENT_CARD_NOT_FOUND", "This page card was not found.");
  }
  await ContentRevision.create({
    entityType: "site-content",
    entityId: key,
    summary: `Updated card image on ${key}`,
    createdBy: req.auth.userId,
    data: item.value,
  });
  res.json({
    ok: true,
    data: { item: { key: item.key, value: item.value, status: item.status, updatedAt: item.updatedAt } },
  });
};

export const getPublishedContent: RequestHandler = async (req, res) => {
  const key = parseKey(String(req.params.key));
  const item = await SiteContent.findOne({ key, status: "PUBLISHED" }).lean();
  if (!item) throw new AppError(404, "PUBLISHED_CONTENT_NOT_FOUND", "Published content was not found.");
  res.json({ ok: true, data: { item: { key: item.key, value: item.value, updatedAt: item.updatedAt } } });
};

export const getPublishedPageBySlug: RequestHandler = async (req, res) => {
  const slug = String(req.params.slug).trim().toLowerCase();
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 140) {
    throw new AppError(400, "INVALID_PAGE_SLUG", "The page slug is invalid.");
  }
  const item = await SiteContent.findOne({
    key: /^page:/,
    status: "PUBLISHED",
    "value.slug": slug,
  }).lean();
  if (!item) throw new AppError(404, "PUBLISHED_PAGE_NOT_FOUND", "Published page was not found.");
  res.json({ ok: true, data: { page: item.value } });
};

export const listContentRevisions: RequestHandler = async (req, res) => {
  const key = parseKey(String(req.params.key));
  const items = await ContentRevision.find({ entityType: "site-content", entityId: key })
    .sort({ createdAt: -1 })
    .limit(50)
    .select("entityType entityId summary createdBy createdAt")
    .lean();
  res.json({
    ok: true,
    data: {
      items: items.map((item) => ({
        id: String(item._id),
        entityType: item.entityType,
        entityId: item.entityId,
        summary: item.summary,
        createdBy: String(item.createdBy),
        createdAt: item.createdAt,
      })),
    },
  });
};
