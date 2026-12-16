import assert from "node:assert/strict";
import { test } from "node:test";
import {
  buildTravelCatalogCsv,
  parseTravelCatalogCsv,
  TRAVEL_CSV_COLUMNS,
} from "./travel-catalog-csv.ts";

test("travel catalog CSV round-trips quoted text and JSON attributes", () => {
  const csv = buildTravelCatalogCsv([
    {
      service: "holidays",
      input: {
        slug: "goa-family",
        name: 'Goa, "Family" Escape',
        summary: "Beach and backwater trip",
        price: 25000,
        currency: "INR",
        priceUnit: "per_package",
        attributes: { destination: "Goa", categories: ["Family", "Beach"] },
        active: true,
      },
    },
  ]);

  const result = parseTravelCatalogCsv(csv);
  assert.equal(result.errorCount, 0);
  assert.equal(result.validCount, 1);
  assert.deepEqual(result.rows[0].item, {
    service: "holidays",
    input: {
      slug: "goa-family",
      name: 'Goa, "Family" Escape',
      summary: "Beach and backwater trip",
      price: 25000,
      currency: "INR",
      priceUnit: "per_package",
      attributes: { destination: "Goa", categories: ["Family", "Beach"] },
      active: true,
    },
  });
});

test("travel catalog CSV rejects unsupported units, malformed JSON and duplicate offers", () => {
  const header = TRAVEL_CSV_COLUMNS.join(",");
  const rows = [
    'flights,delhi-london,Flight,Route,10000,INR,per_package,,"{""origin"":""Delhi""}",yes',
    'holidays,goa,Goa,Trip,20000,INR,per_package,,"{""destination"":""Goa""}",yes',
    "holidays,goa,Goa again,Trip,22000,INR,per_package,,not-json,yes",
  ];
  const result = parseTravelCatalogCsv([header, ...rows].join("\n"));

  assert.equal(result.errorCount, 2);
  assert.ok(
    result.rows[0].errors.some((error) => error.includes("Price unit")),
  );
  assert.ok(
    result.rows[2].errors.some((error) =>
      error.includes("Duplicate service and slug"),
    ),
  );
  assert.ok(result.rows[2].errors.includes("Attributes must be a JSON object"));
});

test("travel catalog CSV reports missing required columns", () => {
  const result = parseTravelCatalogCsv("service,slug\nflights,delhi-london");
  assert.equal(result.validCount, 0);
  assert.match(result.rows[0].errors[0], /Missing required column/);
});
