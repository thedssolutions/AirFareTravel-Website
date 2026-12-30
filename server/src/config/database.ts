import mongoose from "mongoose";
import { MediaAsset } from "../models/MediaAsset";
import { PaymentAttempt } from "../models/PaymentAttempt";
import { env } from "./env";

async function ensureMediaAssetIndexes(): Promise<void> {
  const indexes = await MediaAsset.collection.indexes().catch((error: unknown) => {
    if (typeof error === "object" && error !== null && "code" in error && error.code === 26) return [];
    throw error;
  });

  for (const field of ["fileName", "cloudinaryPublicId"] as const) {
    const index = indexes.find((candidate) =>
      Object.keys(candidate.key).length === 1 && candidate.key[field] === 1,
    );
    if (!index?.name) continue;

    const partial = index.partialFilterExpression as Record<string, unknown> | undefined;
    const fieldFilter = partial?.[field] as Record<string, unknown> | undefined;
    if (index.unique === true && fieldFilter?.$type === "string") continue;

    console.info(`Replacing incompatible MediaAsset ${field} index "${index.name}".`);
    try {
      await MediaAsset.collection.dropIndex(index.name);
    } catch (error) {
      if (!(typeof error === "object" && error !== null && "code" in error && error.code === 27)) throw error;
    }
  }

  await MediaAsset.createIndexes();
  const migratedIndexes = await MediaAsset.collection.indexes();
  for (const field of ["fileName", "cloudinaryPublicId"] as const) {
    const index = migratedIndexes.find((candidate) =>
      Object.keys(candidate.key).length === 1 && candidate.key[field] === 1,
    );
    const partial = index?.partialFilterExpression as Record<string, unknown> | undefined;
    const fieldFilter = partial?.[field] as Record<string, unknown> | undefined;
    if (index?.unique !== true || fieldFilter?.$type !== "string") {
      throw new Error(`MediaAsset ${field} index is not configured to ignore null values.`);
    }
  }
  console.info("MediaAsset optional-field indexes are ready.");
}

export async function connectDatabase(): Promise<void> {
  mongoose.set("strictQuery", true);
  await mongoose.connect(env.MONGODB_URI, {
    serverSelectionTimeoutMS: 10_000,
  });
  const indexes = await PaymentAttempt.collection.indexes().catch((error: unknown) => {
    if (typeof error === "object" && error !== null && "code" in error && error.code === 26) return [];
    throw error;
  });
  const obsoleteBookingIndex = indexes.find((index) => {
    const partial = index.partialFilterExpression as Record<string, unknown> | undefined;
    return index.unique === true &&
      index.key.bookingRequestId === 1 &&
      partial?.status === "pending" &&
      !("bookingRequestId" in partial);
  });
  if (obsoleteBookingIndex?.name) {
    try {
      await PaymentAttempt.collection.dropIndex(obsoleteBookingIndex.name);
    } catch (error) {
      if (!(typeof error === "object" && error !== null && "code" in error && error.code === 27)) throw error;
    }
  }
  await PaymentAttempt.createIndexes();
  await ensureMediaAssetIndexes();
  console.info("MongoDB connected.");
}

export async function disconnectDatabase(): Promise<void> {
  await mongoose.disconnect();
}
