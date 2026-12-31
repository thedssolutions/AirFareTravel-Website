"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { CreditCard, Headset, ShieldCheck } from "lucide-react";
import AccountPortalShell from "@/components/account/AccountPortalShell";
import {
  createPayment,
  listPayableBookings,
  verifyPayment,
  type PayableBooking,
  type PaymentGatewayId,
  type PaymentGatewayOption,
} from "@/lib/payments-api";

declare global {
  interface Window {
    Cashfree?: (options: { mode: "sandbox" | "production" }) => {
      checkout: (options: { paymentSessionId: string; redirectTarget: "_self" }) => Promise<unknown>;
    };
  }
}

const gatewayOrder: PaymentGatewayId[] = ["paypal", "cashfree", "ccavenue", "sabpaisa"];
const gatewayLabels: Record<PaymentGatewayId, string> = {
  paypal: "PayPal",
  cashfree: "Cashfree",
  ccavenue: "CCAvenue",
  sabpaisa: "SabPaisa",
};
const gatewayButtonColors: Record<PaymentGatewayId, string> = {
  paypal: "bg-[#003087] hover:bg-[#00246a] focus-visible:ring-[#003087]",
  cashfree: "bg-[#5B2EFF] hover:bg-[#4820d6] focus-visible:ring-[#5B2EFF]",
  ccavenue: "bg-[#F58220] hover:bg-[#d96b0b] focus-visible:ring-[#F58220]",
  sabpaisa: "bg-[#5B2B82] hover:bg-[#462064] focus-visible:ring-[#5B2B82]",
};
const gatewayButtonBaseClass =
  "inline-flex min-h-12 min-w-[220px] items-center justify-center gap-2 rounded-xl border border-transparent px-5 py-3 text-sm font-semibold text-white shadow-md transition duration-200 hover:-translate-y-0.5 hover:shadow-lg active:translate-y-0 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-100 disabled:hover:translate-y-0 disabled:hover:shadow-md disabled:active:scale-100";

function formatMoney(amount: number, currency: string): string {
  try {
    return new Intl.NumberFormat(undefined, { style: "currency", currency }).format(amount);
  } catch {
    return `${currency} ${amount.toLocaleString()}`;
  }
}

async function loadCashfreeSdk(): Promise<NonNullable<Window["Cashfree"]>> {
  if (window.Cashfree) return window.Cashfree;
  await new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>('script[data-cashfree-sdk="true"]');
    if (existing) {
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener("error", () => reject(new Error("Could not load Cashfree checkout.")), { once: true });
      return;
    }
    const script = document.createElement("script");
    script.src = "https://sdk.cashfree.com/js/v3/cashfree.js";
    script.async = true;
    script.dataset.cashfreeSdk = "true";
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Could not load Cashfree checkout."));
    document.head.appendChild(script);
  });
  if (!window.Cashfree) throw new Error("Cashfree checkout did not initialize.");
  return window.Cashfree;
}

function postToGateway(url: string, fields: Record<string, string>): void {
  const target = new URL(url);
  if (target.protocol !== "https:" && target.hostname !== "localhost") {
    throw new Error("The payment provider returned an insecure checkout URL.");
  }
  const form = document.createElement("form");
  form.method = "POST";
  form.action = target.toString();
  form.style.display = "none";
  for (const [name, value] of Object.entries(fields)) {
    const input = document.createElement("input");
    input.type = "hidden";
    input.name = name;
    input.value = value;
    form.appendChild(input);
  }
  document.body.appendChild(form);
  form.submit();
}

export default function PaymentsPage() {
  const [bookings, setBookings] = useState<PayableBooking[]>([]);
  const [gateways, setGateways] = useState<PaymentGatewayOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const reload = useCallback(async () => {
    const data = await listPayableBookings();
    setBookings(data.items);
    setGateways(data.gateways);
  }, []);

  useEffect(() => {
    let active = true;
    const finishReturn = async () => {
      const params = new URLSearchParams(window.location.search);
      const attemptId = params.get("attemptId");
      const gateway = params.get("gateway");
      const cancelled = params.get("cancelled");
      const callbackResult = params.get("result");
      if (attemptId && gateway === "paypal" && !cancelled) {
        const orderId = params.get("token");
        if (!orderId) throw new Error("PayPal did not return a payment reference.");
        const result = await verifyPayment(attemptId, orderId);
        if (result.status === "paid") setNotice("Payment received. Your payment is complete.");
        else if (result.status === "failed") setError("Payment could not be completed. Please try again.");
        else setNotice("Payment is still processing. Refresh in a moment to check its status.");
      } else if (attemptId && gateway === "cashfree") {
        const result = await verifyPayment(attemptId);
        if (result.status === "paid") setNotice("Payment received. Your payment is complete.");
        else if (result.status === "failed") setError("Payment could not be completed. Please try again.");
        else setNotice("Payment is still processing. Refresh in a moment to check its status.");
      } else if (callbackResult === "paid") {
        setNotice("Payment received. Your booking payment is complete.");
      } else if (callbackResult === "failed" || cancelled) {
        setError("Payment was not completed. You can try again once the current payment attempt closes.");
      } else if (callbackResult === "pending") {
        setNotice("Payment is still processing. Refresh in a moment to check its status.");
      }

      if (attemptId || gateway || cancelled || callbackResult) {
        window.history.replaceState({}, "", window.location.pathname);
      }
    };

    finishReturn()
      .catch((reason: unknown) => {
        if (active) setError(reason instanceof Error ? reason.message : "Could not verify the payment.");
      })
      .finally(() => {
        if (active) {
          void reload()
            .catch((reason: unknown) => setError(reason instanceof Error ? reason.message : "Could not load payable bookings."))
            .finally(() => setLoading(false));
        }
      });

    return () => {
      active = false;
    };
  }, [reload]);

  async function startPayment(booking: PayableBooking, gateway: PaymentGatewayId) {
    setBusy(`${booking.id}:${gateway}`);
    setError("");
    setNotice("");
    try {
      const result = await createPayment({
        ...(booking.sourceType === "booking" ? { bookingRequestId: booking.id } : { enquiryId: booking.id }),
        gateway,
      });
      const checkout = result.checkout;
      if (checkout.kind === "redirect") {
        window.location.assign(checkout.url);
        return;
      }
      if (checkout.kind === "form") {
        postToGateway(checkout.url, checkout.fields);
        return;
      }
      const cashfree = await loadCashfreeSdk();
      await cashfree({ mode: checkout.mode }).checkout({
        paymentSessionId: checkout.paymentSessionId,
        redirectTarget: "_self",
      });
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not start the payment.");
      setBusy("");
    }
  }

  const gatewayMap = new Map(gateways.map((gateway) => [gateway.id, gateway]));

  return (
    <AccountPortalShell
      activePath="/my-account/payments"
      title="Make a payment"
      subtitle="Review and complete a payment confirmed by our travel team."
      hideSidebar
      standalone
    >
      <div className="space-y-5">
        <header className="rounded-2xl bg-gradient-to-r from-sky-700 via-blue-600 to-indigo-700 px-5 py-7 text-white sm:px-8 sm:py-9">
          <p className="text-sm font-semibold text-sky-100">Payment center</p>
          <h1 className="mt-2 text-2xl font-bold sm:text-3xl">Make a payment</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-blue-100 sm:text-base">Pay an admin-confirmed booking or enquiry using a secure payment provider.</p>
        </header>

        <div className="mx-auto max-w-5xl space-y-4">
          {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</p>}
          {notice && <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">{notice}</p>}

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 size-5 shrink-0 text-emerald-600" aria-hidden="true" />
              <div>
                <h2 className="font-semibold text-slate-900">Secure checkout</h2>
                <p className="mt-1 text-sm leading-5 text-slate-600">Your payable amount is confirmed by our team. Card and bank details are entered only on the selected provider&apos;s checkout.</p>
              </div>
            </div>
          </section>

          {loading ? (
            <p role="status" className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">Loading payments…</p>
          ) : bookings.length === 0 ? (
            <section className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm sm:p-8">
              <CreditCard className="mx-auto size-10 text-slate-400" aria-hidden="true" />
              <h2 className="mt-3 font-semibold text-slate-900">No payments due</h2>
              <p className="mt-1 text-sm text-slate-600">
                When our team activates a payment for your booking or enquiry, it will appear here. Enquiry payments are linked to the customer account matching the enquiry email.
              </p>
              <button
                type="button"
                disabled={loading}
                onClick={() => {
                  setLoading(true);
                  setError("");
                  void reload()
                    .catch((reason: unknown) => setError(reason instanceof Error ? reason.message : "Could not load payable bookings."))
                    .finally(() => setLoading(false));
                }}
                className="btn-outline mt-4 disabled:opacity-50"
              >
                Refresh payments
              </button>
              <div className="mt-5 flex flex-wrap justify-center gap-2">
                {gatewayOrder.map((id) => {
                  const gateway = gatewayMap.get(id);
                  return (
                    <button
                      key={id}
                      type="button"
                      disabled
                      aria-label={`${gatewayLabels[id]} payment unavailable until a payment is due`}
                      className={`${gatewayButtonBaseClass} ${gatewayButtonColors[id]}`}
                    >
                      <CreditCard className="size-4 shrink-0" aria-hidden="true" />
                      Pay with {gatewayLabels[id]}{gateway?.available ? "" : " (not configured)"}
                    </button>
                  );
                })}
              </div>
              <Link href="/my-account/trips" className="btn-outline mt-4 inline-flex">View my trips</Link>
            </section>
          ) : (
            <ul className="space-y-4">
              {bookings.map((booking) => (
                <li key={booking.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{booking.sourceType === "enquiry" ? "Enquiry" : "Booking"} reference · {booking.id.slice(-6).toUpperCase()}</p>
                      <h2 className="mt-1 text-lg font-semibold capitalize text-slate-900">{booking.subject || booking.service.replaceAll("-", " ")}</h2>
                    </div>
                    <p className="text-lg font-bold text-slate-900">{formatMoney(booking.amount, booking.currency)}</p>
                  </div>
                  <dl className="mt-3 grid gap-2 border-t border-slate-100 pt-3 sm:grid-cols-2">
                    {Object.entries(booking.travelDetails).slice(0, 4).map(([key, value]) => (
                      <div key={key} className="min-w-0">
                        <dt className="text-xs capitalize text-slate-500">{key.replace(/[_-]/g, " ")}</dt>
                        <dd className="break-words text-sm text-slate-800">{value || "—"}</dd>
                      </div>
                    ))}
                  </dl>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {gatewayOrder.map((id) => {
                      const gateway = gatewayMap.get(id);
                      const key = `${booking.id}:${id}`;
                      const currencySupported = (id !== "cashfree" && id !== "sabpaisa") || booking.currency === "INR";
                      return (
                        <button
                          key={id}
                          type="button"
                          disabled={!gateway?.available || !currencySupported || Boolean(busy)}
                          onClick={() => void startPayment(booking, id)}
                          title={!currencySupported ? `${gatewayLabels[id]} supports INR payments only` : undefined}
                          className={`${gatewayButtonBaseClass} ${gatewayButtonColors[id]}`}
                        >
                          <CreditCard className="size-4 shrink-0" aria-hidden="true" />
                          {busy === key ? "Connecting…" : `Pay with ${gatewayLabels[id]}${!currencySupported ? " (INR only)" : gateway?.available ? "" : " (unavailable)"}`}
                        </button>
                      );
                    })}
                  </div>
                </li>
              ))}
            </ul>
          )}

          <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4">
            <Headset className="mt-0.5 size-5 shrink-0 text-brand" aria-hidden="true" />
            <p className="text-sm leading-5 text-slate-600">If a payment option is unavailable or your amount needs correction, <Link href="/contact-us" className="font-medium text-brand underline">contact travel support</Link>.</p>
          </div>
        </div>
      </div>
    </AccountPortalShell>
  );
}
