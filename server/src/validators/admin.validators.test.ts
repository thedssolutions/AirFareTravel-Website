import assert from "node:assert/strict";
import test from "node:test";
import { updateEnquirySchema } from "./admin.validators";
import { validatePayableAmountCurrency } from "../utils/payment-amount";

test("enquiry payment activation requires a positive amount and currency", () => {
  assert.equal(updateEnquirySchema.safeParse({ paymentActive: true }).success, false);
  assert.equal(updateEnquirySchema.safeParse({
    paymentActive: true,
    payableAmount: 4500,
    payableCurrency: "inr",
  }).success, true);
});

test("enquiry updates allow follow-up changes and reject empty updates", () => {
  assert.equal(updateEnquirySchema.safeParse({ status: "contacted", internalNote: "Called customer" }).success, true);
  assert.equal(updateEnquirySchema.safeParse({ status: "quoted" }).success, true);
  assert.equal(updateEnquirySchema.safeParse({}).success, false);
});

test("payable amounts follow currency precision", () => {
  assert.doesNotThrow(() => validatePayableAmountCurrency(12.34, "USD"));
  assert.throws(() => validatePayableAmountCurrency(12.345, "INR"), { code: "INVALID_PAYABLE_AMOUNT" });
  assert.throws(() => validatePayableAmountCurrency(12.5, "JPY"), { code: "INVALID_PAYABLE_AMOUNT" });
});
