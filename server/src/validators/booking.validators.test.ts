import assert from "node:assert/strict";
import test from "node:test";
import { updateBookingRequestSchema } from "./booking.validators";

test("accepting a booking request requires a positive amount and currency", () => {
  assert.equal(updateBookingRequestSchema.safeParse({ status: "accepted" }).success, false);
  assert.equal(updateBookingRequestSchema.safeParse({
    status: "accepted",
    payableAmount: 1250.5,
    payableCurrency: "inr",
  }).success, true);
});

test("booking request updates reject invalid payable amounts and currencies", () => {
  assert.equal(updateBookingRequestSchema.safeParse({
    status: "accepted",
    payableAmount: 0,
    payableCurrency: "INR",
  }).success, false);
  assert.equal(updateBookingRequestSchema.safeParse({
    status: "accepted",
    payableAmount: 100,
    payableCurrency: "US Dollars",
  }).success, false);
});
