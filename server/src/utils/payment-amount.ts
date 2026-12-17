import { AppError } from "./app-error";

export function validatePayableAmountCurrency(amount: number, currency: string): void {
  let fractionDigits: number;
  try {
    fractionDigits = new Intl.NumberFormat("en", {
      style: "currency",
      currency,
    }).resolvedOptions().maximumFractionDigits ?? 2;
  } catch {
    throw new AppError(400, "INVALID_PAYABLE_CURRENCY", "The payable currency is not supported.");
  }
  if (Math.abs(amount - Number(amount.toFixed(fractionDigits))) > 1e-8) {
    throw new AppError(400, "INVALID_PAYABLE_AMOUNT", `The payable amount must use no more than ${fractionDigits} decimal places.`);
  }
}
