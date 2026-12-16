import { test } from "node:test";
import assert from "node:assert/strict";
import { calculateOrderTotals } from "./totals.ts";

test("subtotal, discount, tax and total follow the documented order", () => {
  const totals = calculateOrderTotals({
    items: [
      { quantity: 2, unitPrice: 1000 },
      { quantity: 1, unitPrice: 500 },
    ],
    discountAmount: 300,
    taxRate: 18,
    amountPaid: 1000,
  });
  assert.equal(totals.subtotal, 2500);
  assert.equal(totals.taxableAmount, 2200);
  assert.equal(totals.taxAmount, 396);
  assert.equal(totals.total, 2596);
  assert.equal(totals.balanceDue, 1596);
});

test("discount larger than the subtotal is capped", () => {
  const totals = calculateOrderTotals({
    items: [{ quantity: 1, unitPrice: 400 }],
    discountAmount: 9999,
    taxRate: 18,
    amountPaid: 0,
  });
  assert.equal(totals.discountAmount, 400);
  assert.equal(totals.total, 0);
});

test("tax is rounded to paise and overpayment gives a negative balance", () => {
  const totals = calculateOrderTotals({
    items: [{ quantity: 1, unitPrice: 333 }],
    discountAmount: 0,
    taxRate: 5,
    amountPaid: 400,
  });
  assert.equal(totals.taxAmount, 16.65);
  assert.equal(totals.total, 349.65);
  assert.equal(totals.balanceDue, -50.35);
});
