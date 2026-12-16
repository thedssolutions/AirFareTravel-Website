"use client";

import { useEffect, useId, useState } from "react";
import { todayISO, type Errors } from "@/lib/validation";
import { searchTravelOffers, type CatalogService, type TravelOffer } from "@/lib/catalog-api";
import { SelectField, TextField } from "@/components/ui/FormFields";
import HandoffPanel from "./HandoffPanel";
import SearchResults from "./SearchResults";
import BookingRequestForm from "./BookingRequestForm";

export type SearchField = {
  name: string;
  label: string;
  kind?: "text" | "date" | "select" | "number";
  options?: string[];
  suggestions?: string[];
  placeholder?: string;
  required?: boolean;
  min?: number;
  max?: number;
  defaultValue?: string;
  /** date must not be before this other field */
  notBefore?: string;
  /** values of this field must differ from another field */
  differsFrom?: string;
};

export type SearchConfig = {
  type: string;
  title: string;
  submitLabel: string;
  fields: SearchField[];
  columns?: string;
};

export default function SearchForm({ config }: { config: SearchConfig }) {
  const uid = useId();
  const [errors, setErrors] = useState<Errors>({});
  const [summary, setSummary] = useState<[string, string][] | null>(null);
  const [today, setToday] = useState("");
  const [offers, setOffers] = useState<TravelOffer[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [searchUnavailable, setSearchUnavailable] = useState(false);
  const [searchValues, setSearchValues] = useState<Record<string, string>>({});
  const [selectedOffer, setSelectedOffer] = useState<TravelOffer | null>(null);
  useEffect(() => setToday(todayISO()), []);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const v: Record<string, string> = {};
    new FormData(form).forEach((val, k) => (v[k] = typeof val === "string" ? val.trim() : ""));
    const errs: Errors = {};
    for (const f of config.fields) {
      const val = v[f.name] ?? "";
      if (f.required && !val) errs[f.name] = `${f.label} is required.`;
      else if (val && f.kind === "date") {
        if (today && val < today) errs[f.name] = "Date cannot be in the past.";
        else if (f.notBefore && v[f.notBefore] && val < v[f.notBefore]) errs[f.name] = "Must be on or after the earlier date.";
      } else if (val && f.kind === "number") {
        const n = Number(val);
        if (!Number.isFinite(n) || (f.min !== undefined && n < f.min) || (f.max !== undefined && n > f.max)) errs[f.name] = `Enter a number between ${f.min ?? 0} and ${f.max ?? "…"}.`;
      }
      if (val && f.differsFrom && v[f.differsFrom] && val.toLowerCase() === v[f.differsFrom].toLowerCase()) errs[f.name] = "Must be different.";
    }
    setErrors(errs);
    if (Object.keys(errs).length) {
      form.querySelector<HTMLElement>(`[name="${Object.keys(errs)[0]}"]`)?.focus();
      return;
    }
    const serviceByType: Record<string, CatalogService> = {
      "hotel-search": "hotels",
      "cruise-search": "cruises",
      "bus-search": "buses",
      "cab-search": "cabs",
    };
    const service = serviceByType[config.type];
    if (!service) {
      setSearchError("This search type is not configured.");
      return;
    }

    setSearchValues(v);
    const filterKeys: Record<CatalogService, string[]> = {
      hotels: ["destination"],
      cruises: ["destination", "departure", "cruiseLine"],
      buses: ["from", "to", "date"],
      cabs: ["service", "pickup", "drop", "vehicle"],
      flights: [],
      holidays: [],
    };
    const filters: Record<string, string | number> = {};
    for (const key of filterKeys[service]) {
      if (v[key]) filters[key] = v[key];
    }
    if (service === "hotels") {
      filters.guests = Number(v.adults ?? 0) + Number(v.children ?? 0);
    }

    setLoading(true);
    setSearchError("");
    setSearchUnavailable(false);
    setOffers(null);
    try {
      const results = await searchTravelOffers(service, filters);
      setOffers(results);
      if (results.length === 0) setSearchUnavailable(true);
    } catch (error) {
      setSearchError(error instanceof Error ? error.message : "The travel search could not be completed.");
    } finally {
      setLoading(false);
    }
  }

  function searchSummary(): [string, string][] {
    return config.fields
      .filter((field) => searchValues[field.name])
      .map((field) => [field.label, searchValues[field.name]] as [string, string]);
  }

  if (summary) {
    return <HandoffPanel type={config.type} subject={`${config.title} request`} summary={summary} onEdit={() => setSummary(null)} />;
  }
  if (selectedOffer) {
    const serviceByType: Record<string, CatalogService> = {
      "hotel-search": "hotels",
      "cruise-search": "cruises",
      "bus-search": "buses",
      "cab-search": "cabs",
    };
    const service = serviceByType[config.type];
    if (!service) return <p role="alert">This travel option is not configured.</p>;
    return (
      <BookingRequestForm
        service={service}
        offer={selectedOffer}
        searchDetails={searchSummary()}
        onBack={() => setSelectedOffer(null)}
      />
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate aria-label={config.title}>
      <div className={`grid gap-3 ${config.columns ?? "sm:grid-cols-2 lg:grid-cols-4"}`}>
        {config.fields.map((f) => {
          const common = { label: f.label, name: f.name, required: f.required, error: errors[f.name] };
          if (f.kind === "select") {
            return (
              <SelectField key={f.name} {...common} defaultValue={f.defaultValue ?? ""}>
                {!f.defaultValue && <option value="">Select…</option>}
                {f.options?.map((o) => <option key={o} value={o}>{o}</option>)}
              </SelectField>
            );
          }
          const listId = f.suggestions ? `${uid}-${f.name}` : undefined;
          return (
            <div key={f.name}>
              <TextField
                {...common}
                type={f.kind === "date" ? "date" : f.kind === "number" ? "number" : "text"}
                placeholder={f.placeholder}
                min={f.kind === "date" ? today || undefined : f.min}
                max={f.max}
                defaultValue={f.defaultValue}
                list={listId}
                autoComplete={listId ? "off" : undefined}
              />
              {listId && (
                <datalist id={listId}>
                  {f.suggestions!.map((s) => <option key={s} value={s} />)}
                </datalist>
              )}
            </div>
          );
        })}
      </div>
      {searchError && (
        <div role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {searchError}
          <button
            type="button"
            className="ml-2 font-semibold underline"
            onClick={() => setSearchUnavailable(true)}
          >
            Continue with a quote request
          </button>
        </div>
      )}
      {searchUnavailable && (
        <div role="status" className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          No matching options were returned. You can still ask our team for a quote.
          <button
            type="button"
            className="ml-2 font-semibold underline"
            onClick={() => setSummary(searchSummary())}
          >
            Request a quote
          </button>
        </div>
      )}
      <button type="submit" disabled={loading} className="btn-accent mt-4 w-full disabled:opacity-60 sm:w-auto sm:px-10">
        {loading ? "Searching…" : config.submitLabel}
      </button>
      {offers && offers.length > 0 && (
        <SearchResults
          offers={offers}
          onChoose={setSelectedOffer}
        />
      )}
    </form>
  );
}
