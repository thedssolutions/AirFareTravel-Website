import { buildCsv, parseCsv } from "@/lib/import-export/products-csv";
import type { TravelOfferInput } from "@/services/admin/travel";
import { TRAVEL_SERVICES, type TravelService } from "@/lib/travel-services";

export const TRAVEL_CSV_COLUMNS = [
  "service",
  "slug",
  "name",
  "summary",
  "price",
  "currency",
  "price_unit",
  "image_url",
  "attributes",
  "active",
] as const;

const REQUIRED_COLUMNS = [
  "service",
  "slug",
  "name",
  "summary",
  "price",
  "currency",
  "price_unit",
  "attributes",
] as const;

const PRICE_UNITS: Record<TravelService, readonly string[]> = {
  flights: ["per_person"],
  hotels: ["per_night"],
  buses: ["per_seat"],
  cabs: ["per_trip", "per_vehicle"],
  cruises: ["per_person"],
  holidays: ["per_package"],
};

export type TravelCsvInput = {
  service: TravelService;
  input: TravelOfferInput;
};

export type TravelCsvRow = {
  rowNumber: number;
  item: TravelCsvInput | null;
  errors: string[];
};

export type TravelCsvSummary = {
  rows: TravelCsvRow[];
  validCount: number;
  errorCount: number;
};

function parseBoolean(value: string): boolean | null {
  const normalized = value.trim().toLowerCase();
  if (normalized === "") return true;
  if (["true", "yes", "y", "1"].includes(normalized)) return true;
  if (["false", "no", "n", "0"].includes(normalized)) return false;
  return null;
}

export function validateTravelCatalogRows(
  matrix: string[][],
): TravelCsvSummary {
  const [headerRow, ...dataRows] = matrix;
  if (!headerRow) return { rows: [], validCount: 0, errorCount: 0 };

  const header = headerRow.map((cell) => cell.trim().toLowerCase());
  const missing = REQUIRED_COLUMNS.filter((column) => !header.includes(column));
  if (missing.length > 0) {
    return {
      rows: [
        {
          rowNumber: 1,
          item: null,
          errors: [`Missing required column(s): ${missing.join(", ")}`],
        },
      ],
      validCount: 0,
      errorCount: 1,
    };
  }

  const seen = new Set<string>();
  const rows = dataRows.map((cells, index): TravelCsvRow => {
    const rowNumber = index + 2;
    const read = (column: string) => {
      const position = header.indexOf(column);
      return position === -1 ? "" : (cells[position] ?? "");
    };
    const errors: string[] = [];
    const serviceValue = read("service").trim().toLowerCase();
    const service = TRAVEL_SERVICES.find(
      (candidate) => candidate === serviceValue,
    );
    if (!service)
      errors.push(`Service must be one of ${TRAVEL_SERVICES.join(", ")}`);

    const slug = read("slug").trim().toLowerCase();
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 140) {
      errors.push(
        "Slug must contain lowercase letters, numbers and single hyphens only",
      );
    }

    const name = read("name").trim();
    const summary = read("summary").trim();
    if (!name || name.length > 140)
      errors.push("Name is required and must be at most 140 characters");
    if (!summary || summary.length > 2000)
      errors.push("Summary is required and must be at most 2000 characters");

    const priceValue = read("price").trim();
    const price = Number(priceValue);
    if (
      !priceValue ||
      !Number.isFinite(price) ||
      price < 0 ||
      price > 1_000_000_000
    ) {
      errors.push("Price must be a number from 0 to 1000000000");
    }

    const currency = read("currency").trim().toUpperCase();
    if (!/^[A-Z]{3}$/.test(currency))
      errors.push("Currency must be a 3-letter code");

    const priceUnit = read("price_unit").trim();
    if (service && !PRICE_UNITS[service].includes(priceUnit)) {
      errors.push(
        `Price unit for ${service} must be ${PRICE_UNITS[service].join(" or ")}`,
      );
    }

    const imageUrl = read("image_url").trim();
    if (imageUrl.length > 2000)
      errors.push("Image URL must be at most 2000 characters");

    let attributes: Record<string, unknown> | null = null;
    try {
      const parsed: unknown = JSON.parse(read("attributes"));
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        attributes = parsed as Record<string, unknown>;
      }
    } catch {
      // The row error below gives the user a precise correction.
    }
    if (!attributes) errors.push("Attributes must be a JSON object");

    const active = parseBoolean(read("active"));
    if (active === null)
      errors.push("Active must be yes/no, true/false, or 1/0");

    if (service && slug) {
      const key = `${service}:${slug}`;
      if (seen.has(key))
        errors.push(`Duplicate service and slug "${key}" in this file`);
      seen.add(key);
    }

    if (errors.length > 0 || !service || !attributes || active === null) {
      return { rowNumber, item: null, errors };
    }

    return {
      rowNumber,
      errors,
      item: {
        service,
        input: {
          slug,
          name,
          summary,
          price,
          currency,
          priceUnit,
          ...(imageUrl ? { imageUrl } : {}),
          attributes,
          active,
        },
      },
    };
  });

  const errorCount = rows.filter((row) => row.errors.length > 0).length;
  return { rows, validCount: rows.length - errorCount, errorCount };
}

export function buildTravelCatalogCsv(items: TravelCsvInput[]): string {
  return buildCsv(
    TRAVEL_CSV_COLUMNS,
    items.map(({ service, input }) => [
      service,
      input.slug,
      input.name,
      input.summary,
      input.price,
      input.currency,
      input.priceUnit,
      input.imageUrl ?? "",
      JSON.stringify(input.attributes),
      input.active,
    ]),
  );
}

export function parseTravelCatalogCsv(text: string): TravelCsvSummary {
  return validateTravelCatalogRows(parseCsv(text));
}
