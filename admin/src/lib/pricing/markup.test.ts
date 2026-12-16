import assert from "node:assert/strict";
import { test } from "node:test";
import {
  NO_MARKUP,
  calculateSellingPrice,
  roundMoney,
  type MarkupSetting,
} from "./markup.ts";

const global5: MarkupSetting = { enabled: true, percent: 5, fixedAmount: 0 };

test("spec example: ₹10,000 with 5% global markup is ₹10,500", () => {
  const result = calculateSellingPrice({
    basePrice: 10000,
    productMarkup: null,
    categoryMarkup: null,
    globalMarkup: global5,
  });
  assert.equal(result.originalPrice, 10000);
  assert.equal(result.markupAmount, 500);
  assert.equal(result.finalPrice, 10500);
  assert.equal(result.markupSource, "GLOBAL");
});

test("product markup beats category and global", () => {
  const r = calculateSellingPrice({
    basePrice: 1000,
    productMarkup: { enabled: true, percent: 10, fixedAmount: 0 },
    categoryMarkup: { enabled: true, percent: 7, fixedAmount: 0 },
    globalMarkup: global5,
  });
  assert.equal(r.finalPrice, 1100);
  assert.equal(r.markupSource, "PRODUCT");
});

test("category markup beats global when no product override", () => {
  const r = calculateSellingPrice({
    basePrice: 1000,
    productMarkup: null,
    categoryMarkup: { enabled: true, percent: 7, fixedAmount: 0 },
    globalMarkup: global5,
  });
  assert.equal(r.finalPrice, 1070);
  assert.equal(r.markupSource, "CATEGORY");
});

test("disabled product override means original price, not global", () => {
  const r = calculateSellingPrice({
    basePrice: 1000,
    productMarkup: { enabled: false, percent: 50, fixedAmount: 0 },
    categoryMarkup: null,
    globalMarkup: global5,
  });
  assert.equal(r.finalPrice, 1000);
  assert.equal(r.markupSource, "NONE");
  assert.equal(r.markupAmount, 0);
});

test("disabled global markup leaves price unchanged", () => {
  const r = calculateSellingPrice({
    basePrice: 2499.5,
    productMarkup: null,
    categoryMarkup: null,
    globalMarkup: NO_MARKUP,
  });
  assert.equal(r.finalPrice, 2499.5);
});

test("percentage plus fixed amount", () => {
  const r = calculateSellingPrice({
    basePrice: 10000,
    productMarkup: null,
    categoryMarkup: null,
    globalMarkup: { enabled: true, percent: 5, fixedAmount: 250 },
  });
  assert.equal(r.markupAmount, 750);
  assert.equal(r.finalPrice, 10750);
});

test("original price is never mutated and markup is not applied twice", () => {
  const input = { basePrice: 999.99, productMarkup: null, categoryMarkup: null, globalMarkup: global5 };
  const first = calculateSellingPrice(input);
  const second = calculateSellingPrice(input);
  assert.equal(input.basePrice, 999.99);
  assert.deepEqual(first, second);
  assert.equal(first.finalPrice, roundMoney(999.99 * 1.05));
});

test("rounding is half-up to paise", () => {
  assert.equal(roundMoney(1.005), 1.01);
  assert.equal(roundMoney(2.675), 2.68);
  assert.equal(roundMoney(0.1 + 0.2), 0.3);
  assert.equal(roundMoney(-1.005), -1.01);
});

test("rejects invalid input", () => {
  assert.throws(() => calculateSellingPrice({ basePrice: -1, productMarkup: null, categoryMarkup: null, globalMarkup: NO_MARKUP }));
  assert.throws(() => calculateSellingPrice({ basePrice: NaN, productMarkup: null, categoryMarkup: null, globalMarkup: NO_MARKUP }));
  assert.throws(() =>
    calculateSellingPrice({
      basePrice: 100,
      productMarkup: null,
      categoryMarkup: null,
      globalMarkup: { enabled: true, percent: -5, fixedAmount: 0 },
    }),
  );
});
