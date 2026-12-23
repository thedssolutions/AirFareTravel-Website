"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { CreditCard, ShieldCheck, X } from "lucide-react";
import {
  createGuestPayment,
  PAYMENT_CURRENCIES,
  paymentCurrencyLabel,
  type PaymentGatewayId,
  type PaymentCurrency,
} from "@/lib/payments-api";
import { cloudinaryPublicImageUrl } from "@/lib/cloudinary-images";

function isPaymentCurrency(value: string): value is PaymentCurrency {
  return PAYMENT_CURRENCIES.includes(value);
}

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
  paypal: "bg-[#003087] hover:bg-[#00246a]",
  cashfree: "bg-[#5B2EFF] hover:bg-[#4820d6]",
  ccavenue: "bg-[#F58220] hover:bg-[#d96b0b]",
  sabpaisa: "bg-[#5B2B82] hover:bg-[#462064]",
};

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

export default function SiteTopBar() {
  const [open, setOpen] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [currency, setCurrency] = useState<PaymentCurrency>("INR");

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  const openPaymentPopup = () => {
    setOpen(true);
    setError("");
  };

  const startPayment = async (gateway: PaymentGatewayId) => {
    const form = formRef.current;
    if (!form?.reportValidity()) return;
    const values = new FormData(form);
    const currencyValue = values.get("currency");
    if (typeof currencyValue !== "string" || !isPaymentCurrency(currencyValue)) {
      setError("Select a supported currency.");
      return;
    }
    setBusy(gateway);
    setError("");
    try {
      const result = await createGuestPayment({
        amount: Number(values.get("amount")),
        currency: currencyValue,
        name: String(values.get("name")),
        email: String(values.get("email")),
        phone: String(values.get("phone")),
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
  };

  return (
    <>
      <div className="relative z-40 -mb-4 px-6 pt-4 sm:px-6 lg:px-12">
        <div className="relative mx-auto flex min-h-12 max-w-7xl items-center justify-between gap-3 overflow-hidden rounded-t-xl border border-white/10 bg-gradient-to-r from-[#082b5b] via-brand-dark to-[#1268cf] px-3 py-2 text-white shadow-lg shadow-brand-dark/20 sm:px-5">
          <div className="pointer-events-none absolute -right-8 -top-12 size-36 rounded-full bg-white/10 blur-2xl" aria-hidden="true" />
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <Image
              src={cloudinaryPublicImageUrl("/iata.webp")}
              alt="IATA"
              width={80}
              height={52}
              className="relative h-9 w-14 shrink-0 rounded-md border border-white/50 bg-white p-1 shadow-sm object-contain"
            />
            <span className="truncate text-xs font-semibold sm:text-sm">IATA Certified Travel Agency</span>
            <span className="hidden items-center gap-2 text-sm text-white/75 sm:inline-flex">
              <span className="size-1 rounded-full bg-white/60" aria-hidden="true" />
              Your trusted travel partner
            </span>
          </div>
          <button
            type="button"
            onClick={() => void openPaymentPopup()}
            className="group relative inline-flex min-h-9 shrink-0 items-center gap-2 rounded-full border border-white/25 bg-gradient-to-r from-amber-300 via-amber-400 to-orange-400 px-4 py-2 text-xs font-bold text-ink shadow-md shadow-black/15 transition duration-200 hover:-translate-y-0.5 hover:brightness-105 hover:shadow-lg hover:shadow-black/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 active:translate-y-0 active:scale-[0.98]"
          >
            <CreditCard className="size-4 transition-transform duration-200 group-hover:scale-110 group-hover:-rotate-6" aria-hidden="true" />
            Pay now
          </button>
        </div>
      </div>

      {open && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/55 p-2 backdrop-blur-sm sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="payment-popup-title"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setOpen(false);
          }}
        >
          <div className="payment-popup-scroll max-h-[calc(100dvh-1rem)] w-full max-w-2xl overscroll-contain overflow-y-auto rounded-2xl border border-white/30 bg-white shadow-2xl">
            <header className="flex items-start justify-between gap-4 border-b border-slate-200 px-4 py-3 sm:px-5">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand">Secure checkout</p>
                <h2 id="payment-popup-title" className="mt-1 text-xl font-bold text-slate-900">Make a payment</h2>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close payment popup"
                className="flex size-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600 transition hover:bg-slate-200"
              >
                <X className="size-5" aria-hidden="true" />
              </button>
            </header>

            <div className="space-y-3 p-4 sm:p-5">
              {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
              <form ref={formRef} className="space-y-3">
                <div className="grid grid-cols-[minmax(0,1fr)_10rem] gap-3">
                  <label className="block min-w-0">
                    <span className="mb-1 block text-sm font-semibold text-slate-700">Amount ({currency})</span>
                    <input
                      name="amount"
                      type="number"
                      min="1"
                      max="10000000"
                      step={10 ** -(new Intl.NumberFormat("en", { style: "currency", currency }).resolvedOptions().maximumFractionDigits ?? 2)}
                      required
                      placeholder={`Enter amount in ${currency}`}
                      className="h-11 w-full rounded-lg border border-slate-300 px-3 text-base text-slate-900 outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
                    />
                    <span className="mt-0.5 block text-xs text-slate-500">1 to 10,000,000 {currency}.</span>
                  </label>
                  <label className="block min-w-0">
                    <span className="mb-1 block text-sm font-semibold text-slate-700">Currency</span>
                    <select
                      name="currency"
                      value={currency}
                      onChange={(event) => {
                        if (isPaymentCurrency(event.target.value)) setCurrency(event.target.value);
                      }}
                      className="h-11 w-full rounded-lg border border-slate-300 bg-white px-2 text-sm text-slate-900 outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
                    >
                      {PAYMENT_CURRENCIES.map((code) => <option key={code} value={code}>{paymentCurrencyLabel(code)}</option>)}
                    </select>
                  </label>
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
                  <label className="block">
                    <span className="mb-1 block text-sm font-semibold text-slate-700">Name</span>
                    <input name="name" required minLength={2} maxLength={100} autoComplete="name" className="h-11 w-full rounded-lg border border-slate-300 px-3 text-base text-slate-900 outline-none focus:border-brand focus:ring-2 focus:ring-brand/20" />
                  </label>
                  <label className="block">
                    <span className="mb-1 block text-sm font-semibold text-slate-700">Mobile number</span>
                    <input name="phone" type="tel" required minLength={10} maxLength={24} pattern="(?:\+|[0-9]|\s|\(|\)|-){10,24}" autoComplete="tel" className="h-11 w-full rounded-lg border border-slate-300 px-3 text-base text-slate-900 outline-none focus:border-brand focus:ring-2 focus:ring-brand/20" />
                  </label>
                  <label className="block sm:col-span-2">
                    <span className="mb-1 block text-sm font-semibold text-slate-700">Email</span>
                    <input name="email" type="email" required maxLength={254} autoComplete="email" className="h-11 w-full rounded-lg border border-slate-300 px-3 text-base text-slate-900 outline-none focus:border-brand focus:ring-2 focus:ring-brand/20" />
                  </label>
                </div>
              </form>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {gatewayOrder.map((id) => {
                  const currencyRestricted = currency !== "INR" && (id === "cashfree" || id === "sabpaisa");
                  return (
                    <button
                      key={id}
                      type="button"
                      disabled={Boolean(busy) || currencyRestricted}
                      onClick={() => void startPayment(id)}
                      title={currencyRestricted ? `${gatewayLabels[id]} currently supports INR only` : undefined}
                      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold text-white shadow-md transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 ${gatewayButtonColors[id]}`}
                    >
                      <CreditCard className="size-4" aria-hidden="true" />
                      {busy === id ? "Connecting…" : `Pay with ${gatewayLabels[id]}${currencyRestricted ? " (INR only)" : ""}`}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-2.5 text-xs text-emerald-800">
                <ShieldCheck className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                <span>Card and banking details are entered only on the secure payment provider&apos;s checkout page.</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
