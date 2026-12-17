import { apiRequest } from "./api-client";

export type PaymentGatewayId = "paypal" | "cashfree" | "ccavenue" | "sabpaisa";

export type PaymentGatewayOption = {
  id: PaymentGatewayId;
  label: string;
  available: boolean;
};

export type PayableBooking = {
  id: string;
  sourceType: "booking" | "enquiry";
  service: string;
  subject?: string;
  travelDetails: Record<string, string>;
  amount: number;
  currency: string;
  updatedAt: string;
};

type PayableBookingsResponse = {
  ok: true;
  data: { items: PayableBooking[]; gateways: PaymentGatewayOption[] };
};

type CreatePaymentResponse = {
  ok: true;
  data: {
    attemptId: string;
    checkout:
      | { kind: "redirect"; url: string; providerOrderId: string }
      | { kind: "form"; url: string; fields: Record<string, string>; providerOrderId: string }
      | { kind: "cashfree"; paymentSessionId: string; mode: "sandbox" | "production"; providerOrderId: string };
  };
};

export async function listPayableBookings(): Promise<PayableBookingsResponse["data"]> {
  const response = await apiRequest<PayableBookingsResponse>("/payments/payable-bookings");
  return response.data;
}

export async function createPayment(input: {
  bookingRequestId?: string;
  enquiryId?: string;
  gateway: PaymentGatewayId;
}): Promise<CreatePaymentResponse["data"]> {
  const response = await apiRequest<CreatePaymentResponse>("/payments", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return response.data;
}

export async function verifyPayment(
  attemptId: string,
  providerOrderId?: string,
): Promise<{ status: "pending" | "paid" | "failed" }> {
  const response = await apiRequest<{
    ok: true;
    data: { status: "pending" | "paid" | "failed" };
  }>(`/payments/${encodeURIComponent(attemptId)}/verify`, {
    method: "POST",
    body: JSON.stringify(providerOrderId ? { providerOrderId } : {}),
  });
  return response.data;
}
