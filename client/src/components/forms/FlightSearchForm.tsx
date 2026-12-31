"use client";

import { useEffect, useId, useRef, useState } from "react";
import { AIRPORT_OPTIONS } from "@/lib/airports";
import { todayISO, type Errors } from "@/lib/validation";
import { searchTravelOffers, type TravelOffer } from "@/lib/catalog-api";
import HandoffPanel from "./HandoffPanel";
import SearchResults from "./SearchResults";
import BookingRequestForm from "./BookingRequestForm";

type Trip = "round" | "oneway" | "multi";
type Leg = { from: string; to: string; date: string };
const CLASSES = ["Economy", "Premium Economy", "Business", "First"];
const emptyLeg = (): Leg => ({ from: "", to: "", date: "" });

function Counter({ label, hint, value, min, max, onChange }: { label: string; hint: string; value: number; min: number; max: number; onChange: (n: number) => void }) {
  return (
    <div className="flex items-center justify-between gap-3 py-2">
      <div>
        <p className="text-sm font-semibold">{label}</p>
        <p className="text-xs text-slate-500">{hint}</p>
      </div>
      <div className="flex items-center gap-3">
        <button type="button" aria-label={`Decrease ${label}`} disabled={value <= min} onClick={() => onChange(value - 1)} className="h-8 w-8 rounded-full border border-slate-300 text-lg leading-none disabled:opacity-40">−</button>
        <span className="w-5 text-center text-sm font-semibold" aria-live="polite">{value}</span>
        <button type="button" aria-label={`Increase ${label}`} disabled={value >= max} onClick={() => onChange(value + 1)} className="h-8 w-8 rounded-full border border-slate-300 text-lg leading-none disabled:opacity-40">+</button>
      </div>
    </div>
  );
}

export default function FlightSearchForm() {
  const uid = useId();
  const listId = `${uid}-airports`;
  const [trip, setTrip] = useState<Trip>("oneway");
  const [legs, setLegs] = useState<Leg[]>([emptyLeg()]);
  const [multi, setMulti] = useState<Leg[]>([emptyLeg(), emptyLeg()]);
  const [returnDate, setReturnDate] = useState("");
  const [adults, setAdults] = useState(1);
  const [children, setChildren] = useState(0);
  const [infants, setInfants] = useState(0);
  const [cabin, setCabin] = useState(CLASSES[0]);
  const [paxOpen, setPaxOpen] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [summary, setSummary] = useState<[string, string][] | null>(null);
  const [offers, setOffers] = useState<TravelOffer[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [searchUnavailable, setSearchUnavailable] = useState(false);
  const [searchSummary, setSearchSummary] = useState<[string, string][]>([]);
  const [selectedOffer, setSelectedOffer] = useState<TravelOffer | null>(null);
  const [today, setToday] = useState("");
  const paxRef = useRef<HTMLDivElement>(null);

  useEffect(() => setToday(todayISO()), []);
  useEffect(() => {
    if (!paxOpen) return;
    const onDoc = (e: MouseEvent) => !paxRef.current?.contains(e.target as Node) && setPaxOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setPaxOpen(false);
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [paxOpen]);

  const active = trip === "multi" ? multi : legs;
  const setActive = (next: Leg[]) => (trip === "multi" ? setMulti(next) : setLegs(next));
  const upd = (i: number, patch: Partial<Leg>) => setActive(active.map((l, idx) => (idx === i ? { ...l, ...patch } : l)));
  const swap = (i: number) => upd(i, { from: active[i].to, to: active[i].from });
  const paxTotal = adults + children + infants;
  const paxLabel = `${paxTotal} Traveller${paxTotal > 1 ? "s" : ""}, ${cabin}`;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const errs: Errors = {};
    active.forEach((l, i) => {
      if (!l.from.trim()) errs[`from${i}`] = "Enter origin.";
      if (!l.to.trim()) errs[`to${i}`] = "Enter destination.";
      if (l.from.trim() && l.to.trim() && l.from.trim().toLowerCase() === l.to.trim().toLowerCase()) errs[`to${i}`] = "Origin and destination must differ.";
      if (!l.date) errs[`date${i}`] = "Choose a date.";
      else if (today && l.date < today) errs[`date${i}`] = "Date is in the past.";
      else if (trip === "multi" && i > 0 && active[i - 1].date && l.date < active[i - 1].date) errs[`date${i}`] = "Must be after the previous flight.";
    });
    if (trip === "round") {
      if (!returnDate) errs.return = "Choose a return date.";
      else if (legs[0].date && returnDate < legs[0].date) errs.return = "Return must be on or after departure.";
    }
    if (infants > adults) errs.pax = "Each infant needs an adult (max one infant per adult).";
    if (paxTotal > 9) errs.pax = "A maximum of 9 travellers can be searched at once.";
    setErrors(errs);
    if (errs.pax) setPaxOpen(true);
    if (Object.keys(errs).length) return;

    const rows: [string, string][] = [["Trip type", trip === "round" ? "Round trip" : trip === "oneway" ? "One way" : "Multi-city"]];
    active.forEach((l, i) => {
      rows.push([trip === "multi" ? `Flight ${i + 1}` : "Route", `${l.from} → ${l.to}`], [trip === "multi" ? `Date ${i + 1}` : "Depart", l.date]);
    });
    if (trip === "round") rows.push(["Return", returnDate]);
    rows.push(["Adults", `${adults}`], ["Children", `${children}`], ["Infants", `${infants}`], ["Class", cabin]);
    setSearchSummary(rows);
    setLoading(true);
    setSearchError("");
    setSearchUnavailable(false);
    setOffers(null);
    try {
      const results = await searchTravelOffers("flights", {
        from: active[0].from,
        to: active[active.length - 1].to,
        date: active[0].date,
        ...(trip === "round" ? { returnDate } : {}),
        tripType: trip === "round" ? "round" : trip === "multi" ? "multi" : "oneway",
        cabin,
        ...(trip === "multi" ? { legs: JSON.stringify(active) } : {}),
      });
      setOffers(results);
      if (results.length === 0) setSearchUnavailable(true);
    } catch (error) {
      setSearchError(error instanceof Error ? error.message : "The flight search could not be completed.");
    } finally {
      setLoading(false);
    }
  }

  if (summary) return <HandoffPanel type="flight-search" subject="Flight search request" summary={summary} onEdit={() => setSummary(null)} />;
  if (selectedOffer) {
    return (
      <BookingRequestForm
        service="flights"
        offer={selectedOffer}
        searchDetails={searchSummary}
        onBack={() => setSelectedOffer(null)}
      />
    );
  }

  const err = (k: string) => errors[k] && <p role="alert" className="mt-1 text-xs font-medium text-red-600">{errors[k]}</p>;

  return (
    <form onSubmit={submit} noValidate aria-label="Flight search">
      <fieldset className="mb-4 flex flex-wrap gap-x-5 gap-y-2 text-sm">
        <legend className="sr-only">Trip type</legend>
        {([["oneway", "One way"], ["round", "Round trip"], ["multi", "Multi-city"]] as [Trip, string][]).map(([t, l]) => (
          <label key={t} className="flex cursor-pointer items-center gap-2">
            <input type="radio" name="trip" checked={trip === t} onChange={() => { setTrip(t); setErrors({}); }} className="accent-brand" />
            {l}
          </label>
        ))}
      </fieldset>

      <datalist id={listId}>{AIRPORT_OPTIONS.map((o) => <option key={o} value={o} />)}</datalist>

      <div className="space-y-3">
        {active.map((l, i) => (
          <div key={i} className="grid items-start gap-3 md:grid-cols-[1fr_auto_1fr_11rem_11rem] lg:items-end">
            <div>
              <label htmlFor={`${uid}-from${i}`} className="label">From</label>
              <input id={`${uid}-from${i}`} list={listId} autoComplete="off" value={l.from} onChange={(e) => upd(i, { from: e.target.value })} placeholder="City or airport" className="input" aria-invalid={!!errors[`from${i}`]} />
              {err(`from${i}`)}
            </div>
            <button type="button" onClick={() => swap(i)} aria-label="Swap origin and destination" className="mx-auto hidden h-10 w-10 items-center justify-center rounded-full border border-slate-300 text-brand hover:bg-slate-50 md:flex">⇄</button>
            <button type="button" onClick={() => swap(i)} className="text-left text-xs font-semibold text-brand md:hidden">⇅ Swap</button>
            <div>
              <label htmlFor={`${uid}-to${i}`} className="label">To</label>
              <input id={`${uid}-to${i}`} list={listId} autoComplete="off" value={l.to} onChange={(e) => upd(i, { to: e.target.value })} placeholder="City or airport" className="input" aria-invalid={!!errors[`to${i}`]} />
              {err(`to${i}`)}
            </div>
            <div>
              <label htmlFor={`${uid}-date${i}`} className="label">{trip === "multi" ? `Date ${i + 1}` : "Depart"}</label>
              <input id={`${uid}-date${i}`} type="date" min={today || undefined} value={l.date} onChange={(e) => upd(i, { date: e.target.value })} className="input" aria-invalid={!!errors[`date${i}`]} />
              {err(`date${i}`)}
            </div>
            {i === 0 && trip !== "multi" ? (
              <div>
                <label htmlFor={`${uid}-return`} className="label">Return</label>
                <input id={`${uid}-return`} type="date" min={legs[0].date || today || undefined} value={returnDate} disabled={trip === "oneway"} onChange={(e) => setReturnDate(e.target.value)} className="input" aria-invalid={!!errors.return} />
                {err("return")}
              </div>
            ) : trip === "multi" && multi.length > 2 && i > 1 ? (
              <button type="button" onClick={() => setMulti(multi.filter((_, idx) => idx !== i))} className="btn-outline">Remove</button>
            ) : <span className="hidden md:block" />}
          </div>
        ))}
      </div>

      {trip === "multi" && multi.length < 5 && (
        <button type="button" onClick={() => setMulti([...multi, emptyLeg()])} className="mt-3 text-sm font-semibold text-brand hover:underline">+ Add another flight</button>
      )}

      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="relative sm:w-72" ref={paxRef}>
          <span className="label">Travellers &amp; class</span>
          <button type="button" onClick={() => setPaxOpen((o) => !o)} aria-expanded={paxOpen} aria-haspopup="dialog" className="input flex items-center justify-between text-left">
            <span>{paxLabel}</span>
            <span aria-hidden>▾</span>
          </button>
          {paxOpen && (
            <div role="dialog" aria-label="Travellers and class" className="absolute left-0 z-20 mt-2 w-full min-w-[18rem] rounded-xl border border-slate-200 bg-white p-4 shadow-xl">
              <Counter label="Adults" hint="12+ years" value={adults} min={1} max={9} onChange={setAdults} />
              <Counter label="Children" hint="2–11 years" value={children} min={0} max={8} onChange={setChildren} />
              <Counter label="Infants" hint="Under 2 years" value={infants} min={0} max={adults} onChange={setInfants} />
              <label htmlFor={`${uid}-class`} className="label mt-2">Travel class</label>
              <select id={`${uid}-class`} value={cabin} onChange={(e) => setCabin(e.target.value)} className="input">
                {CLASSES.map((c) => <option key={c}>{c}</option>)}
              </select>
              <button type="button" onClick={() => setPaxOpen(false)} className="btn-primary mt-3 w-full">Done</button>
            </div>
          )}
          {err("pax")}
        </div>
        <button type="submit" disabled={loading} className="btn-accent disabled:opacity-60 sm:px-10">{loading ? "Searching…" : "Search Flights"}</button>
      </div>
      {searchError && (
        <div role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {searchError}
          <button type="button" className="ml-2 font-semibold underline" onClick={() => setSearchUnavailable(true)}>
            Continue with a quote request
          </button>
        </div>
      )}
      {searchUnavailable && (
        <div role="status" className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          No matching flights were returned. You can still ask our team for a quote.
          <button type="button" className="ml-2 font-semibold underline" onClick={() => setSummary(searchSummary)}>
            Request a quote
          </button>
        </div>
      )}
      {offers && offers.length > 0 && (
        <SearchResults
          offers={offers}
          onChoose={setSelectedOffer}
        />
      )}
    </form>
  );
}
