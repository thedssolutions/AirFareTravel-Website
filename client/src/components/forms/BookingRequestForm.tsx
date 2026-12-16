"use client";

import { useState } from "react";
import { ApiError } from "@/lib/api-client";
import type { CatalogService, TravelOffer } from "@/lib/catalog-api";
import { createBookingRequest, offerSummary } from "@/lib/booking-api";
import { isEmail, isPhone } from "@/lib/validation";
import { TextAreaField, TextField } from "@/components/ui/FormFields";

export default function BookingRequestForm({
  service,
  offer,
  searchDetails,
  onBack,
}: {
  service: CatalogService;
  offer: TravelOffer;
  searchDetails: [string, string][];
  onBack: () => void;
}) {
  const [status, setStatus] = useState<"idle" | "loading" | "sent" | "error">("idle");
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form).entries());
    const name = String(values.name ?? "").trim();
    const email = String(values.email ?? "").trim();
    const phone = String(values.phone ?? "").trim();
    const message = String(values.message ?? "").trim();

    if (!name || !isEmail(email) || !isPhone(phone)) {
      setError("Enter your name, a valid email address, and a valid phone number.");
      setStatus("error");
      return;
    }

    setStatus("loading");
    setError("");
    try {
      await createBookingRequest({
        service,
        offerId: offer._id,
        customerName: name,
        email,
        phone,
        message,
        travelDetails: Object.fromEntries(searchDetails),
      });
      setStatus("sent");
    } catch (reason) {
      setStatus("error");
      setError(reason instanceof ApiError ? reason.message : "The request could not be sent. Check your connection and try again.");
    }
  }

  if (status === "sent") {
    return (
      <div role="status" className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50 p-6">
        <h3 className="font-semibold text-emerald-800">Your request was received</h3>
        <p className="mt-2 text-sm text-emerald-800">
          This is a request only, not a confirmed booking or ticket. Our team will contact you about {offer.name}.
        </p>
        <button type="button" className="btn-outline mt-4" onClick={onBack}>Back to options</button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="card mt-5 space-y-4 p-5">
      <div>
        <h3 className="font-semibold">{offer.name}</h3>
        <p className="mt-1 text-sm text-slate-600">{offerSummary(offer)}</p>
        <p className="mt-2 text-xs text-slate-500">A request is not a confirmed booking. Availability and final price will be confirmed by our team.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField name="name" label="Full name" autoComplete="name" required />
        <TextField name="phone" label="Phone" type="tel" autoComplete="tel" required />
        <TextField name="email" label="Email" type="email" autoComplete="email" required wrapperClassName="sm:col-span-2" />
        <TextAreaField name="message" label="Message (optional)" wrapperClassName="sm:col-span-2" />
      </div>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      <div className="flex flex-wrap gap-3">
        <button type="submit" disabled={status === "loading"} className="btn-primary disabled:opacity-60">
          {status === "loading" ? "Sending…" : "Send booking request"}
        </button>
        <button type="button" className="btn-outline" onClick={onBack}>Back to options</button>
      </div>
    </form>
  );
}
