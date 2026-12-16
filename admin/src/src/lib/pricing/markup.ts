/**
 * Centralised product price markup engine.
 *
 * Business rules (see docs/pricing-rules.md):
 * - Original price is stored separately and is never overwritten.
 * - Prices are TAX-INCLUSIVE: the markup percentage is applied to the
 *   tax-inclusive original price, and the final selling price is tax-inclusive.
 * - Priority: product markup > category markup > global markup.
 *   A product or category markup that exists but is disabled means "no markup"
 *   (it does not fall through to a lower-priority rule).
 * - Final Price = Original + (Original × percent / 100) + fixed amount,
 *   rounded half-up to 2 decimal places (paise).
 *
 * This module has no dependencies so that admin screens, the future backend
 * and tests all share the same calculation.
 */

export type TaxBasis = "TAX_INCLUSIVE" | "TAX_EXCLUSIVE";

/** Selected basis for this project. Tax-exclusive mode needs tax rates and is not implemented yet. */
export const PRICING_TAX_BASIS: TaxBasis = "TAX_INCLUSIVE";

export const MAX_MARKUP_PERCENT = 1000;

export interface MarkupSetting {
  enabled: boolean;
  percent: number;
  fixedAmount: number;
}

export type MarkupSource = "PRODUCT" | "CATEGORY" | "GLOBAL" | "NONE";

export interface PriceInput {
  basePrice: number;
  /** null = inherit from the next rule down the priority chain. */
  productMarkup: MarkupSetting | null;
  categoryMarkup: MarkupSetting | null;
  globalMarkup: MarkupSetting;
}

export interface PriceBreakdown {
  originalPrice: number;
  markupSource: MarkupSource;
  markupPercent: number;
  markupFixedAmount: number;
  markupAmount: number;
  finalPrice: number;
}

export const NO_MARKUP: MarkupSetting = { enabled: false, percent: 0, fixedAmount: 0 };

/** Rounds half-up to 2 decimals. Works in paise to avoid binary floating-point drift (1.005 → 1.01). */
export function roundMoney(value: number): number {
  if (!Number.isFinite(value)) {
    throw new RangeError(`Cannot round a non-finite amount: ${value}`);
  }
  const sign = value < 0 ? -1 : 1;
  const paise = Math.round(Number((Math.abs(value) * 100).toPrecision(12)));
  return (sign * paise) / 100;
}

export function validateMarkupSetting(setting: MarkupSetting, label: string): void {
  if (!Number.isFinite(setting.percent) || setting.percent < 0 || setting.percent > MAX_MARKUP_PERCENT) {
    throw new RangeError(`${label}: markup percent must be between 0 and ${MAX_MARKUP_PERCENT}`);
  }
  if (!Number.isFinite(setting.fixedAmount) || setting.fixedAmount < 0) {
    throw new RangeError(`${label}: fixed markup amount must be 0 or more`);
  }
}

/** Picks the markup rule that applies, following product > category > global priority. */
export function resolveMarkup(
  input: Pick<PriceInput, "productMarkup" | "categoryMarkup" | "globalMarkup">,
): { setting: MarkupSetting; source: Exclude<MarkupSource, "NONE"> } {
  if (input.productMarkup) return { setting: input.productMarkup, source: "PRODUCT" };
  if (input.categoryMarkup) return { setting: input.categoryMarkup, source: "CATEGORY" };
  return { setting: input.globalMarkup, source: "GLOBAL" };
}

export function calculateSellingPrice(input: PriceInput): PriceBreakdown {
  if (!Number.isFinite(input.basePrice) || input.basePrice < 0) {
    throw new RangeError("Original price must be a non-negative number");
  }

  const originalPrice = roundMoney(input.basePrice);
  const { setting, source } = resolveMarkup(input);
  validateMarkupSetting(setting, `${source} markup`);

  if (!setting.enabled) {
    return {
      originalPrice,
      markupSource: "NONE",
      markupPercent: 0,
      markupFixedAmount: 0,
      markupAmount: 0,
      finalPrice: originalPrice,
    };
  }

  const markupAmount = roundMoney((originalPrice * setting.percent) / 100 + setting.fixedAmount);
  return {
    originalPrice,
    markupSource: source,
    markupPercent: setting.percent,
    markupFixedAmount: setting.fixedAmount,
    markupAmount,
    finalPrice: roundMoney(originalPrice + markupAmount),
  };
}

const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatInr(value: number): string {
  return inrFormatter.format(roundMoney(value));
}
