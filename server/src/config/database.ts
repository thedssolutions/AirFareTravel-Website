import mongoose from "mongoose";
import { PaymentAttempt } from "../models/PaymentAttempt";
import { env } from "./env";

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
  console.info("MongoDB connected.");
}

export async function disconnectDatabase(): Promise<void> {
  await mongoose.disconnect();
}
