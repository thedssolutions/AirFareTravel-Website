import { apiRequest } from "./api-client";

export type PaymentGatewayId = "paypal" | "cashfree" | "ccavenue" | "sabpaisa";
export type PaymentCurrency = string;

const fallbackCurrencies = (
  "AED AFN ALL AMD ANG AOA ARS AUD AWG AZN BAM BBD BDT BGN BHD BIF BMD BND BOB BRL BSD BTN BWP BYN BZD CAD CDF CHF CLP CNY COP CRC CUP CVE CZK DJF DKK DOP DZD EGP ERN ETB EUR FJD FKP GBP GEL GHS GIP GMD GNF GTQ GYD HKD HNL HTG HUF IDR ILS INR IQD IRR ISK JMD JOD JPY KES KGS KHR KMF KRW KWD KYD KZT LAK LBP LKR LRD LSL LYD MAD MDL MGA MKD MMK MNT MOP MRU MUR MVR MWK MXN MYR MZN NAD NGN NIO NOK NPR NZD OMR PAB PEN PGK PHP PKR PLN PYG QAR RON RSD RUB RWF SAR SBD SCR SDG SEK SGD SHP SLE SOS SRD SSP STN SYP SZL THB TJS TMT TND TOP TRY TTD TWD TZS UAH UGX USD UYU UZS VES VND VUV WST XAF XCD XCG XOF XPF YER ZAR ZMW ZWG"
).split(" ");

function isRuntimeCurrencySupported(code: string): boolean {
  try {
    new Intl.NumberFormat("en", { style: "currency", currency: code }).format(1);
    return true;
  } catch {
    return false;
  }
}

const runtimeCurrencies = typeof Intl.supportedValuesOf === "function"
  ? Intl.supportedValuesOf("currency")
  : fallbackCurrencies;

export const PAYMENT_CURRENCIES = [...new Set(["INR", ...runtimeCurrencies])]
  .filter(isRuntimeCurrencySupported)
  .sort((a, b) => a === "INR" ? -1 : b === "INR" ? 1 : a.localeCompare(b));

export function paymentCurrencyLabel(code: string): string {
  try {
    const name = new Intl.DisplayNames(["en"], { type: "currency" }).of(code);
    return name && name !== code ? `${code} — ${name}` : code;
  } catch {
    return code;
  }
}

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

export async function createGuestPayment(input: {
  amount: number;
  currency: PaymentCurrency;
  name: string;
  email: string;
  phone: string;
  gateway: PaymentGatewayId;
}): Promise<CreatePaymentResponse["data"]> {
  const response = await apiRequest<CreatePaymentResponse>("/payments/guest", {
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

export async function verifyGuestPayment(
  attemptId: string,
  providerOrderId?: string,
): Promise<{ status: "pending" | "paid" | "failed" }> {
  const response = await apiRequest<{
    ok: true;
    data: { status: "pending" | "paid" | "failed" };
  }>(`/payments/guest/${encodeURIComponent(attemptId)}/verify`, {
    method: "POST",
    body: JSON.stringify(providerOrderId ? { providerOrderId } : {}),
  });
  return response.data;
}
