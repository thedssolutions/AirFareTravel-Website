import assert from "node:assert/strict";
import test from "node:test";
import { guestPaymentSchema } from "./payment.validators";

const validGuestPayment = {
  amount: 1250.5,
  currency: "INR",
  name: "A Guest",
  email: "guest@example.com",
  phone: "+91 98765 43210",
  gateway: "cashfree",
};

test("accepts a guest INR payment with valid payer details", () => {
  assert.equal(guestPaymentSchema.safeParse(validGuestPayment).success, true);
  assert.equal(guestPaymentSchema.safeParse({ ...validGuestPayment, currency: "KWD", amount: 1250.555 }).success, true);
  assert.equal(guestPaymentSchema.safeParse({ ...validGuestPayment, currency: "JPY", amount: 1250 }).success, true);
});

test("rejects invalid guest payment amounts and contact details", () => {
  const invalidAmount = guestPaymentSchema.safeParse({ ...validGuestPayment, amount: 0 });
  const excessivePrecision = guestPaymentSchema.safeParse({ ...validGuestPayment, amount: 12.345 });
  const invalidCurrencyPrecision = guestPaymentSchema.safeParse({ ...validGuestPayment, currency: "JPY", amount: 12.5 });
  const invalidPhone = guestPaymentSchema.safeParse({ ...validGuestPayment, phone: "not a phone" });
  const unsupportedCurrency = guestPaymentSchema.safeParse({ ...validGuestPayment, currency: "ZZZ" });

  assert.equal(invalidAmount.success, false);
  assert.equal(excessivePrecision.success, false);
  assert.equal(invalidCurrencyPrecision.success, false);
  assert.equal(invalidPhone.success, false);
  assert.equal(unsupportedCurrency.success, false);
});
