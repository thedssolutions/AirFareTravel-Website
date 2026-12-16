import assert from "node:assert/strict";
import { test } from "node:test";
import { buildProductsCsv, parseCsv, validateProductRows } from "./products-csv.ts";

const categories = [{ id: "c1", name: "Holidays", slug: "holidays", markup: null }];
const header = "sku,name,description,category,base_price,availability,status,featured,markup_enabled,markup_percent,markup_fixed_amount,image_urls";

test("parseCsv handles quotes, escaped quotes, CRLF and BOM", () => {
  const text = '﻿a,b\r\n"x, y","say ""hi"""\r\n';
  assert.deepEqual(parseCsv(text), [["a", "b"], ["x, y", 'say "hi"']]);
});

test("valid row converts to product input with markup and images", () => {
  const csv = [header, "SKU-1,Goa Trip,Desc,holidays,10000,IN_STOCK,ACTIVE,yes,yes,5,0,https://a.jpg|https://b.jpg"].join("\n");
  const result = validateProductRows(parseCsv(csv), { categories, existingSkus: new Set() });
  assert.equal(result.errorCount, 0);
  const input = result.rows[0].input;
  assert.ok(input);
  assert.equal(input.categoryId, "c1");
  assert.equal(input.basePrice, 10000);
  assert.deepEqual(input.markup, { enabled: true, percent: 5, fixedAmount: 0 });
  assert.deepEqual(input.imageUrls, ["https://a.jpg", "https://b.jpg"]);
});

test("blank markup_enabled means inherit", () => {
  const csv = [header, "SKU-2,Name,,holidays,100,IN_STOCK,DRAFT,no,,,,"].join("\n");
  const row = validateProductRows(parseCsv(csv), { categories, existingSkus: new Set() }).rows[0];
  assert.equal(row.errors.length, 0);
  assert.equal(row.input?.markup, null);
});

test("row-specific errors and duplicate SKUs inside the file", () => {
  const csv = [
    header,
    "SKU-3,,,holidays,abc,IN_STOCK,DRAFT,no,,,,",
    "SKU-4,Name,,unknown,10,IN_STOCK,DRAFT,no,,,,",
    "sku-4,Other,,holidays,10,IN_STOCK,DRAFT,no,,,,",
  ].join("\n");
  const result = validateProductRows(parseCsv(csv), { categories, existingSkus: new Set() });
  assert.equal(result.errorCount, 3);
  assert.ok(result.rows[0].errors.includes("Name is required"));
  assert.ok(result.rows[0].errors.some((e) => e.includes("Original price")));
  assert.ok(result.rows[1].errors.some((e) => e.includes("Unknown category")));
  assert.ok(result.rows[2].errors.some((e) => e.includes("Duplicate SKU")));
});

test("missing required columns is a file-level error", () => {
  const result = validateProductRows(parseCsv("sku,name\nA,B"), { categories, existingSkus: new Set() });
  assert.equal(result.errorCount, 1);
  assert.match(result.rows[0].errors[0], /base_price/);
});

test("export escapes cells and includes computed price columns", () => {
  const csv = buildProductsCsv([
    {
      sku: "S1",
      name: 'Hotel "Grand", Goa',
      description: "",
      categorySlug: "holidays",
      basePrice: 10000,
      availability: "IN_STOCK",
      status: "ACTIVE",
      isFeatured: true,
      markup: null,
      imageUrls: [],
      price: { originalPrice: 10000, markupSource: "GLOBAL", markupPercent: 5, markupFixedAmount: 0, markupAmount: 500, finalPrice: 10500 },
    },
  ]);
  const [headerLine, dataLine] = csv.split("\r\n");
  assert.match(headerLine, /final_selling_price$/);
  assert.match(dataLine, /"Hotel ""Grand"", Goa"/);
  assert.ok(dataLine.endsWith(",GLOBAL,500,10500"));
});
