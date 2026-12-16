/** Order domain types. Dummy data only: no payment processing and no card or bank details are stored. */

export type OrderStatus = "PENDING" | "CONFIRMED" | "PROCESSING" | "COMPLETED" | "CANCELLED";
export type PaymentStatus = "UNPAID" | "PARTIALLY_PAID" | "PAID" | "REFUNDED";
export type PaymentMethod = "CARD" | "UPI" | "NET_BANKING" | "BANK_TRANSFER" | "CASH";
export type OrderCategory = "FLIGHT" | "BUS" | "HOLIDAY" | "CITY_BREAK" | "CRUISE" | "VISA" | "HOTEL";

export interface OrderItem {
  id: string;
  /** SKU of the product in the inventory demo data */
  productSku: string;
  description: string;
  category: OrderCategory;
  quantity: number;
  /** Selling price per unit, in INR, already including markup */
  unitPrice: number;
}

export interface OrderTimelineEvent {
  id: string;
  /** ISO timestamp */
  at: string;
  label: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerId: string;
  /** Snapshot taken when the order was placed */
  customerName: string;
  customerEmail: string;
  /** ISO timestamp */
  orderDate: string;
  /** YYYY-MM-DD */
  travelDate: string;
  items: OrderItem[];
  discountAmount: number;
  /** Percent applied to the discounted amount */
  taxRate: number;
  amountPaid: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  /** Shown on the invoice */
  customerNotes: string;
  /** Internal only */
  internalNotes: string;
  timeline: OrderTimelineEvent[];
  /** ISO timestamp */
  updatedAt: string;
}

export type OrderInput = Omit<Order, "id" | "orderNumber" | "timeline" | "updatedAt">;

export interface OrderTotals {
  subtotal: number;
  discountAmount: number;
  taxableAmount: number;
  taxAmount: number;
  total: number;
  amountPaid: number;
  balanceDue: number;
}

export type OrderWithTotals = Order & { totals: OrderTotals };

export type OrderSortField = "orderDate" | "travelDate" | "customerName" | "total";

export interface OrderListQuery {
  page: number;
  pageSize: number;
  search?: string;
  orderStatus?: OrderStatus;
  paymentStatus?: PaymentStatus;
  customerId?: string;
  /** YYYY-MM-DD, inclusive */
  orderDateFrom?: string;
  /** YYYY-MM-DD, inclusive */
  orderDateTo?: string;
  sortBy: OrderSortField;
  sortDir: "asc" | "desc";
}
