/**
 * Product CSV format shared by import and export.
 * Import reads the editable columns and ignores read-only columns, so an exported
 * file can be edited and re-imported without changes.
 */
import type { ProductAvailability, ProductInput, ProductStatus, ProductCategory } from "@/lib/domain/types";
import { MAX_MARKUP_PERCENT, type MarkupSetting, type PriceBreakdown } from "@/lib/pricing/markup";

export const EDITABLE_COLUMNS = [
  "sku",
  "name",
  "description",
  "category",
  "base_price",
  "availability",
  "status",
  "featured",
  "markup_enabled",
  "markup_percent",
  "markup_fixed_amount",
  "image_urls",
] as const;

/** Read-only columns written on export and ignored on import. */
export const READ_ONLY_COLUMNS = ["markup_source", "markup_amount", "final_selling_price"] as const;

export const EXPORT_COLUMNS = [...EDITABLE_COLUMNS, ...READ_ONLY_COLUMNS] as const;

const AVAILABILITIES: ProductAvailability[] = ["IN_STOCK", "LIMITED", "OUT_OF_STOCK", "ON_REQUEST"];
const STATUSES: ProductStatus[] = ["ACTIVE", "INACTIVE", "DRAFT"];
const IMAGE_SEPARATOR = "|";

export interface ImportRow {
  rowNumber: number;
  input: ProductInput | null;
  errors: string[];
}

export interface ImportSummary {
  rows: ImportRow[];
  validCount: number;
  errorCount: number;
}

/** Parses RFC 4180 CSV. Handles quoted fields, escaped quotes, CRLF and a UTF-8 BOM. */
export function parseCsv(text: string): string[][] {
  const source = text.replace(/^﻿/, "");
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < source.length; i++) {
    const char = source[i];
    if (inQuotes) {
      if (char === '"' && source[i + 1] === '"') {
        field += '"';
        i++;
      } else if (char === '"') {
        inQuotes = false;
      } else {
        field += char;
      }
    } else if (char === '"') {
      inQuotes = true;
    } else if (char === ",") {
      row.push(field);
      field = "";
    } else if (char === "\n" || char === "\r") {
      if (char === "\r" && source[i + 1] === "\n") i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else {
      field += char;
    }
  }
  if (field !== "" || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows.filter((cells) => cells.some((cell) => cell.trim() !== ""));
}

export function escapeCsvCell(value: string | number | boolean | null | undefined): string {
  const text = value === null || value === undefined ? "" : String(value);
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function buildCsv(header: readonly string[], rows: (string | number | boolean | null | undefined)[][]): string {
  return [header, ...rows].map((line) => line.map(escapeCsvCell).join(",")).join("\r\n");
}

function parseBoolean(value: string): boolean | null {
  const normalized = value.trim().toLowerCase();
  if (["true", "yes", "y", "1"].includes(normalized)) return true;
  if (["false", "no", "n", "0", ""].includes(normalized)) return false;
  return null;
}

function parseNumber(value: string): number | null {
  const trimmed = value.trim();
  if (trimmed === "") return null;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : null;
}

export interface ValidateOptions {
  categories: ProductCategory[];
  existingSkus: ReadonlySet<string>;
}

/**
 * Validates parsed CSV rows. Duplicate SKUs inside the file are errors.
 * SKUs that already exist are returned as valid rows and flagged by the caller.
 */
export function validateProductRows(matrix: string[][], options: ValidateOptions): ImportSummary {
  const [headerRow, ...dataRows] = matrix;
  if (!headerRow) {
    return { rows: [], validCount: 0, errorCount: 0 };
  }
  const header = headerRow.map((cell) => cell.trim().toLowerCase());
  const missing = ["sku", "name", "base_price"].filter((column) => !header.includes(column));
  if (missing.length > 0) {
    return {
      rows: [{ rowNumber: 1, input: null, errors: [`Missing required column(s): ${missing.join(", ")}`] }],
      validCount: 0,
      errorCount: 1,
    };
  }

  const categoryBySlug = new Map(options.categories.map((category) => [category.slug.toLowerCase(), category]));
  const seenSkus = new Set<string>();

  const rows: ImportRow[] = dataRows.map((cells, index) => {
    const rowNumber = index + 2;
    const read = (column: string): string => {
      const position = header.indexOf(column);
      return position === -1 ? "" : (cells[position] ?? "");
    };
    const errors: string[] = [];

    const sku = read("sku").trim();
    const name = read("name").trim();
    if (!sku) errors.push("SKU is required");
    if (!name) errors.push("Name is required");
    if (sku && seenSkus.has(sku.toLowerCase())) errors.push(`Duplicate SKU "${sku}" in this file`);
    if (sku) seenSkus.add(sku.toLowerCase());

    const basePrice = parseNumber(read("base_price"));
    if (basePrice === null || basePrice < 0) errors.push("Original price must be a number of 0 or more");

    const categorySlug = read("category").trim().toLowerCase();
    const category = categoryBySlug.get(categorySlug);
    if (!category) errors.push(`Unknown category "${read("category").trim()}"`);

    const availability = (read("availability").trim().toUpperCase() || "IN_STOCK") as ProductAvailability;
    if (!AVAILABILITIES.includes(availability)) errors.push(`Availability must be one of ${AVAILABILITIES.join(", ")}`);

    const status = (read("status").trim().toUpperCase() || "DRAFT") as ProductStatus;
    if (!STATUSES.includes(status)) errors.push(`Status must be one of ${STATUSES.join(", ")}`);

    const featured = parseBoolean(read("featured"));
    if (featured === null) errors.push("Featured must be yes/no or true/false");

    // undefined = blank (inherit), null = unparseable, boolean = explicit
    const markupEnabledRaw = read("markup_enabled").trim();
    const markupEnabled: boolean | null | undefined = markupEnabledRaw === "" ? undefined : parseBoolean(markupEnabledRaw);
    if (markupEnabled === null) errors.push("Markup enabled must be yes/no or blank (inherit)");

    const markupPercent = parseNumber(read("markup_percent"));
    const markupFixed = parseNumber(read("markup_fixed_amount"));
    if (markupEnabled !== undefined && markupEnabled !== null && (markupPercent === null || markupPercent < 0 || markupPercent > MAX_MARKUP_PERCENT)) {
      errors.push(`Markup percent must be between 0 and ${MAX_MARKUP_PERCENT}`);
    }
    if (markupEnabled !== undefined && markupEnabled !== null && (markupFixed === null || markupFixed < 0)) {
      errors.push("Fixed markup amount must be 0 or more");
    }

    const imageUrls = read("image_urls")
      .split(IMAGE_SEPARATOR)
      .map((url) => url.trim())
      .filter(Boolean);

    if (errors.length > 0 || !category || basePrice === null || featured === null || markupEnabled === null) {
      return { rowNumber, input: null, errors };
    }

    const markup: MarkupSetting | null =
      markupEnabled === undefined
        ? null
        : { enabled: markupEnabled, percent: markupPercent ?? 0, fixedAmount: markupFixed ?? 0 };

    return {
      rowNumber,
      errors: [],
      input: {
        sku,
        name,
        description: read("description").trim(),
        categoryId: category.id,
        basePrice,
        markup,
        availability,
        status,
        isFeatured: featured,
        imageUrls,
      },
    };
  });

  const errorCount = rows.filter((row) => row.errors.length > 0).length;
  return { rows, validCount: rows.length - errorCount, errorCount };
}

export function buildTemplateCsv(): string {
  return buildCsv(EDITABLE_COLUMNS, [
    ["EXAMPLE-SKU-001", "Example product name", "Short description", "holidays", 10000, "IN_STOCK", "DRAFT", "no", "", "", "", "https://example.com/image.jpg"],
  ]);
}

export interface ExportItem {
  sku: string;
  name: string;
  description: string;
  categorySlug: string;
  basePrice: number;
  availability: ProductAvailability;
  status: ProductStatus;
  isFeatured: boolean;
  markup: MarkupSetting | null;
  imageUrls: string[];
  price: PriceBreakdown | null;
}

export function buildProductsCsv(items: ExportItem[]): string {
  const rows = items.map((item) => [
    item.sku,
    item.name,
    item.description,
    item.categorySlug,
    item.basePrice,
    item.availability,
    item.status,
    item.isFeatured ? "yes" : "no",
    item.markup === null ? "" : item.markup.enabled ? "yes" : "no",
    item.markup?.percent ?? "",
    item.markup?.fixedAmount ?? "",
    item.imageUrls.join(IMAGE_SEPARATOR),
    item.price?.markupSource ?? "",
    item.price?.markupAmount ?? "",
    item.price?.finalPrice ?? "",
  ]);
  return buildCsv(EXPORT_COLUMNS, rows);
}
