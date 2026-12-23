import { createCipheriv, createDecipheriv, createHash, randomUUID } from "node:crypto";
import { env } from "../config/env";
import { AppError } from "../utils/app-error";
import type { PaymentGateway } from "../models/PaymentAttempt";
import type { BookingRequestRecord } from "../models/BookingRequest";
import type { PaymentAttemptRecord } from "../models/PaymentAttempt";

type PaymentOwner = Pick<BookingRequestRecord, "customerName" | "email" | "phone">;
type Attempt = PaymentAttemptRecord & { id: string; _id: { toString(): string } };
type ProviderStart =
  | { kind: "redirect"; url: string; providerOrderId: string }
  | { kind: "form"; url: string; fields: Record<string, string>; providerOrderId: string }
  | { kind: "cashfree"; paymentSessionId: string; mode: "sandbox" | "production"; providerOrderId: string };

type CcavenueReply = {
  order_id?: string;
  order_status?: string;
  amount?: string;
  currency?: string;
};

const requestTimeoutMs = 12_000;

export function paymentGateways() {
  return [
    { id: "paypal", label: "PayPal", available: env.paymentGatewaysConfigured.paypal },
    { id: "cashfree", label: "Cashfree", available: env.paymentGatewaysConfigured.cashfree },
    { id: "ccavenue", label: "CCAvenue", available: env.paymentGatewaysConfigured.ccavenue },
    { id: "sabpaisa", label: "SabPaisa", available: env.paymentGatewaysConfigured.sabpaisa },
  ] as const;
}

export async function beginProviderCheckout(
  gateway: PaymentGateway,
  attempt: Attempt,
  owner: PaymentOwner,
): Promise<ProviderStart> {
  assertConfigured(gateway);
  assertCurrencySupported(gateway, attempt.currency);
  if (gateway === "paypal") return beginPaypal(attempt);
  if (gateway === "cashfree") return beginCashfree(attempt, owner);
  if (gateway === "ccavenue") return beginCcavenue(attempt, owner);
  return beginSabpaisa(attempt, owner);
}

export async function verifyProviderPayment(
  attempt: Attempt,
  providerOrderId?: string,
): Promise<"pending" | "paid" | "failed"> {
  if (attempt.gateway === "paypal") {
    if (!providerOrderId || providerOrderId !== attempt.providerOrderId) {
      throw new AppError(400, "INVALID_PAYMENT_REFERENCE", "The payment reference is invalid.");
    }
    return verifyPaypal(attempt, providerOrderId);
  }
  if (attempt.gateway === "cashfree") return verifyCashfree(attempt);
  throw new AppError(400, "PAYMENT_CALLBACK_REQUIRED", "This payment is confirmed by the payment provider callback.");
}

export function validateCcavenueCallback(
  attempt: Attempt,
  encryptedResponse: string,
): "pending" | "paid" | "failed" {
  assertConfigured("ccavenue");
  const plainText = decryptCcavenue(encryptedResponse, env.CCAVENUE_WORKING_KEY!);
  const params = new URLSearchParams(plainText);
  const response: CcavenueReply = {
    order_id: params.get("order_id") ?? undefined,
    order_status: params.get("order_status") ?? undefined,
    amount: params.get("amount") ?? undefined,
    currency: params.get("currency") ?? undefined,
  };
  if (response.order_id !== attempt.id) throw new AppError(400, "INVALID_PAYMENT_REFERENCE", "The payment reference is invalid.");
  assertCallbackAmount(attempt, response.amount, response.currency);
  if (response.order_status?.toLowerCase() === "success") return "paid";
  if (["failure", "aborted", "invalid"].includes(response.order_status?.toLowerCase() ?? "")) return "failed";
  return "pending";
}

export function validateSabpaisaCallback(
  attempt: Attempt,
  clientCode: string,
  encryptedResponse: string,
): "pending" | "paid" | "failed" {
  assertConfigured("sabpaisa");
  if (clientCode !== env.SABPAISA_CLIENT_CODE) throw new AppError(400, "INVALID_PAYMENT_CALLBACK", "The payment provider response is invalid.");
  const plainText = decryptSabpaisa(encryptedResponse);
  const params = new URLSearchParams(plainText);
  const transactionId = params.get("clientTxnId") ?? params.get("txnid");
  if (transactionId !== attempt.id) throw new AppError(400, "INVALID_PAYMENT_REFERENCE", "The payment reference is invalid.");
  const responseAmount = params.get("amount") ?? params.get("amt") ?? params.get("paidAmount");
  if (!responseAmount || !sameAmount(attempt.amount, Number(responseAmount), attempt.currency)) {
    throw new AppError(400, "PAYMENT_AMOUNT_MISMATCH", "The payment amount does not match the booking.");
  }
  const statusCode = params.get("statusCode");
  if (statusCode === "0000") return "paid";
  if (["0200", "0300"].includes(statusCode ?? "")) return "failed";
  return "pending";
}

function assertConfigured(gateway: PaymentGateway): void {
  if (!env.paymentGatewaysConfigured[gateway]) {
    throw new AppError(503, "PAYMENT_GATEWAY_UNAVAILABLE", `${gateway} is not configured. Contact support or choose another payment method.`);
  }
}

function assertCurrencySupported(gateway: PaymentGateway, currency: string): void {
  if ((gateway === "cashfree" || gateway === "sabpaisa") && currency !== "INR") {
    throw new AppError(400, "UNSUPPORTED_PAYMENT_CURRENCY", `${gateway} checkout currently supports INR payments only.`);
  }
  try {
    new Intl.NumberFormat("en", { style: "currency", currency }).format(1);
  } catch {
    throw new AppError(400, "UNSUPPORTED_PAYMENT_CURRENCY", "This booking currency is not supported.");
  }
}

function decimalPlaces(currency: string): number {
  return new Intl.NumberFormat("en", { style: "currency", currency }).resolvedOptions().maximumFractionDigits ?? 2;
}

function formatAmount(amount: number, currency: string): string {
  return amount.toFixed(decimalPlaces(currency));
}

function sameAmount(expected: number, actual: number, currency: string): boolean {
  return Number.isFinite(actual) && formatAmount(expected, currency) === formatAmount(actual, currency);
}

function assertCallbackAmount(attempt: Attempt, amount?: string, currency?: string): void {
  if (!amount || !sameAmount(attempt.amount, Number(amount), attempt.currency) || currency?.toUpperCase() !== attempt.currency) {
    throw new AppError(400, "PAYMENT_AMOUNT_MISMATCH", "The payment amount or currency does not match the booking.");
  }
}

function callbackUrl(gateway: PaymentGateway, attemptId: string): string {
  const url = new URL(`/api/v1/payments/callback/${gateway}`, env.PUBLIC_API_URL);
  url.searchParams.set("attemptId", attemptId);
  return url.toString();
}

function returnUrl(attemptId: string, gateway: PaymentGateway, cancelled = false, guest = false): string {
  const url = new URL(env.PAYMENT_RETURN_URL);
  if (guest) {
    url.pathname = "/payment-result";
    url.search = "";
    url.hash = "";
  }
  url.searchParams.set("attemptId", attemptId);
  url.searchParams.set("gateway", gateway);
  if (cancelled) url.searchParams.set("cancelled", "1");
  return url.toString();
}

type PaymentProviderName = "PayPal" | "Cashfree";

function providerRecord(value: unknown): Record<string, unknown> | undefined {
  return typeof value === "object" && value !== null ? value as Record<string, unknown> : undefined;
}

function providerErrorText(value: unknown): string | undefined {
  return typeof value === "string" ? value.slice(0, 200) : undefined;
}

async function providerFetch(
  url: string,
  init: RequestInit,
  provider: PaymentProviderName,
): Promise<Record<string, unknown>> {
  let response: Response;
  try {
    response = await fetch(url, {
      ...init,
      signal: AbortSignal.timeout(requestTimeoutMs),
    });
  } catch {
    throw new AppError(502, "PAYMENT_PROVIDER_UNAVAILABLE", "The payment provider could not be reached. Please try again.");
  }
  const body: unknown = await response.json().catch(() => undefined);
  if (!response.ok || !body || typeof body !== "object") {
    const providerBody = providerRecord(body);
    const issues = Array.isArray(providerBody?.details)
      ? providerBody.details.flatMap((detail) => {
        const detailRecord = providerRecord(detail);
        const issue = providerErrorText(detailRecord?.issue);
        const field = providerErrorText(detailRecord?.field);
        return issue ? [{ issue, ...(field ? { field } : {}) }] : [];
      }).slice(0, 5)
      : [];
    console.error("Payment provider API request failed.", {
      provider,
      status: response.status,
      name: providerErrorText(providerBody?.name),
      code: providerErrorText(providerBody?.error),
      message: providerErrorText(providerBody?.message),
      debugId: providerErrorText(providerBody?.debug_id),
      issues,
    });
    if (response.status === 401 || response.status === 403) {
      const environment = provider === "PayPal" ? env.PAYPAL_ENVIRONMENT : env.CASHFREE_ENVIRONMENT;
      throw new AppError(
        503,
        "PAYMENT_GATEWAY_AUTH_FAILED",
        `${provider} rejected the configured ${environment} credentials or API permissions. Check that the client ID and secret belong to the same ${environment} merchant app.`,
      );
    }
    if (provider === "PayPal" && issues.some(({ issue }) => issue === "CURRENCY_NOT_SUPPORTED")) {
      throw new AppError(400, "UNSUPPORTED_PAYMENT_CURRENCY", "PayPal does not support this currency. Choose another currency or payment method.");
    }
    throw new AppError(502, "PAYMENT_PROVIDER_ERROR", "The payment provider could not process this request. Please try again.");
  }
  return body as Record<string, unknown>;
}

async function paypalAccessToken(): Promise<string> {
  const baseUrl = env.PAYPAL_ENVIRONMENT === "production"
    ? "https://api-m.paypal.com"
    : "https://api-m.sandbox.paypal.com";
  let response: Response;
  try {
    response = await fetch(`${baseUrl}/v1/oauth2/token`, {
      method: "POST",
      headers: {
        Authorization: `Basic ${Buffer.from(`${env.PAYPAL_CLIENT_ID}:${env.PAYPAL_CLIENT_SECRET}`).toString("base64")}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: "grant_type=client_credentials",
      signal: AbortSignal.timeout(requestTimeoutMs),
    });
  } catch {
    throw new AppError(502, "PAYMENT_PROVIDER_UNAVAILABLE", "PayPal could not be reached. Please try again.");
  }
  const body: unknown = await response.json().catch(() => undefined);
  if (!response.ok || !body || typeof body !== "object" || typeof (body as { access_token?: unknown }).access_token !== "string") {
    const paypalError = body && typeof body === "object"
      ? body as { error?: unknown; debug_id?: unknown }
      : {};
    console.error("PayPal OAuth authorization failed.", {
      status: response.status,
      environment: env.PAYPAL_ENVIRONMENT,
      error: typeof paypalError.error === "string" ? paypalError.error.slice(0, 100) : "unknown",
      debugId: typeof paypalError.debug_id === "string" ? paypalError.debug_id.slice(0, 100) : undefined,
    });
    if (response.status === 401 && paypalError.error === "invalid_client") {
      throw new AppError(
        503,
        "PAYMENT_GATEWAY_AUTH_FAILED",
        `PayPal rejected the configured ${env.PAYPAL_ENVIRONMENT} client ID and secret. Use the matching credentials from the same ${env.PAYPAL_ENVIRONMENT} PayPal app.`,
      );
    }
    throw new AppError(502, "PAYMENT_PROVIDER_ERROR", "PayPal could not authorize this payment.");
  }
  return (body as { access_token: string }).access_token;
}

async function beginPaypal(attempt: Attempt): Promise<ProviderStart> {
  const baseUrl = env.PAYPAL_ENVIRONMENT === "production"
    ? "https://api-m.paypal.com"
    : "https://api-m.sandbox.paypal.com";
  const token = await paypalAccessToken();
  const body = await providerFetch(`${baseUrl}/v2/checkout/orders`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      "PayPal-Request-Id": attempt.id,
    },
    body: JSON.stringify({
      intent: "CAPTURE",
      purchase_units: [{
        reference_id: attempt.id,
        custom_id: attempt.id,
        amount: { currency_code: attempt.currency, value: formatAmount(attempt.amount, attempt.currency) },
      }],
      application_context: {
        user_action: "PAY_NOW",
        return_url: returnUrl(attempt.id, "paypal", false, !attempt.userId),
        cancel_url: returnUrl(attempt.id, "paypal", true, !attempt.userId),
      },
    }),
  }, "PayPal");
  const orderId = typeof body.id === "string" ? body.id : undefined;
  const links = Array.isArray(body.links) ? body.links as Array<{ rel?: string; href?: string }> : [];
  const approvalUrl = links.find((link) => link.rel === "approve")?.href;
  if (!orderId || !approvalUrl) throw new AppError(502, "PAYMENT_PROVIDER_ERROR", "PayPal did not provide a checkout link.");
  return { kind: "redirect", url: approvalUrl, providerOrderId: orderId };
}

async function verifyPaypal(attempt: Attempt, orderId: string): Promise<"pending" | "paid" | "failed"> {
  const baseUrl = env.PAYPAL_ENVIRONMENT === "production"
    ? "https://api-m.paypal.com"
    : "https://api-m.sandbox.paypal.com";
  const token = await paypalAccessToken();
  const orderUrl = `${baseUrl}/v2/checkout/orders/${encodeURIComponent(orderId)}`;
  const order = await providerFetch(orderUrl, {
    method: "GET",
    headers: { Authorization: `Bearer ${token}` },
  }, "PayPal");
  const orderUnits = Array.isArray(order.purchase_units) ? order.purchase_units as Array<Record<string, unknown>> : [];
  const orderUnit = orderUnits[0];
  const orderAmount = orderUnit?.amount as { currency_code?: string; value?: string } | undefined;
  if (
    orderUnit?.custom_id !== attempt.id ||
    orderAmount?.currency_code !== attempt.currency ||
    !sameAmount(attempt.amount, Number(orderAmount.value), attempt.currency)
  ) {
    throw new AppError(400, "PAYMENT_AMOUNT_MISMATCH", "The payment amount or booking reference does not match.");
  }
  if (order.status === "VOIDED") return "failed";
  if (order.status === "COMPLETED") {
    const payments = orderUnit.payments as { captures?: Array<Record<string, unknown>> } | undefined;
    return payments?.captures?.some((capture) => capture.status === "COMPLETED") ? "paid" : "pending";
  }
  if (order.status !== "APPROVED") return "pending";

  const body = await providerFetch(`${orderUrl}/capture`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      "PayPal-Request-Id": `${attempt.id}-capture`,
    },
    body: "{}",
  }, "PayPal");
  const units = Array.isArray(body.purchase_units) ? body.purchase_units as Array<Record<string, unknown>> : [];
  const unit = units[0];
  const payments = unit?.payments as { captures?: Array<Record<string, unknown>> } | undefined;
  const capture = payments?.captures?.[0];
  const amount = capture?.amount as { currency_code?: string; value?: string } | undefined;
  if (unit?.custom_id !== attempt.id || amount?.currency_code !== attempt.currency || !sameAmount(attempt.amount, Number(amount.value), attempt.currency)) {
    throw new AppError(400, "PAYMENT_AMOUNT_MISMATCH", "The payment amount or booking reference does not match.");
  }
  if (capture?.status === "COMPLETED") return "paid";
  if (capture?.status === "DECLINED" || capture?.status === "FAILED") return "failed";
  return "pending";
}

function cashfreeBaseUrl(): string {
  return env.CASHFREE_ENVIRONMENT === "production" ? "https://api.cashfree.com/pg" : "https://sandbox.cashfree.com/pg";
}

function cashfreeHeaders(): Record<string, string> {
  return {
    "Content-Type": "application/json",
    "x-api-version": "2023-08-01",
    "x-client-id": env.CASHFREE_CLIENT_ID!,
    "x-client-secret": env.CASHFREE_CLIENT_SECRET!,
  };
}

async function beginCashfree(attempt: Attempt, owner: PaymentOwner): Promise<ProviderStart> {
  const phone = owner.phone.replace(/\D/g, "").slice(-10);
  if (phone.length !== 10) throw new AppError(400, "INVALID_CUSTOMER_PHONE", "Cashfree requires a valid 10-digit mobile number on the booking.");
  const body = await providerFetch(`${cashfreeBaseUrl()}/orders`, {
    method: "POST",
    headers: { ...cashfreeHeaders(), "x-idempotency-key": randomUUID() },
    body: JSON.stringify({
      order_id: attempt.id,
      order_amount: Number(formatAmount(attempt.amount, attempt.currency)),
      order_currency: attempt.currency,
      customer_details: {
        customer_id: attempt.userId?.toString() ?? attempt.id,
        customer_name: owner.customerName,
        customer_email: owner.email,
        customer_phone: phone,
      },
      order_meta: { return_url: returnUrl(attempt.id, "cashfree", false, !attempt.userId) },
    }),
  }, "Cashfree");
  if (typeof body.payment_session_id !== "string") throw new AppError(502, "PAYMENT_PROVIDER_ERROR", "Cashfree did not create a checkout session.");
  return {
    kind: "cashfree",
    paymentSessionId: body.payment_session_id,
    mode: env.CASHFREE_ENVIRONMENT,
    providerOrderId: attempt.id,
  };
}

async function verifyCashfree(attempt: Attempt): Promise<"pending" | "paid" | "failed"> {
  const body = await providerFetch(`${cashfreeBaseUrl()}/orders/${encodeURIComponent(attempt.id)}`, {
    method: "GET",
    headers: cashfreeHeaders(),
  }, "Cashfree");
  if (
    typeof body.order_amount !== "number" ||
    body.order_currency !== attempt.currency ||
    !sameAmount(attempt.amount, body.order_amount, attempt.currency)
  ) {
    throw new AppError(400, "PAYMENT_AMOUNT_MISMATCH", "The payment amount or currency does not match the booking.");
  }
  if (body.order_status === "PAID") return "paid";
  if (body.order_status === "EXPIRED" || body.order_status === "TERMINATED") return "failed";
  return "pending";
}

function encryptCcavenue(plainText: string, workingKey: string): string {
  const key = createHash("md5").update(workingKey).digest();
  const cipher = createCipheriv("aes-128-cbc", key, Buffer.alloc(16, 0));
  return Buffer.concat([cipher.update(plainText, "utf8"), cipher.final()]).toString("hex");
}

function decryptCcavenue(encryptedText: string, workingKey: string): string {
  try {
    const key = createHash("md5").update(workingKey).digest();
    const decipher = createDecipheriv("aes-128-cbc", key, Buffer.alloc(16, 0));
    return Buffer.concat([
      decipher.update(Buffer.from(encryptedText, "hex")),
      decipher.final(),
    ]).toString("utf8");
  } catch {
    throw new AppError(400, "INVALID_PAYMENT_CALLBACK", "The payment provider response could not be verified.");
  }
}

async function beginCcavenue(attempt: Attempt, owner: PaymentOwner): Promise<ProviderStart> {
  const payload = new URLSearchParams({
    merchant_id: env.CCAVENUE_MERCHANT_ID!,
    order_id: attempt.id,
    currency: attempt.currency,
    amount: formatAmount(attempt.amount, attempt.currency),
    redirect_url: callbackUrl("ccavenue", attempt.id),
    cancel_url: callbackUrl("ccavenue", attempt.id),
    language: "EN",
    billing_name: owner.customerName,
    billing_email: owner.email,
    billing_tel: owner.phone,
  });
  return {
    kind: "form",
    url: env.CCAVENUE_CHECKOUT_URL,
    providerOrderId: attempt.id,
    fields: {
      encRequest: encryptCcavenue(payload.toString(), env.CCAVENUE_WORKING_KEY!),
      access_code: env.CCAVENUE_ACCESS_CODE!,
    },
  };
}

function encryptSabpaisa(plainText: string): string {
  const cipher = createCipheriv(
    "aes-128-cbc",
    Buffer.from(env.SABPAISA_AUTH_KEY!, "utf8"),
    Buffer.from(env.SABPAISA_AUTH_IV!, "utf8"),
  );
  return Buffer.concat([cipher.update(plainText, "utf8"), cipher.final()]).toString("base64");
}

function decryptSabpaisa(encryptedText: string): string {
  try {
    const decipher = createDecipheriv(
      "aes-128-cbc",
      Buffer.from(env.SABPAISA_AUTH_KEY!, "utf8"),
      Buffer.from(env.SABPAISA_AUTH_IV!, "utf8"),
    );
    return Buffer.concat([
      decipher.update(Buffer.from(encryptedText, "base64")),
      decipher.final(),
    ]).toString("utf8");
  } catch {
    throw new AppError(400, "INVALID_PAYMENT_CALLBACK", "The payment provider response could not be verified.");
  }
}

async function beginSabpaisa(attempt: Attempt, owner: PaymentOwner): Promise<ProviderStart> {
  const names = owner.customerName.trim().split(/\s+/);
  const payload = new URLSearchParams({
    clientCode: env.SABPAISA_CLIENT_CODE!,
    username: env.SABPAISA_TRANS_USERNAME!,
    pass: env.SABPAISA_TRANS_PASSWORD!,
    authkey: env.SABPAISA_AUTH_KEY!,
    authiv: env.SABPAISA_AUTH_IV!,
    authFlag: "true",
    authType: "Encryption",
    txnid: attempt.id,
    apiVersion: "1",
    fn: names[0] ?? "",
    ln: names.slice(1).join(" "),
    amt: formatAmount(attempt.amount, attempt.currency),
    con: owner.phone,
    email: owner.email,
    add: "",
    amountType: attempt.currency,
    channelId: "W",
    callbackUrl: callbackUrl("sabpaisa", attempt.id),
    byPassFlag: "true",
  });
  const url = env.SABPAISA_ENVIRONMENT === "production"
    ? "https://securepay.sabpaisa.in/SabPaisa/sabPaisaInit?v=1"
    : "https://stage-securepay.sabpaisa.in/SabPaisa/sabPaisaInit?v=1";
  return {
    kind: "form",
    url,
    providerOrderId: attempt.id,
    fields: {
      clientCode: env.SABPAISA_CLIENT_CODE!,
      encData: encryptSabpaisa(payload.toString()),
    },
  };
}

