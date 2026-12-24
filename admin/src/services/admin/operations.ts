import { apiRequest } from "@/lib/api-client";

export type EnquiryStatus = "new" | "contacted" | "quoted" | "closed";
export type AdminEnquiry = {
  id: string;
  type: string;
  subject: string;
  sourcePage?: string;
  fields: Record<string, string>;
  status: EnquiryStatus;
  internalNote: string;
  payableAmount?: number;
  payableCurrency?: string;
  paymentStatus: "inactive" | "unpaid" | "paid";
  paymentInProgress?: boolean;
  createdAt: string;
  updatedAt: string;
};

export type AdminCustomer = {
  id: string;
  name: string;
  email: string;
  phone: string;
  status: "active";
  registeredAt: string;
  bookingRequests: number;
  lastRequestAt: string | null;
};

export type CustomerBookingRequest = {
  _id: string;
  service: string;
  customerName: string;
  email: string;
  phone: string;
  travelDetails: Record<string, string>;
  priceSnapshot?: { name: string; amount: number; currency: string; unit: string };
  status: string;
  createdAt: string;
};

export type DashboardMetrics = {
  customers: number;
  enquiries: { total: number; byStatus: Record<string, number> };
  bookingRequests: { total: number; byStatus: Record<string, number> };
  activeOffers: Record<string, number>;
  cms: { total: number; byStatus: Record<string, number> };
  generatedAt: string;
};

type Paginated<T> = {
  items: T[];
  pagination: { page: number; limit: number; total: number; pages: number };
};

export type AdminEnquiriesPage = Paginated<AdminEnquiry> & {
  statusCounts: Record<string, number>;
  types: string[];
};

export async function getDashboardMetrics(): Promise<DashboardMetrics> {
  const response = await apiRequest<{ ok: true; data: DashboardMetrics }>("/admin/dashboard");
  return response.data;
}

export async function listAdminEnquiries(input: {
  page: number;
  limit: number;
  q?: string;
  status?: EnquiryStatus;
  type?: string;
}): Promise<AdminEnquiriesPage> {
  const query = new URLSearchParams({ page: String(input.page), limit: String(input.limit) });
  if (input.q) query.set("q", input.q);
  if (input.status) query.set("status", input.status);
  if (input.type) query.set("type", input.type);
  const response = await apiRequest<{ ok: true; data: AdminEnquiriesPage }>(`/admin/enquiries?${query}`);
  return response.data;
}

export async function updateAdminEnquiry(
  id: string,
  input: {
    status?: EnquiryStatus;
    internalNote?: string;
    paymentActive?: boolean;
    payableAmount?: number;
    payableCurrency?: string;
  },
): Promise<AdminEnquiry> {
  const response = await apiRequest<{ ok: true; data: { item: AdminEnquiry } }>(
    `/admin/enquiries/${encodeURIComponent(id)}`,
    { method: "PATCH", body: JSON.stringify(input) },
  );
  return response.data.item;
}

export async function listAdminCustomers(input: {
  page: number;
  limit: number;
  q?: string;
}): Promise<Paginated<AdminCustomer>> {
  const query = new URLSearchParams({ page: String(input.page), limit: String(input.limit) });
  if (input.q) query.set("q", input.q);
  const response = await apiRequest<{ ok: true; data: Paginated<AdminCustomer> }>(`/admin/customers?${query}`);
  return response.data;
}

export async function getAdminCustomer(id: string): Promise<{
  customer: AdminCustomer;
  bookingRequests: CustomerBookingRequest[];
}> {
  const response = await apiRequest<{
    ok: true;
    data: { customer: AdminCustomer; bookingRequests: CustomerBookingRequest[] };
  }>(`/admin/customers/${encodeURIComponent(id)}`);
  return response.data;
}
