import { z } from "zod";

const supportedCurrencies = new Set([
  "INR",
  ...(typeof Intl.supportedValuesOf === "function" ? Intl.supportedValuesOf("currency") : []),
]);

function currencyFractionDigits(currency: string): number | undefined {
  if (!supportedCurrencies.has(currency)) return undefined;
  try {
    return new Intl.NumberFormat("en", { style: "currency", currency }).resolvedOptions().maximumFractionDigits;
  } catch {
    return undefined;
  }
}

export const guestPaymentSchema = z.object({
  amount: z.number().finite().min(1).max(10_000_000),
  currency: z.string().regex(/^[A-Z]{3}$/).refine(
    (currency) => currencyFractionDigits(currency) !== undefined,
    "Choose a supported currency.",
  ),
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(254),
  phone: z.string().trim().min(10).max(24).regex(/^[+\d\s()-]+$/),
  gateway: z.enum(["paypal", "cashfree", "ccavenue", "sabpaisa"]),
}).strict().superRefine(({ amount, currency }, context) => {
  const fractionDigits = currencyFractionDigits(currency);
  if (fractionDigits === undefined) return;
  const scaledAmount = amount * 10 ** fractionDigits;
  if (Math.abs(scaledAmount - Math.round(scaledAmount)) > 1e-7) {
    context.addIssue({
      code: "custom",
      path: ["amount"],
      message: `Enter an amount with no more than ${fractionDigits} decimal places.`,
    });
  }
});

export type GuestPaymentInput = z.infer<typeof guestPaymentSchema>;
