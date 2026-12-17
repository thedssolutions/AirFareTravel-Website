"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CreditCard, ShieldCheck } from "lucide-react";
import { verifyGuestPayment } from "@/lib/payments-api";

type PaymentState = "checking" | "paid" | "failed" | "pending" | "error";

export default function GuestPaymentResult() {
  const [state, setState] = useState<PaymentState>("checking");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams(window.location.search);
    const attemptId = params.get("attemptId");
    const gateway = params.get("gateway");
    const cancelled = params.get("cancelled");
    const callbackResult = params.get("result");

    if (cancelled || callbackResult === "failed") {
      setState("failed");
      setMessage("Payment was not completed. You can try again.");
      return () => {
        active = false;
      };
    }

    if (callbackResult === "pending") {
      setState("pending");
      setMessage("Your payment is still processing. Please check again shortly.");
      return () => {
        active = false;
      };
    }

    if (!attemptId || !gateway) {
      setState("error");
      setMessage("The payment reference is missing. Please contact support if you were charged.");
      return () => {
        active = false;
      };
    }

    const checkPayment = async () => {
      try {
        const orderId = gateway === "paypal" ? params.get("token") ?? undefined : undefined;
        const result = await verifyGuestPayment(attemptId, orderId);
        if (!active) return;
        if (result.status === "paid") {
          setState("paid");
          setMessage("Payment received. Thank you.");
        } else if (result.status === "failed") {
          setState("failed");
          setMessage("Payment was not completed. You can try again.");
        } else {
          setState("pending");
          setMessage("Your payment is still processing. Please check again shortly.");
        }
      } catch (reason) {
        if (!active) return;
        setState("error");
        setMessage(reason instanceof Error ? reason.message : "Could not verify the payment.");
      }
    };

    void checkPayment();
    return () => {
      active = false;
    };
  }, []);

  const icon = state === "paid" ? <ShieldCheck className="size-10 text-emerald-600" aria-hidden="true" /> : <CreditCard className="size-10 text-brand" aria-hidden="true" />;

  return (
    <main className="mx-auto flex min-h-[60vh] max-w-2xl items-center px-4 py-12">
      <section className="w-full rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-lg sm:p-10">
        <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-slate-100">{icon}</div>
        <h1 className="mt-5 text-2xl font-bold text-slate-900">
          {state === "checking" ? "Checking payment" : state === "paid" ? "Payment successful" : state === "pending" ? "Payment processing" : state === "failed" ? "Payment not completed" : "Payment status"}
        </h1>
        <p role={state === "error" || state === "failed" ? "alert" : "status"} className="mt-2 text-slate-600">
          {state === "checking" ? "Please wait while we confirm your payment." : message}
        </p>
        <Link href="/" className="btn-primary mt-6 inline-flex">Back to home</Link>
      </section>
    </main>
  );
}
