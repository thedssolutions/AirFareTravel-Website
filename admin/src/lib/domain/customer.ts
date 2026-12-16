/** Customer domain types. Dummy data only: no real personal information. */

export type CustomerStatus = "ACTIVE" | "INACTIVE" | "BLOCKED";

export interface CustomerAddress {
  line1: string;
  line2: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export interface CustomerActivity {
  id: string;
  /** ISO timestamp */
  at: string;
  description: string;
}

export interface Customer {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  avatarUrl: string;
  address: CustomerAddress;
  status: CustomerStatus;
  /** ISO timestamp, set when the customer is created */
  registeredAt: string;
  /** Internal notes, not shown to the customer */
  notes: string;
  activity: CustomerActivity[];
}

/** Fields the admin edits. Registration date and activity are managed by the service. */
export type CustomerInput = Pick<
  Customer,
  "fullName" | "email" | "phone" | "avatarUrl" | "address" | "status" | "notes"
>;

/** Totals derived from orders. Never stored on the customer. */
export interface CustomerStats {
  totalOrders: number;
  totalSpending: number;
  lastOrderAt: string | null;
}

export type CustomerWithStats = Customer & CustomerStats;

export type CustomerSortField = "fullName" | "registeredAt" | "totalOrders" | "totalSpending";

export interface CustomerListQuery {
  page: number;
  pageSize: number;
  search?: string;
  status?: CustomerStatus;
  sortBy: CustomerSortField;
  sortDir: "asc" | "desc";
}
