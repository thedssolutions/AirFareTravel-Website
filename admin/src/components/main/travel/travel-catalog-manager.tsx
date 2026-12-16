"use client";

import { useCallback, useEffect, useState } from "react";
import { ApiError } from "@/lib/api-client";
import {
  deactivateTravelOffer,
  listTravelCatalog,
  saveTravelOffer,
  TRAVEL_SERVICES,
  type TravelOffer,
  type TravelOfferInput,
  type TravelService,
} from "@/services/admin/travel";

const SERVICE_LABELS: Record<TravelService, string> = {
  flights: "Flights",
  hotels: "Hotels",
  buses: "Buses",
  cabs: "Cabs",
  cruises: "Cruises",
  holidays: "Holidays",
};

const DEFAULT_UNITS: Record<TravelService, string> = {
  flights: "per_person",
  hotels: "per_night",
  buses: "per_seat",
  cabs: "per_trip",
  cruises: "per_person",
  holidays: "per_package",
};

const ATTRIBUTE_EXAMPLES: Record<TravelService, string> = {
  flights: '{"origin":"Delhi","destination":"London","tripType":"oneway","departureDate":"2027-01-15","cabin":"Economy","seatsAvailable":10}',
  hotels: '{"destination":"Jaipur","propertyName":"Example Hotel","propertyType":"Hotel","maxGuests":2,"roomType":"Deluxe","amenities":["Wi-Fi"]}',
  buses: '{"origin":"Delhi","destination":"Jaipur","travelDate":"2027-01-15","operator":"Example Bus","departureTime":"09:00","arrivalTime":"14:00","coachType":"AC","seatsAvailable":20}',
  cabs: '{"serviceType":"Airport transfer","pickup":"Airport","drop":"City centre","vehicleType":"Sedan","maxPassengers":3}',
  cruises: '{"destination":"Singapore","cruiseLine":"Example Cruises","departureDate":"2027-01-15","durationNights":3,"cabinType":"Ocean view","maxGuests":2}',
  holidays: '{"destination":"Kerala","region":"Domestic","categories":["Family"],"duration":"5 days","highlights":["Backwaters"],"inclusions":[],"exclusions":[],"featured":false}',
};

type FormState = {
  slug: string;
  name: string;
  summary: string;
  price: string;
  currency: string;
  priceUnit: string;
  imageUrl: string;
  attributes: string;
  active: boolean;
};

function emptyForm(service: TravelService): FormState {
  return {
    slug: "",
    name: "",
    summary: "",
    price: "",
    currency: "INR",
    priceUnit: DEFAULT_UNITS[service],
    imageUrl: "",
    attributes: ATTRIBUTE_EXAMPLES[service],
    active: true,
  };
}

function formFromOffer(offer: TravelOffer): FormState {
  return {
    slug: offer.slug,
    name: offer.name,
    summary: offer.summary,
    price: String(offer.price),
    currency: offer.currency,
    priceUnit: offer.priceUnit,
    imageUrl: offer.imageUrl ?? "",
    attributes: JSON.stringify(offer.attributes, null, 2),
    active: offer.active,
  };
}

const inputClass =
  "w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 dark:border-gray-700 dark:bg-gray-900 dark:text-white";

export default function TravelCatalogManager() {
  const [service, setService] = useState<TravelService>("flights");
  const [offers, setOffers] = useState<TravelOffer[]>([]);
  const [form, setForm] = useState<FormState>(() => emptyForm("flights"));
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const reload = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setOffers(await listTravelCatalog(service));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not load the catalog.");
    } finally {
      setLoading(false);
    }
  }, [service]);

  useEffect(() => {
    void reload();
  }, [reload]);

  function changeService(value: TravelService) {
    setService(value);
    setEditingId(null);
    setForm(emptyForm(value));
    setNotice("");
  }

  function updateField<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const attributes: unknown = JSON.parse(form.attributes);
      if (!attributes || typeof attributes !== "object" || Array.isArray(attributes)) {
        throw new Error("Attributes must be a JSON object.");
      }
      const price = Number(form.price);
      if (!Number.isFinite(price) || price < 0) throw new Error("Enter a valid non-negative price.");

      const input: TravelOfferInput = {
        slug: form.slug.trim(),
        name: form.name.trim(),
        summary: form.summary.trim(),
        price,
        currency: form.currency.trim().toUpperCase(),
        priceUnit: form.priceUnit,
        ...(form.imageUrl.trim() ? { imageUrl: form.imageUrl.trim() } : {}),
        attributes: attributes as Record<string, unknown>,
        active: form.active,
      };
      await saveTravelOffer(service, input, editingId ?? undefined);
      setNotice(editingId ? "Travel option updated." : "Travel option created.");
      setEditingId(null);
      setForm(emptyForm(service));
      await reload();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not save this travel option.");
    } finally {
      setSaving(false);
    }
  }

  async function deactivate(offer: TravelOffer) {
    if (!window.confirm(`Deactivate "${offer.name}"?`)) return;
    setError("");
    setNotice("");
    try {
      await deactivateTravelOffer(service, offer._id);
      setNotice("Travel option deactivated.");
      if (editingId === offer._id) {
        setEditingId(null);
        setForm(emptyForm(service));
      }
      await reload();
    } catch (reason) {
      setError(reason instanceof ApiError ? reason.message : "Could not deactivate this travel option.");
    }
  }

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/3">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Travel catalog</h2>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Offers saved here are served by the customer website search.
            </p>
          </div>
          <label className="w-full max-w-xs text-sm font-medium text-gray-700 dark:text-gray-300">
            Service
            <select
              className={`${inputClass} mt-1`}
              value={service}
              onChange={(event) => changeService(event.target.value as TravelService)}
            >
              {TRAVEL_SERVICES.map((item) => (
                <option key={item} value={item}>{SERVICE_LABELS[item]}</option>
              ))}
            </select>
          </label>
        </div>
      </section>

      {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950/30 dark:text-red-300">{error}</p>}
      {notice && <p role="status" className="rounded-lg bg-green-50 p-3 text-sm text-green-700 dark:bg-green-950/30 dark:text-green-300">{notice}</p>}

      <section className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/3">
        <h3 className="mb-4 text-base font-semibold text-gray-900 dark:text-white">
          {editingId ? "Edit travel option" : "Add travel option"}
        </h3>
        <form className="grid gap-4 md:grid-cols-2" onSubmit={submit}>
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
            Slug
            <input className={`${inputClass} mt-1`} required maxLength={140} value={form.slug} onChange={(event) => updateField("slug", event.target.value)} />
          </label>
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
            Name
            <input className={`${inputClass} mt-1`} required maxLength={140} value={form.name} onChange={(event) => updateField("name", event.target.value)} />
          </label>
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300 md:col-span-2">
            Summary
            <textarea className={`${inputClass} mt-1`} required maxLength={2000} rows={2} value={form.summary} onChange={(event) => updateField("summary", event.target.value)} />
          </label>
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
            Price
            <input className={`${inputClass} mt-1`} type="number" min="0" step="0.01" required value={form.price} onChange={(event) => updateField("price", event.target.value)} />
          </label>
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
            Currency
            <input className={`${inputClass} mt-1`} required maxLength={3} minLength={3} value={form.currency} onChange={(event) => updateField("currency", event.target.value)} />
          </label>
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
            Price unit
            <select className={`${inputClass} mt-1`} value={form.priceUnit} onChange={(event) => updateField("priceUnit", event.target.value)}>
              {["per_person", "per_night", "per_seat", "per_trip", "per_vehicle", "per_package"].map((unit) => (
                <option key={unit} value={unit}>{unit.replaceAll("_", " ")}</option>
              ))}
            </select>
          </label>
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
            Image URL (optional)
            <input className={`${inputClass} mt-1`} type="url" maxLength={2000} value={form.imageUrl} onChange={(event) => updateField("imageUrl", event.target.value)} />
          </label>
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300 md:col-span-2">
            Service attributes (JSON)
            <textarea
              className={`${inputClass} mt-1 font-mono text-xs`}
              required
              rows={7}
              value={form.attributes}
              onChange={(event) => updateField("attributes", event.target.value)}
              aria-describedby="catalog-attributes-help"
            />
            <span id="catalog-attributes-help" className="mt-1 block font-normal text-gray-500 dark:text-gray-400">
              Provide fields matching this service. The API validates the exact schema.
            </span>
          </label>
          <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
            <input type="checkbox" checked={form.active} onChange={(event) => updateField("active", event.target.checked)} />
            Active and visible in customer searches
          </label>
          <div className="flex flex-wrap items-center gap-2 md:col-span-2">
            <button type="submit" disabled={saving} className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white disabled:opacity-60">
              {saving ? "Saving…" : editingId ? "Save changes" : "Create option"}
            </button>
            {editingId && (
              <button type="button" className="rounded-lg border border-gray-300 px-4 py-2 text-sm dark:border-gray-700" onClick={() => { setEditingId(null); setForm(emptyForm(service)); }}>
                Cancel edit
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="overflow-x-auto rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/3">
        {loading ? (
          <p className="p-5 text-sm text-gray-500">Loading catalog…</p>
        ) : offers.length === 0 ? (
          <p className="p-5 text-sm text-gray-500">No catalog options have been added for {SERVICE_LABELS[service].toLowerCase()}.</p>
        ) : (
          <table className="w-full min-w-[700px] text-start text-sm">
            <thead className="bg-gray-50 text-gray-600 dark:bg-gray-900 dark:text-gray-300">
              <tr>
                <th className="px-4 py-3 text-start font-medium">Name</th>
                <th className="px-4 py-3 text-start font-medium">Price</th>
                <th className="px-4 py-3 text-start font-medium">Visibility</th>
                <th className="px-4 py-3 text-end font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
              {offers.map((offer) => (
                <tr key={offer._id}>
                  <td className="px-4 py-3">
                    <p className="font-medium text-gray-900 dark:text-white">{offer.name}</p>
                    <p className="text-xs text-gray-500">{offer.slug}</p>
                  </td>
                  <td className="px-4 py-3">{offer.currency} {offer.price.toLocaleString()} / {offer.priceUnit.replaceAll("_", " ")}</td>
                  <td className="px-4 py-3">{offer.active ? "Active" : "Inactive"}</td>
                  <td className="space-x-3 px-4 py-3 text-end">
                    <button className="text-brand-600 hover:underline dark:text-brand-400" onClick={() => { setEditingId(offer._id); setForm(formFromOffer(offer)); }}>
                      Edit
                    </button>
                    {offer.active && (
                      <button className="text-red-600 hover:underline dark:text-red-400" onClick={() => void deactivate(offer)}>
                        Deactivate
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}
