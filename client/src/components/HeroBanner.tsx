"use client";

/**
 * HeroBanner – full-width image with NO text on it, and the customer enquiry form on top.
 * Tabs: Flights / Hotels / Holidays. Each submits an enquiry (quote request) through
 * `submitEnquiry` (see src/lib/submit-enquiry.ts) – nothing is booked or priced here.
 * Colours: brand / brand-dark / ink tokens + slate neutrals only.
 */

import { useEffect, useId, useState, type FormEvent, type ReactNode } from "react";
import { ArrowLeft, ArrowLeftRight, Building2, Hotel, Luggage, Plane, Send, Bus, Ship, CarFront, Stamp, Coins, Globe2, GraduationCap, Package } from "lucide-react";
import { submitEnquiry, type EnquiryPayload } from "@/lib/submit-enquiry";
import { cloudinaryPublicImageUrl } from "@/lib/cloudinary-images";
import { SectionTabs, TabPanel, useTabs, type TabDef } from "./SectionTabs";

const SERVICES: TabDef[] = [
  { id: "flights", label: "Flights", icon: Plane },
  { id: "hotels", label: "Hotels", icon: Hotel },
  { id: "holidays", label: "Holidays", icon: Luggage },
  { id: "bus", label: "Bus", icon: Bus },
  { id: "cruise", label: "Cruise", icon: Ship },
  { id: "cabs", label: "Cabs", icon: CarFront },
  { id: "visa", label: "Visa", icon: Stamp },
  { id: "forex", label: "Forex", icon: Coins },
];

const MOBILE_SERVICE_ORDER = ["flights", "hotels", "holidays", "cruise", "bus"];
const MOBILE_SERVICES = [
  ...MOBILE_SERVICE_ORDER.flatMap((id) => SERVICES.filter((service) => service.id === id)),
  ...SERVICES.filter((service) => !MOBILE_SERVICE_ORDER.includes(service.id)),
];

const MOBILE_EXTRA_SERVICES: TabDef[] = [
  { id: "umrah", label: "Umrah", icon: Stamp },
  { id: "passport", label: "Passport", icon: Stamp },
  { id: "charters", label: "Charters", icon: Plane },
  { id: "cargo", label: "Cargo", icon: Package },
  { id: "academy", label: "Academy", icon: GraduationCap },
  { id: "study-abroad", label: "Study Abroad", icon: Globe2 },
  { id: "mice", label: "MICE", icon: Globe2 },
  { id: "corporate", label: "Corporate", icon: Building2 },
];

const ALL_SERVICES = [...SERVICES, ...MOBILE_EXTRA_SERVICES];

const CONTROL =
  "h-12 w-full rounded-lg border border-slate-300 bg-white px-3 text-base text-ink placeholder:text-slate-400 focus:border-brand focus:outline-2 focus:outline-brand disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400";

const COUNT = (n: number, one: string, many: string) =>
  Array.from({ length: n }, (_, i) => (
    <option key={i + 1} value={i + 1}>
      {i + 1} {i === 0 ? one : many}
    </option>
  ));

function Field({ label, className = "", children }: { label: string; className?: string; children: ReactNode }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</span>
      {children}
    </label>
  );
}

const GRID = "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-12";
const FLIGHT_GRID = "grid grid-cols-2 gap-3 lg:grid-cols-12";

function FlightsFields({ today }: { today?: string }) {
  const [trip, setTrip] = useState<"oneway" | "round" | "multi">("oneway");
  const [legs, setLegs] = useState([
    { from: "", to: "", date: "" },
    { from: "", to: "", date: "" },
  ]);
  const [cabin, setCabin] = useState("Economy");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [departure, setDeparture] = useState("");

  return (
    <>
      <div role="group" aria-label="Mobile trip type" className="grid grid-cols-3 rounded-xl border border-slate-200 bg-slate-50 p-1 lg:hidden">
        {([
          ["oneway", "One way"],
          ["round", "Round trip"],
          ["multi", "Multi city"],
        ] as const).map(([value, label]) => (
          <button
            key={value}
            type="button"
            aria-pressed={trip === value}
            onClick={() => setTrip(value)}
            className={`min-h-11 rounded-lg px-1 text-xs font-semibold transition ${
              trip === value ? "bg-blue-100 text-brand shadow-sm" : "text-slate-600"
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <div role="radiogroup" aria-label="Trip type" className="hidden gap-6 lg:flex">
          {(
            [
              ["oneway", "One way"],
              ["round", "Round trip"],
              ["multi", "Multi city"],
            ] as const
          ).map(([val, text]) => (
            <label key={val} className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-ink">
              <input
                type="radio"
                name="tripType"
                value={val}
                checked={trip === val}
                onChange={() => setTrip(val)}
                className="h-4 w-4 accent-brand"
              />
              {text}
            </label>
          ))}
        </div>
        <label className="hidden items-center gap-2 text-sm font-medium text-slate-600 lg:flex">
          Class
          <select name="cabin" value={cabin} onChange={(event) => setCabin(event.target.value)} className="h-10 rounded-lg border border-slate-300 bg-white px-2 text-sm text-ink focus:border-brand focus:outline-2 focus:outline-brand">
            <option>Economy</option>
            <option>Premium Economy</option>
            <option>Business</option>
            <option>First</option>
          </select>
        </label>
      </div>
      {trip !== "multi" ? (
        <div className={`mt-4 ${FLIGHT_GRID}`}>
          <div className="relative lg:col-span-3">
            <Field label="From">
              <input name="from" required value={from} onChange={(e) => setFrom(e.target.value)} placeholder="City or airport" autoComplete="off" className={CONTROL} />
            </Field>
            <button
              type="button"
              aria-label="Swap From and To"
              onClick={() => {
                setFrom(to);
                setTo(from);
              }}
              className="absolute -right-6 top-[28px] z-10 flex h-9 w-9 items-center justify-center rounded-full border border-slate-300 bg-white text-brand shadow-sm transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand lg:-right-[26px]"
            >
              <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          <Field label="To" className="lg:col-span-3">
            <input name="to" required value={to} onChange={(e) => setTo(e.target.value)} placeholder="City or airport" autoComplete="off" className={CONTROL} />
          </Field>
          <Field label="Departure" className="lg:col-span-2">
            <input type="date" name="departure" required min={today} value={departure} onChange={(e) => setDeparture(e.target.value)} className={CONTROL} />
          </Field>
          <Field label="Return" className="lg:col-span-2">
            <input type="date" name="returnDate" required={trip === "round"} disabled={trip === "oneway"} min={departure || today} className={CONTROL} />
          </Field>
          <Field label="Travellers" className="lg:col-span-2">
            <select name="travellers" defaultValue="1" className={CONTROL}>
              {COUNT(9, "Traveller", "Travellers")}
            </select>
          </Field>
          <Field label="Cabin class" className="lg:hidden">
            <select name="cabin" value={cabin} onChange={(event) => setCabin(event.target.value)} className={CONTROL}>
              <option>Economy</option>
              <option>Premium Economy</option>
              <option>Business</option>
              <option>First</option>
            </select>
          </Field>
        </div>
      ) : (
        <>
          <input type="hidden" name="multiCityItinerary" value={JSON.stringify(legs)} />
          <div className="mt-4 space-y-3">
            {legs.map((leg, index) => (
              <div key={index} className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-white p-3 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_11rem_auto]">
                <Field label={`Flight ${index + 1} - From`}>
                  <input
                    name={`flight${index + 1}From`}
                    required
                    value={leg.from}
                    onChange={(event) => setLegs((current) => current.map((item, i) => i === index ? { ...item, from: event.target.value } : item))}
                    placeholder="City or airport"
                    autoComplete="off"
                    className={CONTROL}
                  />
                </Field>
                <Field label={`Flight ${index + 1} - To`}>
                  <input
                    name={`flight${index + 1}To`}
                    required
                    value={leg.to}
                    onChange={(event) => setLegs((current) => current.map((item, i) => i === index ? { ...item, to: event.target.value } : item))}
                    placeholder="City or airport"
                    autoComplete="off"
                    className={CONTROL}
                  />
                </Field>
                <Field label={`Departure ${index + 1}`}>
                  <input
                    type="date"
                    name={`flight${index + 1}Date`}
                    required
                    min={today}
                    value={leg.date}
                    onChange={(event) => setLegs((current) => current.map((item, i) => i === index ? { ...item, date: event.target.value } : item))}
                    className={CONTROL}
                  />
                </Field>
                {index > 1 ? (
                  <button type="button" onClick={() => setLegs((current) => current.filter((_, i) => i !== index))} className="h-10 self-end rounded-lg border border-red-200 px-3 text-sm font-semibold text-red-600">
                    Remove
                  </button>
                ) : <span className="hidden lg:block" />}
              </div>
            ))}
          </div>
          {legs.length < 5 && (
            <button type="button" onClick={() => setLegs((current) => [...current, { from: "", to: "", date: "" }])} className="mt-3 text-sm font-semibold text-brand hover:underline">
              + Add another city
            </button>
          )}
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:max-w-xl">
            <Field label="Travellers">
              <select name="travellers" defaultValue="1" className={CONTROL}>
                {COUNT(9, "Traveller", "Travellers")}
              </select>
            </Field>
            <Field label="Cabin class">
              <select name="cabin" value={cabin} onChange={(event) => setCabin(event.target.value)} className={CONTROL}>
                <option>Economy</option>
                <option>Premium Economy</option>
                <option>Business</option>
                <option>First</option>
              </select>
            </Field>
          </div>
        </>
      )}
      <fieldset className="mt-5 w-full min-w-0 max-w-full [min-inline-size:0] lg:hidden">
        <legend className="mb-3 text-xs font-bold uppercase tracking-wide text-slate-500">Special fares</legend>
        <div className="flex gap-2 overflow-x-auto pb-2">
          {["Regular", "Student", "Armed Forces", "Senior Citizen", "Medical Staff"].map((fare, index) => (
            <label key={fare} className="shrink-0 cursor-pointer">
              <input type="radio" name="specialFare" value={fare} defaultChecked={index === 0} className="peer sr-only" />
              <span className="inline-flex min-h-11 items-center rounded-lg border border-slate-300 px-3 text-sm font-semibold text-slate-700 peer-checked:border-brand peer-checked:bg-blue-50 peer-checked:text-brand">
                {fare}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
    </>
  );
}

function HotelsFields({ today }: { today?: string }) {
  const [checkIn, setCheckIn] = useState("");
  const [stayType, setStayType] = useState<"night" | "hourly">("night");
  return (
    <>
      <div role="group" aria-label="Stay type" className="mb-4 grid grid-cols-2 rounded-xl border border-slate-200 bg-slate-50 p-1 lg:hidden">
        {([
          ["night", "By night"],
          ["hourly", "Hourly stays"],
        ] as const).map(([value, label]) => (
          <button
            key={value}
            type="button"
            aria-pressed={stayType === value}
            onClick={() => {
              setStayType(value);
              setCheckIn("");
            }}
            className={`min-h-12 rounded-lg px-2 text-sm font-semibold transition ${
              stayType === value ? "bg-blue-100 text-brand shadow-sm" : "text-slate-600"
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      <div className={GRID}>
        <Field label="Destination" className="lg:col-span-4">
          <input name="destination" required placeholder="City or hotel name" autoComplete="off" className={CONTROL} />
        </Field>
        <Field label={stayType === "night" ? "Check-in" : "Check-in date & time"} className="lg:col-span-2">
          <input type={stayType === "night" ? "date" : "datetime-local"} name="checkIn" required min={stayType === "hourly" && today ? `${today}T00:00` : today} value={checkIn} onChange={(e) => setCheckIn(e.target.value)} className={CONTROL} />
        </Field>
        <Field label={stayType === "night" ? "Check-out" : "Check-out date & time"} className="lg:col-span-2">
          <input type={stayType === "night" ? "date" : "datetime-local"} name="checkOut" required min={checkIn || (stayType === "hourly" && today ? `${today}T00:00` : today)} className={CONTROL} />
        </Field>
        <Field label="Rooms" className="lg:col-span-2">
          <select name="rooms" defaultValue="1" className={CONTROL}>
            {COUNT(5, "Room", "Rooms")}
          </select>
        </Field>
        <Field label="Guests" className="lg:col-span-2">
          <select name="guests" defaultValue="2" className={CONTROL}>
            {COUNT(10, "Guest", "Guests")}
          </select>
        </Field>
      </div>
      <fieldset className="mt-5 w-full min-w-0 max-w-full [min-inline-size:0] lg:hidden">
        <legend className="mb-3 text-xs font-bold uppercase tracking-wide text-slate-500">Price per night</legend>
        <div className="flex gap-2 overflow-x-auto pb-2">
          {["₹0–₹1500", "₹1500–₹2500", "₹2500–₹5000", "₹5000+"].map((range) => (
            <label key={range} className="shrink-0 cursor-pointer">
              <input type="radio" name="priceRange" value={range} className="peer sr-only" />
              <span className="inline-flex min-h-11 items-center rounded-lg border border-slate-300 px-3 text-sm font-semibold text-slate-700 peer-checked:border-brand peer-checked:bg-blue-50 peer-checked:text-brand">
                {range}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
    </>
  );
}

function HolidaysFields({ today }: { today?: string }) {
  return (
    <div className={GRID}>
      <Field label="Destination" className="lg:col-span-5">
        <input name="destination" required placeholder="Where would you like to go?" autoComplete="off" className={CONTROL} />
      </Field>
      <Field label="Preferred travel date" className="lg:col-span-4">
        <input type="date" name="travelDate" min={today} className={CONTROL} />
      </Field>
      <Field label="Travellers" className="lg:col-span-3">
        <select name="travellers" defaultValue="2" className={CONTROL}>
          {COUNT(10, "Traveller", "Travellers")}
        </select>
      </Field>
    </div>
  );
}

function BusFields({ today }: { today?: string }) {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  return (
    <div className={GRID}>
      <div className="relative grid grid-cols-2 gap-3 lg:col-span-6">
        <Field label="From">
          <input name="from" required value={from} onChange={(event) => setFrom(event.target.value)} placeholder="Departure city" autoComplete="off" className={CONTROL} />
        </Field>
        <Field label="To">
          <input name="to" required value={to} onChange={(event) => setTo(event.target.value)} placeholder="Arrival city" autoComplete="off" className={CONTROL} />
        </Field>
        <button
          type="button"
          aria-label="Swap From and To"
          onClick={() => {
            setFrom(to);
            setTo(from);
          }}
          className="absolute left-1/2 top-[28px] z-10 flex h-9 w-9 -translate-x-1/2 items-center justify-center rounded-full border border-slate-300 bg-white text-brand shadow-sm transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
      <Field label="Travel date" className="lg:col-span-3">
        <input type="date" name="travelDate" min={today} className={CONTROL} />
      </Field>
      <Field label="Travellers" className="lg:col-span-3">
        <select name="travellers" defaultValue="1" className={CONTROL}>
          {COUNT(10, "Traveller", "Travellers")}
        </select>
      </Field>
    </div>
  );
}

function OtherServiceFields({ service, today }: { service: string; today?: string }) {
  const label = ALL_SERVICES.find((item) => item.id === service)?.label ?? service;
  const destinationLabel = service === "cruise" ? "Cruise destination" : service === "forex" ? "Currency / destination" : "Destination";
  return <div className={GRID}>
    <Field label={destinationLabel} className="lg:col-span-4"><input name="destination" required placeholder={`Where do you need ${label.toLowerCase()} service?`} className={CONTROL} /></Field>
    <Field label={service === "forex" ? "Currency needed" : "Travel date"} className="lg:col-span-3"><input name="travelDate" type={service === "forex" ? "text" : "date"} min={today} placeholder={service === "forex" ? "e.g. USD" : undefined} className={CONTROL} /></Field>
    <Field label="Travellers / quantity" className="lg:col-span-2"><select name="travellers" defaultValue="1" className={CONTROL}>{COUNT(10, "Traveller", "Travellers")}</select></Field>
    <Field label="Additional details" className="lg:col-span-3"><input name="details" placeholder="Tell us what you need" className={CONTROL} /></Field>
  </div>;
}

type Status = "idle" | "sending" | "sent" | "error";

export function HeroBanner({
  onSubmit = submitEnquiry,
  mobileServiceContent,
}: {
  /** override to send the enquiry somewhere else */
  onSubmit?: (payload: EnquiryPayload) => Promise<void>;
  mobileServiceContent?: Partial<Record<string, ReactNode>>;
}) {
  const base = useId();
  const { value: service, onChange, interacted } = useTabs("flights");
  const [today, setToday] = useState<string>();
  const [status, setStatus] = useState<Status>("idle");
  const [resets, setResets] = useState(0);
  const [mobileFormOpen, setMobileFormOpen] = useState(false);
  const activeService = ALL_SERVICES.find((item) => item.id === service);

  // local date (not UTC) so "today" is right in every time zone; set after mount to avoid hydration mismatch
  useEffect(() => {
    const d = new Date();
    setToday(new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10));
  }, []);

  useEffect(() => {
    if (!mobileFormOpen || window.matchMedia("(min-width: 1024px)").matches) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [mobileFormOpen]);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries()) as EnquiryPayload;
    setStatus("sending");
    try {
      await onSubmit({ service, ...data });
      form.reset();
      setResets((n) => n + 1); // remounts the service fields so their state clears too
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  }

  const openServiceForm = (id: string) => {
    setStatus("idle");
    onChange(id);
    setMobileFormOpen(true);
  };

  return (
    <section aria-label="Enquiry" className="relative -mt-[136px] flex min-h-[624px] items-center overflow-hidden pb-[104px] pt-28 sm:-mt-[144px] sm:pb-32">
      <picture className="absolute inset-0" aria-hidden="true">
        <source media="(max-width: 767px)" srcSet={cloudinaryPublicImageUrl("/airfare-canyon-background-mobile.jpg")} />
        <img src={cloudinaryPublicImageUrl("/airfare-canyon-background.jpg")} alt="Airfare Travel scenic journey background" className="size-full object-cover" />
      </picture>
      <h1 className="sr-only">AirFare Travel Info</h1>

      <button
        type="button"
        onClick={() => window.dispatchEvent(new Event("open-travel-offers"))}
        aria-label="Open travel offers"
        className="fixed right-0 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-center gap-2 rounded-l-2xl bg-gradient-to-b from-[#102f67] to-brand px-3 py-4 text-white shadow-xl transition-all hover:px-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand lg:flex"
      >
        <Plane className="size-5" aria-hidden="true" />
        <span className="text-sm font-bold tracking-wide" style={{ writingMode: "vertical-rl" }}>Travel Offers</span>
      </button>

      <div className={`relative top-12 mx-auto w-full max-w-6xl self-start px-4 sm:top-16 sm:self-auto sm:px-6 lg:px-10 ${mobileFormOpen ? "z-[70] lg:z-10" : "z-10"}`}>
        <div className="mb-4 rounded-3xl border border-white/60 bg-slate-50/95 p-3 shadow-xl shadow-slate-950/15 backdrop-blur lg:hidden">
          <div className="grid grid-cols-4 gap-2">
            {MOBILE_SERVICES.slice(0, 4).map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                aria-pressed={mobileFormOpen && service === id}
                onClick={() => openServiceForm(id)}
                className={`flex min-h-24 min-w-0 flex-col items-center justify-center gap-2 rounded-2xl border px-1.5 py-3 text-center transition ${
                  mobileFormOpen && service === id
                    ? "border-brand bg-blue-50 text-brand shadow-sm"
                    : "border-white bg-white text-ink shadow-sm hover:border-blue-200"
                }`}
              >
                {Icon && <Icon className="size-8 shrink-0 text-brand" aria-hidden="true" />}
                <span className="text-[11px] font-bold leading-tight">
                  {id === "holidays" ? "Holiday Packages" : label}
                </span>
              </button>
            ))}
          </div>
          <div className="mt-3 rounded-2xl bg-white p-3">
            <p className="mb-2 px-1 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">More services</p>
            <div className="grid grid-cols-4 gap-1">
              {[...MOBILE_SERVICES.slice(4), ...MOBILE_EXTRA_SERVICES].map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={mobileFormOpen && service === id}
                  onClick={() => openServiceForm(id)}
                  className={`flex min-h-20 min-w-0 flex-col items-center justify-center gap-1 rounded-xl px-1 py-2 text-center transition ${
                    mobileFormOpen && service === id
                      ? "bg-blue-50 text-brand"
                      : "text-slate-600 hover:bg-slate-50 hover:text-brand"
                  }`}
                >
                  {Icon && <Icon className="size-7 shrink-0 text-brand" aria-hidden="true" />}
                  <span className="text-[10px] leading-tight">{label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className={`${mobileFormOpen ? "fixed inset-0 z-[70] min-h-[100dvh] overflow-x-hidden overflow-y-auto overscroll-contain bg-white" : "hidden"} lg:static lg:z-auto lg:block lg:min-h-0 lg:overflow-visible lg:bg-transparent`}>
          <div className="min-h-[100dvh] rounded-none bg-white shadow-none lg:min-h-0 lg:rounded-2xl lg:shadow-2xl lg:shadow-black/20">
            <div className="sticky top-0 z-20 flex items-center gap-3 border-b border-slate-200 bg-white px-4 py-4 lg:hidden">
              <button
                type="button"
                onClick={() => setMobileFormOpen(false)}
                aria-label="Back to services"
                className="flex size-10 shrink-0 items-center justify-center rounded-full text-ink transition hover:bg-slate-100"
              >
                <ArrowLeft className="size-6" aria-hidden="true" />
              </button>
              <div className="min-w-0">
                <h2 className="whitespace-nowrap text-[clamp(0.7rem,3.8vw,0.875rem)] font-bold leading-tight text-ink">
                  {service === "flights" ? "Book Domestic & International Flights" : service === "hotels" ? "Hotels & Homestays" : `${activeService?.label} enquiry`}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  {service === "flights" ? "Choose your route and travel dates" : service === "hotels" ? "India or International" : "Tell us what you need"}
                </p>
              </div>
            </div>
            <div className="hidden lg:block">
              <SectionTabs
                variant="underline"
                tabs={SERVICES}
                value={service}
                onChange={(id) => {
                  setStatus("idle");
                  onChange(id);
                }}
                idBase={base}
                label="Enquiry type"
                className="px-3 sm:px-6"
              />
            </div>
          <form onSubmit={handleSubmit} aria-label="Travel enquiry" className="px-4 pb-8 pt-5 sm:px-6 sm:pt-6 lg:pb-3">
            <TabPanel key={`${service}-${resets}`} idBase={base} tabId={service} animate={interacted}>
              {service === "flights" && <FlightsFields today={today} />}
              {service === "hotels" && <HotelsFields today={today} />}
              {service === "holidays" && <HolidaysFields today={today} />}
              {service === "bus" && <BusFields today={today} />}
              {!["flights", "hotels", "holidays", "bus"].includes(service) && <OtherServiceFields service={service} today={today} />}
            </TabPanel>

            <div className={`mt-6 border-t border-slate-200 pt-5 ${GRID} lg:pt-6`}>
              <p className="col-span-full text-xs font-bold uppercase tracking-wide text-slate-500 lg:hidden">Contact details</p>
              <Field label="Your name" className="lg:col-span-3">
                <input name="name" required autoComplete="name" placeholder="Full name" className={CONTROL} />
              </Field>
              <Field label="Phone" className="lg:col-span-3">
                <input
                  name="phone"
                  type="tel"
                  inputMode="tel"
                  required
                  autoComplete="tel"
                  placeholder="Mobile number"
                  pattern="(?:\+|[0-9]|\s|\(|\)|-){7,18}"
                  title="Enter a valid phone number"
                  className={CONTROL}
                />
              </Field>
              <Field label="Email (optional)" className="lg:col-span-3">
                <input name="email" type="email" autoComplete="email" placeholder="name@example.com" className={CONTROL} />
              </Field>
              <div className="flex items-end lg:col-span-3">
                <button
                  type="submit"
                  disabled={status === "sending"}
                  className="inline-flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sky-400 to-blue-600 px-6 text-sm font-bold uppercase tracking-wide text-white shadow-md shadow-blue-900/15 transition hover:from-sky-500 hover:to-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-wait disabled:opacity-60 lg:h-12 lg:rounded-lg lg:bg-brand lg:bg-none lg:text-xs lg:shadow-black/10 lg:hover:bg-brand-dark lg:hover:shadow-lg"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  {status === "sending" ? "Sending…" : "Get Quote"}
                </button>
              </div>
            </div>

            <p role="status" aria-live="polite" className="mt-3 min-h-5 text-sm font-medium text-ink">
              {status === "sent" && "Thank you! Your enquiry has been sent."}
              {status === "error" && "Sorry, we couldn't send your enquiry. Please try again."}
            </p>
          </form>
          {mobileFormOpen && mobileServiceContent?.[service] && (
            <div className="lg:hidden">{mobileServiceContent[service]}</div>
          )}
          </div>
        </div>
      </div>
    </section>
  );
}

export default HeroBanner;
