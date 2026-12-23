"use client";

import { useCallback, useEffect, useState } from "react";
import { useAsyncResource } from "@/hooks/use-async-resource";
import {
  listAdminEnquiries,
  updateAdminEnquiry,
  type AdminEnquiry,
  type EnquiryStatus,
} from "@/services/admin/operations";

const PAGE_SIZE = 20;
const fieldClass = "rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100";
const statuses: EnquiryStatus[] = ["new", "contacted", "quoted", "closed"];
const commonServiceTypes = ["flights", "hotels", "bus", "cabs", "cruise", "holidays", "visa", "forex"];
const currencyOptions = [
  ["INR", "Indian Rupee"],
  ["USD", "US Dollar"],
  ["EUR", "Euro"],
  ["GBP", "British Pound"],
  ["AED", "UAE Dirham"],
  ["AUD", "Australian Dollar"],
  ["CAD", "Canadian Dollar"],
  ["SGD", "Singapore Dollar"],
  ["SAR", "Saudi Riyal"],
  ["JPY", "Japanese Yen"],
  ["CNY", "Chinese Yuan"],
  ["CHF", "Swiss Franc"],
  ["NZD", "New Zealand Dollar"],
  ["THB", "Thai Baht"],
  ["MYR", "Malaysian Ringgit"],
  ["ZAR", "South African Rand"],
  ["HKD", "Hong Kong Dollar"],
  ["NOK", "Norwegian Krone"],
  ["SEK", "Swedish Krona"],
  ["DKK", "Danish Krone"],
  ["PLN", "Polish Zloty"],
  ["PHP", "Philippine Peso"],
] as const;
type EnquiryDraft = { status: EnquiryStatus; internalNote: string };
type PaymentDraft = { amount: string; currency: string };

const statusTabs: Array<{ value: EnquiryStatus | ""; label: string }> = [
  { value: "", label: "All" },
  { value: "new", label: "New" },
  { value: "contacted", label: "In progress" },
  { value: "quoted", label: "Quoted" },
  { value: "closed", label: "Closed" },
];

const keyName = (value: string) => value.toLowerCase().replace(/[^a-z0-9]/g, "");

function getField(fields: Record<string, string>, candidates: string[]): string {
  const wanted = new Set(candidates.map(keyName));
  return Object.entries(fields).find(([key, value]) => wanted.has(keyName(key)) && value.trim())?.[1]?.trim() ?? "";
}

function getCustomerName(fields: Record<string, string>): string {
  const name = getField(fields, ["name", "fullName", "customerName", "travellerName"]);
  if (name) return name;
  return [getField(fields, ["firstName"]), getField(fields, ["lastName"])].filter(Boolean).join(" ") || "Website enquiry";
}

function getServiceLabel(item: AdminEnquiry): string {
  const service = getField(item.fields, ["service"]);
  const raw = service || item.type.replace(/-enquiry$/i, "").replaceAll("-", " ");
  return raw.replaceAll(/[_-]/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function getRoute(fields: Record<string, string>): { from: string; to: string } {
  const from = getField(fields, ["from", "origin", "source", "departureCity", "fromCity", "leavingFrom"]);
  const to = getField(fields, ["to", "arrival", "destination", "destinationCity", "toCity", "goingTo"]);
  if (from && to) return { from, to };

  const route = getField(fields, ["route", "travelRoute", "journey"]) || to;
  const parts = route.split(/\s*(?:→|->|–|-|\/|\bto\b)\s*/i);
  if (parts.length === 2 && parts.every(Boolean)) return { from: from || parts[0], to: parts[1] };
  return { from, to: from ? to : "" };
}

function statusLabel(status: EnquiryStatus): string {
  if (status === "contacted") return "In progress";
  return status === "new" ? "New" : status === "quoted" ? "Quoted" : "Closed";
}

function formatReceived(date: string): string {
  return new Date(date).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function formatShortDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString(undefined, { day: "numeric", month: "short" });
}

function getRouteSummary(item: AdminEnquiry): string {
  const route = getRoute(item.fields);
  const oneWay = getField(item.fields, ["tripType", "journeyType", "trip"]);
  if (route.from && route.to) return `${route.from} → ${route.to}${oneWay ? ` · ${oneWay}` : ""}`;
  const destination = getField(item.fields, ["destination", "location", "city", "hotel", "route"]);
  return destination || oneWay || "Travel details pending";
}

function getTravelFacts(item: AdminEnquiry): Array<{ label: string; value: string }> {
  const fields = item.fields;
  const service = getServiceLabel(item).toLowerCase();
  const definitions = service.includes("hotel")
    ? [
      { label: "Destination", keys: ["destination", "location", "city"] },
      { label: "Check-in", keys: ["checkIn", "arrivalDate"] },
      { label: "Check-out", keys: ["checkOut", "departureDate"] },
      { label: "Rooms", keys: ["rooms", "roomCount"] },
      { label: "Guests", keys: ["guests", "travellers", "pax"] },
    ]
    : service.includes("flight")
      ? [
        { label: "Trip type", keys: ["tripType", "journeyType", "trip"] },
        { label: "Cabin", keys: ["cabin", "travelClass", "class"] },
        { label: "Departure", keys: ["departureDate", "departure", "travelDate"] },
        { label: "Travellers", keys: ["travellers", "passengers", "pax", "travellerCount"] },
      ]
      : service.includes("bus")
        ? [
          { label: "Journey", keys: ["tripType", "journeyType"] },
          { label: "Bus type", keys: ["busType", "category", "class"] },
          { label: "Travel date", keys: ["travelDate", "departureDate", "date"] },
          { label: "Travellers", keys: ["travellers", "passengers", "pax"] },
        ]
        : [
          { label: "Trip type", keys: ["tripType", "journeyType", "trip"] },
          { label: "Travel class", keys: ["cabin", "travelClass", "class"] },
          { label: "Travel date", keys: ["travelDate", "departureDate", "date"] },
          { label: "Travellers", keys: ["travellers", "passengers", "pax", "guests"] },
        ];
  return definitions
    .map(({ label, keys }) => ({ label, value: getField(fields, keys) }))
    .filter((fact) => fact.value)
    .slice(0, 4);
}

function getDetailFields(fields: Record<string, string>): Array<[string, string]> {
  const excluded = new Set([
    "name", "fullname", "customername", "travellername", "firstname", "lastname",
    "email", "customeremail", "phone", "mobile", "contactnumber",
    "service",
    "from", "origin", "source", "departurecity", "fromcity", "leavingfrom",
    "to", "destination", "arrival", "destinationcity", "tocity", "goingto",
  ]);
  return Object.entries(fields)
    .filter(([key, value]) => value.trim() && !excluded.has(keyName(key)))
    .filter(([key]) => !["triptype", "journeytype", "trip", "cabin", "travelclass", "class", "departuredate", "departure", "traveldate", "date", "checkin", "checkout", "arrivaldate", "travellers", "passengers", "pax", "guests", "travellercount", "rooms", "roomcount", "bustype", "category"].includes(keyName(key)));
}

function ServiceIcon({ type }: { type: string }) {
  const normalized = type.toLowerCase();
  const name = normalized.includes("flight")
    ? "plane"
    : normalized.includes("bus")
      ? "bus"
      : normalized.includes("hotel")
        ? "building"
        : normalized.includes("cruise")
          ? "ship"
          : "arrow";
  return <Icon name={name} className="size-5 text-indigo-600" />;
}

function Icon({ name, className }: { name: "search" | "plane" | "bus" | "building" | "ship" | "arrow" | "phone" | "mail"; className?: string }) {
  const shared = { fill: "none", stroke: "currentColor", strokeLinecap: "round" as const, strokeLinejoin: "round" as const, strokeWidth: 1.8 };
  if (name === "search") {
    return <svg viewBox="0 0 24 24" className={className} aria-hidden="true" {...shared}><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4.5 4.5" /></svg>;
  }
  if (name === "phone") {
    return <svg viewBox="0 0 24 24" className={className} aria-hidden="true" {...shared}><path d="M21 16.4v3a2 2 0 0 1-2.2 2A19.8 19.8 0 0 1 10.2 18a19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 1.8 3.2 2 2 0 0 1 3.8 1h3a2 2 0 0 1 2 1.7l.5 3a2 2 0 0 1-.6 1.8L7 9.2a16 16 0 0 0 6 6l1.7-1.7a2 2 0 0 1 1.8-.6l3 .5a2 2 0 0 1 1.5 2z" /></svg>;
  }
  if (name === "mail") {
    return <svg viewBox="0 0 24 24" className={className} aria-hidden="true" {...shared}><rect x="2.5" y="4.5" width="19" height="15" rx="2" /><path d="m3.5 6 8.5 7 8.5-7" /></svg>;
  }
  if (name === "plane") {
    return <svg viewBox="0 0 24 24" className={className} aria-hidden="true" {...shared}><path d="m2 16 8-4-7-7 1.5-1.5 10 5 5-4a2 2 0 0 1 2.8 2.8l-4 5 5 10L22 24l-7-7-4 8-1.5-1.5 2-9z" /></svg>;
  }
  if (name === "bus") {
    return <svg viewBox="0 0 24 24" className={className} aria-hidden="true" {...shared}><path d="M5 17h14a2 2 0 0 0 2-2V6c0-2-2-3-9-3S3 4 3 6v9a2 2 0 0 0 2 2zM3 10h18M7 17v3m10-3v3M6 20h12" /><circle cx="7" cy="14" r="1" /><circle cx="17" cy="14" r="1" /></svg>;
  }
  if (name === "building") {
    return <svg viewBox="0 0 24 24" className={className} aria-hidden="true" {...shared}><path d="M3 21h18M5 21V5l7-3 7 3v16M9 8h.01M15 8h.01M9 12h.01M15 12h.01M10 21v-5h4v5" /></svg>;
  }
  if (name === "ship") {
    return <svg viewBox="0 0 24 24" className={className} aria-hidden="true" {...shared}><path d="m3 13 9-10 9 10-2 6H5zM12 3v10M3 19c1.5 2 3 2 4.5 0 1.5 2 3 2 4.5 0 1.5 2 3 2 4.5 0 1.5 2 3 2 4.5 0" /></svg>;
  }
  return <svg viewBox="0 0 24 24" className={className} aria-hidden="true" {...shared}><path d="M5 12h14m-6-6 6 6-6 6" /></svg>;
}

function CurrencyPicker({
  value,
  disabled,
  onChange,
}: {
  value: string;
  disabled: boolean;
  onChange: (currency: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const options = currencyOptions.some(([code]) => code === value)
    ? currencyOptions
    : [[value, "Current currency"] as const, ...currencyOptions];

  return (
    <div
      className="relative"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") setOpen(false);
      }}
    >
      <button
        type="button"
        className={`${fieldClass} mt-1 flex w-full items-center justify-between gap-2`}
        aria-label={`Currency ${value}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        disabled={disabled}
        onClick={() => setOpen((current) => !current)}
      >
        <span>{value}</span>
        <svg className="size-4 text-slate-400" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
          <path fillRule="evenodd" d="M5.22 7.47a.75.75 0 0 1 1.06 0L10 11.19l3.72-3.72a.75.75 0 1 1 1.06 1.06l-4.25 4.25a.75.75 0 0 1-1.06 0L5.22 8.53a.75.75 0 0 1 0-1.06Z" clipRule="evenodd" />
        </svg>
      </button>
      {open && (
        <div
          className="absolute right-0 top-full z-30 mt-1 max-h-56 w-56 overflow-y-auto rounded-lg border border-slate-200 bg-white p-1 shadow-lg dark:border-gray-700 dark:bg-gray-900"
          role="listbox"
          aria-label="Choose currency"
        >
          {options.map(([code, name]) => (
            <button
              key={code}
              type="button"
              role="option"
              aria-selected={value === code}
              className={`flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-sm hover:bg-indigo-50 dark:hover:bg-white/5 ${
                value === code ? "font-semibold text-indigo-700 dark:text-indigo-300" : "text-slate-700 dark:text-gray-200"
              }`}
              onClick={() => {
                onChange(code);
                setOpen(false);
              }}
            >
              <span className="font-medium">{code}</span>
              <span className="ml-3 text-xs text-slate-500">{name}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function EnquiryInbox() {
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<EnquiryStatus | "">("");
  const [typeFilter, setTypeFilter] = useState("");
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<Record<string, EnquiryDraft>>({});
  const [paymentDrafts, setPaymentDrafts] = useState<Record<string, PaymentDraft>>({});
  const [savingId, setSavingId] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      setPage(1);
      setQuery(search.trim());
    }, 250);
    return () => clearTimeout(timer);
  }, [search]);

  const loader = useCallback(
    () => listAdminEnquiries({
      page,
      limit: PAGE_SIZE,
      q: query || undefined,
      status: statusFilter || undefined,
      type: typeFilter || undefined,
    }),
    [page, query, statusFilter, typeFilter],
  );
  const resource = useAsyncResource(loader);
  const items = resource.data?.items ?? [];
  const pages = Math.max(1, resource.data?.pagination.pages ?? 1);
  const selected = items.find((item) => item.id === selectedId) ?? items[0] ?? null;
  const statusCounts = resource.data?.statusCounts ?? items.reduce<Record<string, number>>((counts, item) => {
    counts[item.status] = (counts[item.status] ?? 0) + 1;
    return counts;
  }, {});
  const types = [...new Set([
    ...commonServiceTypes,
    ...(resource.data?.types ?? items.map((item) => getServiceLabel(item).toLowerCase())),
  ])].sort();
  const totalCount = Object.values(statusCounts).reduce((sum, count) => sum + count, 0);
  const newCount = statusCounts.new ?? 0;

  useEffect(() => {
    if (selected?.id && selected.id !== selectedId) setSelectedId(selected.id);
    if (!selected && selectedId !== null) setSelectedId(null);
  }, [selected, selectedId]);

  const draftFor = (item: AdminEnquiry): EnquiryDraft => drafts[item.id] ?? {
    status: item.status,
    internalNote: item.internalNote,
  };
  const paymentDraftFor = (item: AdminEnquiry): PaymentDraft => paymentDrafts[item.id] ?? {
    amount: item.payableAmount === undefined ? "" : String(item.payableAmount),
    currency: item.payableCurrency ?? "INR",
  };

  async function save(item: AdminEnquiry) {
    setSavingId(item.id);
    setMessage("");
    try {
      await updateAdminEnquiry(item.id, draftFor(item));
      setMessage(`Follow-up saved for "${item.subject}".`);
      setDrafts((current) => {
        const next = { ...current };
        delete next[item.id];
        return next;
      });
      resource.reload();
    } catch (reason) {
      setMessage(reason instanceof Error ? reason.message : "Could not update this enquiry.");
    } finally {
      setSavingId(null);
    }
  }

  async function updatePayment(item: AdminEnquiry, active: boolean) {
    const draft = paymentDraftFor(item);
    const amount = Number(draft.amount);
    const currency = draft.currency.trim().toUpperCase();
    if (active && (!Number.isFinite(amount) || amount <= 0 || !/^[A-Z]{3}$/.test(currency))) {
      setMessage("Enter a valid amount and 3-letter currency code before activation.");
      return;
    }
    setSavingId(item.id);
    setMessage("");
    try {
      await updateAdminEnquiry(item.id, active
        ? { paymentActive: true, payableAmount: amount, payableCurrency: currency }
        : { paymentActive: false });
      setMessage(active ? `Payment activated for "${item.subject}".` : `Payment disabled for "${item.subject}".`);
      resource.reload();
    } catch (reason) {
      setMessage(reason instanceof Error ? reason.message : "Could not update payment for this enquiry.");
    } finally {
      setSavingId(null);
    }
  }

  return (
    <div className="space-y-5">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Enquiries</h1>
          <p className="mt-1 text-sm text-slate-500">
            {newCount} {newCount === 1 ? "enquiry needs" : "enquiries need"} a first response.
          </p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <label className="relative block">
            <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
            <input
              className={`${fieldClass} w-full pl-9 sm:w-56`}
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search name, phone, route"
              aria-label="Search enquiries"
            />
          </label>
          <select
            className={fieldClass}
            value={typeFilter}
            onChange={(event) => { setTypeFilter(event.target.value); setPage(1); }}
            aria-label="Filter by enquiry type"
          >
            <option value="">All types</option>
            {types.map((type) => (
              <option key={type} value={type}>{type.replaceAll("-", " ")}</option>
            ))}
          </select>
        </div>
      </header>

      <nav className="flex gap-6 overflow-x-auto border-b border-slate-200 dark:border-gray-800" aria-label="Enquiry status filters">
        {statusTabs.map((tab) => {
          const count = tab.value ? statusCounts[tab.value] ?? 0 : totalCount;
          const active = statusFilter === tab.value;
          return (
            <button
              key={tab.value || "all"}
              type="button"
              onClick={() => { setStatusFilter(tab.value); setPage(1); }}
              className={`-mb-px flex shrink-0 items-center gap-2 border-b-2 px-1 pb-3 text-sm font-medium transition ${
                active
                  ? "border-indigo-600 text-indigo-700 dark:text-indigo-300"
                  : "border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-gray-200"
              }`}
              aria-pressed={active}
            >
              {tab.label}
              <span className={`rounded-full px-1.5 py-0.5 text-xs ${active ? "bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-200" : "bg-slate-100 text-slate-500 dark:bg-gray-800"}`}>
                {count}
              </span>
            </button>
          );
        })}
      </nav>

      {message && <p role="status" className="rounded-lg bg-blue-50 p-3 text-sm text-blue-800 dark:bg-blue-950/30 dark:text-blue-300">{message}</p>}
      {resource.error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950/30 dark:text-red-300">{resource.error.message}</p>}

      {resource.loading && !resource.data ? (
        <p className="rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-500 dark:border-gray-800 dark:bg-white/3">Loading enquiries…</p>
      ) : items.length === 0 ? (
        <p className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 dark:border-gray-800 dark:bg-white/3">
          No enquiries match these filters. Clear the search or choose another type to see more results.
        </p>
      ) : (
        <div className="grid items-start gap-4 lg:grid-cols-[305px_minmax(0,1fr)]">
          <aside className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-gray-800 dark:bg-gray-950">
            <div className="max-h-[720px] divide-y divide-slate-100 overflow-y-auto dark:divide-gray-800">
              {items.map((item) => {
                const isSelected = selected?.id === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedId(item.id)}
                    className={`relative block w-full px-4 py-4 text-left transition ${
                      isSelected
                        ? "bg-indigo-50/80 dark:bg-indigo-500/10"
                        : "hover:bg-slate-50 dark:hover:bg-white/5"
                    }`}
                    aria-current={isSelected ? "true" : undefined}
                  >
                    {isSelected && <span className="absolute inset-y-0 left-0 w-1 bg-indigo-600" />}
                    <div className="flex items-start justify-between gap-2">
                      <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">{getCustomerName(item.fields)}</p>
                      <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium ${
                        item.status === "new"
                          ? "bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-200"
                          : item.status === "closed"
                            ? "bg-slate-100 text-slate-600 dark:bg-gray-800 dark:text-gray-300"
                            : "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300"
                      }`}>{statusLabel(item.status)}</span>
                    </div>
                    <p className="mt-1 truncate text-sm text-slate-700 dark:text-gray-200">{getRouteSummary(item)}</p>
                    <p className="mt-1 truncate text-xs text-slate-500">
                      {getServiceLabel(item)}{getField(item.fields, ["cabin", "travelClass", "class"]) ? ` · ${getField(item.fields, ["cabin", "travelClass", "class"])}` : ""}
                      {getField(item.fields, ["travellers", "passengers", "pax"]) ? ` · ${getField(item.fields, ["travellers", "passengers", "pax"])} traveller(s)` : ""}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">Received {formatReceived(item.createdAt)}</p>
                  </button>
                );
              })}
            </div>
            <div className="flex items-center justify-between border-t border-slate-100 px-3 py-2 text-xs text-slate-500 dark:border-gray-800">
              <span>{resource.data?.pagination.total ?? 0} enquiries · page {page}/{pages}</span>
              <span className="flex gap-1">
                <button className={`${fieldClass} px-2 py-1 disabled:opacity-40`} disabled={page <= 1} onClick={() => setPage((value) => value - 1)}>Prev</button>
                <button className={`${fieldClass} px-2 py-1 disabled:opacity-40`} disabled={page >= pages} onClick={() => setPage((value) => value + 1)}>Next</button>
              </span>
            </div>
          </aside>

          {selected && <EnquiryDetail
            item={selected}
            statusDraft={draftFor(selected)}
            paymentDraft={paymentDraftFor(selected)}
            saving={savingId === selected.id}
            anySaving={Boolean(savingId)}
            onStatusChange={(status) => setDrafts((current) => ({
              ...current,
              [selected.id]: { ...draftFor(selected), status },
            }))}
            onNoteChange={(internalNote) => setDrafts((current) => ({
              ...current,
              [selected.id]: { ...draftFor(selected), internalNote },
            }))}
            onPaymentChange={(paymentDraft) => setPaymentDrafts((current) => ({ ...current, [selected.id]: paymentDraft }))}
            onSave={() => void save(selected)}
            onPaymentToggle={(active) => void updatePayment(selected, active)}
          />}
        </div>
      )}
    </div>
  );
}

function EnquiryDetail({
  item,
  statusDraft,
  paymentDraft,
  saving,
  anySaving,
  onStatusChange,
  onNoteChange,
  onPaymentChange,
  onSave,
  onPaymentToggle,
}: {
  item: AdminEnquiry;
  statusDraft: EnquiryDraft;
  paymentDraft: PaymentDraft;
  saving: boolean;
  anySaving: boolean;
  onStatusChange: (status: EnquiryStatus) => void;
  onNoteChange: (note: string) => void;
  onPaymentChange: (draft: PaymentDraft) => void;
  onSave: () => void;
  onPaymentToggle: (active: boolean) => void;
}) {
  const name = getCustomerName(item.fields);
  const phone = getField(item.fields, ["phone", "mobile", "contactNumber", "telephone"]);
  const email = getField(item.fields, ["email", "customerEmail"]);
  const route = getRoute(item.fields);
  const facts = getTravelFacts(item);
  const details = getDetailFields(item.fields);
  const normalizedType = getServiceLabel(item);
  const hasRoute = route.from || route.to;
  const paymentAmount = Number(paymentDraft.amount);
  const paymentAmountValid = paymentDraft.amount.trim() !== "" &&
    Number.isFinite(paymentAmount) &&
    paymentAmount > 0;

  return (
    <article className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-950 sm:p-5">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold capitalize text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-200">
              <ServiceIcon type={item.type} />
              {normalizedType}
            </span>
            <span className="text-xs text-slate-500">Ref {item.id.slice(-6).toUpperCase()}</span>
          </div>
          <h2 className="mt-2 text-xl font-bold tracking-tight text-slate-900 dark:text-white">
            {normalizedType} enquiry from {name}
          </h2>
        </div>
        <div className="flex gap-2">
          {phone && (
            <a className="inline-flex min-h-9 items-center gap-2 rounded-lg border border-slate-200 px-3 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-white/5" href={`tel:${phone.replace(/[^\d+]/g, "")}`}>
              <Icon name="phone" className="size-4" /> Call
            </a>
          )}
          {email && (
            <a className="inline-flex min-h-9 items-center gap-2 rounded-lg border border-slate-200 px-3 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-white/5" href={`mailto:${email}`}>
              <Icon name="mail" className="size-4" /> Email
            </a>
          )}
        </div>
      </header>

      {hasRoute && (
        <section className="mt-4 flex items-center justify-between gap-3 rounded-xl bg-slate-50 px-4 py-4 dark:bg-gray-900 sm:px-5" aria-label="Travel route">
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">From</p>
            <p className="truncate text-lg font-bold text-slate-900 dark:text-white">{route.from || "—"}</p>
          </div>
          <div className="flex min-w-12 flex-1 items-center px-1 text-indigo-600">
            <span className="h-px flex-1 border-t border-dashed border-indigo-300" />
            <ServiceIcon type={item.type} />
            <span className="h-px flex-1 border-t border-dashed border-indigo-300" />
          </div>
          <div className="min-w-0 text-right">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">To</p>
            <p className="truncate text-lg font-bold text-slate-900 dark:text-white">{route.to || "—"}</p>
          </div>
        </section>
      )}

      {facts.length > 0 && (
        <dl className="mt-4 grid grid-cols-2 gap-3 border-b border-slate-100 pb-4 dark:border-gray-800 sm:grid-cols-4">
          {facts.map(({ label, value }) => (
            <div key={label}>
              <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">{label}</dt>
              <dd className="mt-1 text-xs font-semibold text-slate-800 dark:text-gray-200">{label === "Departure" ? formatShortDate(value) : value}</dd>
            </div>
          ))}
        </dl>
      )}

      <dl className="mt-4 grid gap-3 border-b border-slate-100 pb-4 dark:border-gray-800 sm:grid-cols-3">
        <div>
          <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">Name</dt>
          <dd className="mt-1 break-words text-xs font-semibold text-slate-800 dark:text-gray-200">{name}</dd>
        </div>
        <div>
          <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">Phone</dt>
          <dd className="mt-1 break-words text-xs font-semibold text-slate-800 dark:text-gray-200">{phone || "—"}</dd>
        </div>
        <div className="min-w-0">
          <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">Email</dt>
          <dd className="mt-1 break-all text-xs font-semibold text-slate-800 dark:text-gray-200">{email || "—"}</dd>
        </div>
      </dl>

      {details.length > 0 && (
        <dl className="mt-4 grid gap-2 sm:grid-cols-2">
          {details.map(([key, value]) => (
            <div key={key} className="flex min-w-0 gap-2 text-xs">
              <dt className="shrink-0 capitalize text-slate-500">{key.replaceAll(/[_-]/g, " ")}</dt>
              <dd className="break-words font-medium text-slate-800 dark:text-gray-200">{value}</dd>
            </div>
          ))}
        </dl>
      )}

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <section className="rounded-xl border border-slate-200 p-3.5 dark:border-gray-800">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Follow-up</h3>
          <label className="mt-2 block text-[10px] font-semibold uppercase tracking-wider text-slate-500" htmlFor={`status-${item.id}`}>Status</label>
          <select
            id={`status-${item.id}`}
            className={`${fieldClass} mt-1.5 w-full`}
            value={statusDraft.status}
            onChange={(event) => onStatusChange(event.target.value as EnquiryStatus)}
          >
            {statuses.map((status) => <option key={status} value={status}>{statusLabel(status)}</option>)}
          </select>
          <label className="mt-2.5 block text-[10px] font-semibold uppercase tracking-wider text-slate-500" htmlFor={`note-${item.id}`}>Internal note</label>
          <textarea
            id={`note-${item.id}`}
            className={`${fieldClass} mt-1.5 w-full resize-y`}
            rows={2}
            maxLength={2000}
            placeholder="Internal follow-up note"
            value={statusDraft.internalNote}
            onChange={(event) => onNoteChange(event.target.value)}
          />
          <button
            type="button"
            disabled={saving || anySaving}
            className="mt-2 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
            onClick={onSave}
          >
            {saving ? "Saving…" : "Save follow-up"}
          </button>
        </section>

        <section className="rounded-xl border border-slate-200 p-3.5 dark:border-gray-800">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Customer payment</h3>
            <span className={`rounded-full px-2 py-1 text-[10px] font-semibold ${
              item.paymentStatus === "inactive"
                ? "bg-slate-100 text-slate-600 dark:bg-gray-800 dark:text-gray-300"
                : "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300"
            }`}>
              {item.paymentStatus === "unpaid" ? "Enabled" : item.paymentStatus === "paid" ? "Paid" : "Not active"}
            </span>
          </div>
          {item.paymentStatus === "paid" ? (
            <p className="mt-3 text-sm font-semibold text-slate-700 dark:text-gray-200">
              Paid {item.payableAmount?.toLocaleString()} {item.payableCurrency}.
            </p>
          ) : (
            <>
              <p className="mt-2 text-[11px] leading-4 text-slate-500">Set the final amount and 3-letter currency code. Cashfree and SabPaisa support INR only.</p>
              <div className="mt-2 grid grid-cols-[minmax(0,1fr)_86px] gap-2">
                <label className="block min-w-0">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">Amount</span>
                  <input
                    className={`${fieldClass} mt-1 w-full`}
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={paymentDraft.amount}
                    disabled={item.paymentInProgress || anySaving}
                    onChange={(event) => onPaymentChange({ ...paymentDraft, amount: event.target.value })}
                    placeholder="e.g. 10.00"
                  />
                </label>
                <label className="block">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">Currency</span>
                  <CurrencyPicker
                    value={paymentDraft.currency}
                    disabled={item.paymentInProgress || anySaving}
                    onChange={(currency) => onPaymentChange({ ...paymentDraft, currency })}
                  />
                </label>
              </div>
              {item.paymentInProgress && (
                <p className="mt-2 text-xs text-amber-700 dark:text-amber-300">Currency and amount are locked while a checkout is in progress.</p>
              )}
              {!paymentAmountValid && !item.paymentInProgress && (
                <p className="mt-2 text-xs text-amber-700 dark:text-amber-300">Enter a positive amount to activate customer payment.</p>
              )}
              <div className="mt-2 flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={anySaving || item.paymentInProgress || !paymentAmountValid}
                  className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                  onClick={() => onPaymentToggle(true)}
                >
                  {saving ? "Saving…" : item.paymentStatus === "unpaid" ? "Update payment" : "Activate payment"}
                </button>
                {item.paymentStatus === "unpaid" && (
                  <button
                    type="button"
                    disabled={anySaving || item.paymentInProgress}
                    className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-2 text-xs font-semibold text-amber-800 hover:bg-amber-100 disabled:opacity-50 dark:border-amber-700 dark:bg-amber-500/10 dark:text-amber-200"
                    onClick={() => onPaymentToggle(false)}
                  >
                    {saving ? "Saving…" : "Disable payment"}
                  </button>
                )}
              </div>
            </>
          )}
        </section>
      </div>
    </article>
  );
}
