"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CalendarDays, Luggage, Plane, Search } from "lucide-react";
import AccountPortalShell from "@/components/account/AccountPortalShell";
import { listMyBookingRequests, type MyBookingRequest } from "@/lib/customer-api";

const statusClass: Record<MyBookingRequest["status"], string> = {
  pending: "bg-amber-50 text-amber-800",
  contacted: "bg-blue-50 text-blue-800",
  accepted: "bg-emerald-50 text-emerald-800",
  declined: "bg-red-50 text-red-700",
  cancelled: "bg-slate-100 text-slate-600",
};

type TripCategory = "upcoming" | "cancelled" | "completed";

function readableLabel(value: string) {
  return value
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/[_-]/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function parseTravelDate(value: string): Date | null {
  const isoDate = value.match(/\b\d{4}-\d{2}-\d{2}\b/)?.[0];
  if (!isoDate) return null;
  const date = new Date(`${isoDate}T00:00:00`);
  return Number.isNaN(date.getTime()) ? null : date;
}

function getTravelDates(request: MyBookingRequest): Date[] {
  return Object.entries(request.travelDetails)
    .map(([key, value]) => {
      const normalizedKey = key.toLowerCase().replace(/[^a-z0-9]/g, "");
      const isDateField = normalizedKey.includes("date") ||
        ["depart", "departure", "checkin", "checkout", "return"].includes(normalizedKey);
      return isDateField ? parseTravelDate(value) : null;
    })
    .filter((date): date is Date => date !== null);
}

function getTravelDate(request: MyBookingRequest): Date | null {
  const dateDetails = Object.entries(request.travelDetails)
    .map(([key, value]) => {
      const normalizedKey = key.toLowerCase().replace(/[^a-z0-9]/g, "");
      if (!value || /return|checkout|check-out|enddate/.test(normalizedKey)) return null;
      const priority = normalizedKey.includes("traveldate") || normalizedKey.includes("journeydate") ? 0
        : normalizedKey.includes("depart") || normalizedKey.includes("departure") ? 1
        : normalizedKey.includes("checkin") ? 2
        : normalizedKey === "date" || normalizedKey.startsWith("date") || normalizedKey.endsWith("date") ? 3
        : -1;
      return priority < 0 ? null : { priority, value };
    })
    .filter((entry): entry is { priority: number; value: string } => entry !== null)
    .sort((left, right) => left.priority - right.priority);

  for (const detail of dateDetails) {
    const date = parseTravelDate(detail.value);
    if (date) return date;
  }
  return null;
}

function getTripCategory(request: MyBookingRequest): TripCategory {
  if (request.status === "cancelled" || request.status === "declined") return "cancelled";
  const travelDates = getTravelDates(request);
  if (travelDates.length === 0) return "upcoming";
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const lastTravelDate = new Date(Math.max(...travelDates.map((date) => date.getTime())));
  return lastTravelDate < today ? "completed" : "upcoming";
}

export default function MyTripsPage() {
  const [requests, setRequests] = useState<MyBookingRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [requestFilter, setRequestFilter] = useState<TripCategory>("upcoming");
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    let active = true;
    listMyBookingRequests()
      .then((items) => {
        if (active) setRequests(items);
      })
      .catch((reason: unknown) => {
        if (active) setError(reason instanceof Error ? reason.message : "Could not load your travel requests.");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const visibleRequests = requests.filter((request) => {
    if (getTripCategory(request) !== requestFilter) return false;
    const searchText = [
      request.id,
      request.service,
      request.status,
      ...Object.entries(request.travelDetails).flat(),
    ].join(" ").toLowerCase();
    return searchText.includes(searchTerm.trim().toLowerCase());
  });

  const tabs: Array<{ id: TripCategory; label: string }> = [
    { id: "upcoming", label: "Upcoming" },
    { id: "cancelled", label: "Cancelled" },
    { id: "completed", label: "Completed" },
  ];

  return (
    <AccountPortalShell
      activePath="/my-account/trips"
      title="My Trips"
      subtitle="Review the travel requests you have sent to our team."
      hideSidebar
      standalone
    >
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="bg-gradient-to-r from-teal-300 via-cyan-300 to-sky-300 px-4 pt-5 sm:px-8 sm:pt-7">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="text-slate-800">
              <h1 className="text-xl font-bold sm:text-2xl">My Trips</h1>
              <p className="mt-1 text-sm">All your travel requests, across every service, in one place.</p>
            </div>
            <label className="flex w-full max-w-sm items-center overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm sm:w-auto">
              <span className="sr-only">Search trips</span>
              <input value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} className="h-11 min-w-0 flex-1 px-3 text-sm outline-none" placeholder="Search by reference or destination" />
              <Search className="mr-3 size-4 shrink-0 text-slate-500" aria-hidden="true" />
            </label>
          </div>
          <div className="mt-5 flex gap-2 overflow-x-auto border-b border-slate-200/70" role="tablist" aria-label="Filter travel requests">
            {tabs.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={requestFilter === id}
                onClick={() => setRequestFilter(id)}
                className={`min-h-12 shrink-0 border-b-[3px] px-3 text-sm font-semibold transition sm:px-5 ${
                  requestFilter === id ? "border-blue-600 text-slate-900" : "border-transparent text-slate-600 hover:text-slate-900"
                }`}
              >
                {label} <span className="ml-1 text-xs text-slate-500">{requests.filter((request) => getTripCategory(request) === id).length}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="min-h-[340px] space-y-5 p-4 sm:p-8">
          <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
            <CalendarDays className="mt-0.5 size-5 shrink-0 text-amber-700" aria-hidden="true" />
            <p className="text-sm leading-6 text-amber-900">All service requests are combined here, not split by flight, hotel or holiday. They are requests, not confirmed tickets. Cancelled or declined requests appear under Cancelled; past travel dates are Completed, while future or missing dates appear under Upcoming.</p>
          </div>

          {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}

          {isLoading ? (
            <p role="status" className="py-10 text-center text-sm text-slate-500">Loading your requests…</p>
          ) : visibleRequests.length === 0 ? (
            <div className="px-4 py-10 text-center sm:py-14">
              <Luggage className="mx-auto size-16 text-slate-400" aria-hidden="true" />
              <h3 className="mt-4 text-lg font-semibold text-slate-800">
                {searchTerm.trim() ? "No matching trips" : requests.length ? `No ${requestFilter} trips` : "No trips yet"}
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                {requests.length
                  ? "Try another search term or check a different trip section."
                  : "When you send a travel request while signed in, it will appear here with other service requests."}
              </p>
              {requests.length === 0 && (
                <div className="mt-5 flex flex-wrap justify-center gap-3">
                  <Link href="/flight-tickets-booking" className="btn-primary"><Plane className="size-4" /> Plan a trip</Link>
                  <Link href="/cheap-holiday-deals" className="btn-outline">Browse holidays</Link>
                </div>
              )}
            </div>
          ) : (
            <ul className="space-y-4">
              {visibleRequests.map((request) => (
                <li key={request.id} className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Request reference · {request.id.slice(-6).toUpperCase()}</p>
                      <h3 className="mt-1 text-lg font-semibold capitalize text-slate-900">{readableLabel(request.service)}</h3>
                      <p className="mt-1 text-xs text-slate-500">
                        {getTravelDate(request)
                          ? `Travel date ${getTravelDate(request)?.toLocaleDateString()}`
                          : "Travel date not provided"}
                        {" · "}Submitted {new Date(request.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusClass[request.status]}`}>{readableLabel(request.status)}</span>
                  </div>
                  {Object.keys(request.travelDetails).length > 0 && (
                    <dl className="mt-4 grid gap-3 border-t border-slate-100 pt-4 sm:grid-cols-2">
                      {Object.entries(request.travelDetails).slice(0, 6).map(([key, value]) => (
                        <div key={key} className="min-w-0">
                          <dt className="text-xs text-slate-500">{readableLabel(key)}</dt>
                          <dd className="mt-0.5 break-words text-sm font-medium text-slate-800">{value || "—"}</dd>
                        </div>
                      ))}
                    </dl>
                  )}
                  {request.priceSnapshot && <p className="mt-4 border-t border-slate-100 pt-3 text-sm font-semibold text-slate-800">{request.priceSnapshot.name}: {request.priceSnapshot.currency} {request.priceSnapshot.amount.toLocaleString()}</p>}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </AccountPortalShell>
  );
}
