import { apiRequest } from "@/lib/api-client";

export type AdminPaymentStatus = "pending" | "paid" | "failed";
export type AdminPaymentGateway = "paypal" | "cashfree" | "ccavenue" | "sabpaisa";

export type AdminPayment = {
  id: string;
  sourceType: "booking" | "enquiry" | "guest";
  sourceId?: string;
  customerName: string;
  customerEmail: string;
  service: string;
  subject?: string;
  gateway: AdminPaymentGateway;
  status: AdminPaymentStatus;
  amount: number;
  currency: string;
  createdAt: string;
};

export type AdminPaymentsPage = {
  items: AdminPayment[];
  summary: {
    total: number;
    paid: number;
    pending: number;
    failed: number;
    paidTotals: Array<{ currency: string; amount: number }>;
  };
  pagination: { page: number; limit: number; total: number; pages: number };
};

export async function listAdminPayments(input: {
  page: number;
  limit: number;
  status?: AdminPaymentStatus;
  gateway?: AdminPaymentGateway;
}): Promise<AdminPaymentsPage> {
  const params = new URLSearchParams({
    page: String(input.page),
    limit: String(input.limit),
  });
  if (input.status) params.set("status", input.status);
  if (input.gateway) params.set("gateway", input.gateway);

  const response = await apiRequest<{ ok: true; data: AdminPaymentsPage }>(
    `/admin/payments?${params.toString()}`,
  );
  return response.data;
}
