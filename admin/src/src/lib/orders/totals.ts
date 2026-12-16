import { roundMoney } from "@/lib/pricing/markup";
import type { OrderItem, OrderTotals } from "@/lib/domain/order";

export interface TotalsInput {
  items: Pick<OrderItem, "quantity" | "unitPrice">[];
  discountAmount: number;
  taxRate: number;
  amountPaid: number;
}

/**
 * Order arithmetic: subtotal = Σ(quantity × unit price); the discount is capped at the subtotal;
 * tax = (subtotal − discount) × tax rate; total = taxable amount + tax; balance = total − amount paid.
 */
export function calculateOrderTotals(input: TotalsInput): OrderTotals {
  const subtotal = roundMoney(input.items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0));
  const discountAmount = roundMoney(Math.min(Math.max(input.discountAmount, 0), subtotal));
  const taxableAmount = roundMoney(subtotal - discountAmount);
  const taxAmount = roundMoney((taxableAmount * Math.max(input.taxRate, 0)) / 100);
  const total = roundMoney(taxableAmount + taxAmount);
  const amountPaid = roundMoney(Math.max(input.amountPaid, 0));
  return {
    subtotal,
    discountAmount,
    taxableAmount,
    taxAmount,
    total,
    amountPaid,
    balanceDue: roundMoney(total - amountPaid),
  };
}
