"use client";

/**
 * HeroBanner – full-width image with NO text on it, and the customer enquiry form on top.
 * Tabs: Flights / Hotels / Holidays. Each submits an enquiry (quote request) through
 * `submitEnquiry` (see src/lib/submit-enquiry.ts) – nothing is booked or priced here.
 * Colours: brand / brand-dark / ink tokens + slate neutrals only.
 */

import { useEffect, useId, useState, type FormEvent, type ReactNode } from "react";
import Image from "next/image";
import { ArrowLeftRight, Hotel, Luggage, Plane, Send, Bus, Ship, CarFront, Stamp, Coins } from "lucide-react";
import { submitEnquiry, type EnquiryPayload } from "@/lib/submit-enquiry";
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

function FlightsFields({ today }: { today?: string }) {
  const [trip, setTrip] = useState<"oneway" | "round">("round");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [departure, setDeparture] = useState("");

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <div role="radiogroup" aria-label="Trip type" className="flex gap-6">
          {(
            [
              ["round", "Round trip"],
              ["oneway", "One way"],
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
        <label className="flex items-center gap-2 text-sm font-medium text-slate-600">
          Class
          <select name="cabin" defaultValue="Economy" className="h-10 rounded-lg border border-slate-300 bg-white px-2 text-sm text-ink focus:border-brand focus:outline-2 focus:outline-brand">
            <option>Economy</option>
            <option>Premium Economy</option>
            <option>Business</option>
            <option>First</option>
          </select>
        </label>
      </div>

      <div className={`mt-4 ${GRID}`}>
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
            className="absolute -right-[26px] top-[28px] z-10 hidden h-9 w-9 items-center justify-center rounded-full border border-slate-300 bg-white text-brand shadow-sm transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand lg:flex"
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
      </div>
    </>
  );
}

function HotelsFields({ today }: { today?: string }) {
  const [checkIn, setCheckIn] = useState("");
  return (
    <div className={GRID}>
      <Field label="Destination" className="lg:col-span-4">
        <input name="destination" required placeholder="City or hotel name" autoComplete="off" className={CONTROL} />
      </Field>
      <Field label="Check-in" className="lg:col-span-2">
        <input type="date" name="checkIn" required min={today} value={checkIn} onChange={(e) => setCheckIn(e.target.value)} className={CONTROL} />
      </Field>
      <Field label="Check-out" className="lg:col-span-2">
        <input type="date" name="checkOut" required min={checkIn || today} className={CONTROL} />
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

function OtherServiceFields({ service, today }: { service: string; today?: string }) {
  const label = SERVICES.find((item) => item.id === service)?.label ?? service;
  const destinationLabel = service === "cruise" ? "Cruise destination" : service === "forex" ? "Currency / destination" : service === "bus" ? "From – To" : "Destination";
  return <div className={GRID}>
    <Field label={destinationLabel} className="lg:col-span-4"><input name="destination" required placeholder={service === "bus" ? "City of departure and arrival" : `Where do you need ${label.toLowerCase()} service?`} className={CONTROL} /></Field>
    <Field label={service === "forex" ? "Currency needed" : "Travel date"} className="lg:col-span-3"><input name="travelDate" type={service === "forex" ? "text" : "date"} min={today} placeholder={service === "forex" ? "e.g. USD" : undefined} className={CONTROL} /></Field>
    <Field label="Travellers / quantity" className="lg:col-span-2"><select name="travellers" defaultValue="1" className={CONTROL}>{COUNT(10, "Traveller", "Travellers")}</select></Field>
    <Field label="Additional details" className="lg:col-span-3"><input name="details" placeholder="Tell us what you need" className={CONTROL} /></Field>
  </div>;
}

type Status = "idle" | "sending" | "sent" | "error";

export function HeroBanner({
  onSubmit = submitEnquiry,
  image = "/images/home/hero.svg",
}: {
  /** override to send the enquiry somewhere else */
  onSubmit?: (payload: EnquiryPayload) => Promise<void>;
  image?: string;
}) {
  const base = useId();
  const { value: service, onChange, interacted } = useTabs("flights");
  const [today, setToday] = useState<string>();
  const [status, setStatus] = useState<Status>("idle");
  const [resets, setResets] = useState(0);
  const [background, setBackground] = useState(0);
  const backgrounds = ["/images/home/hero.svg", "/images/home/destinations/dubai.svg", "/images/home/destinations/bali.svg"];

  useEffect(() => {
    const timer = window.setInterval(() => setBackground((index) => (index + 1) % backgrounds.length), 5000);
    return () => window.clearInterval(timer);
  }, []);

  // local date (not UTC) so "today" is right in every time zone; set after mount to avoid hydration mismatch
  useEffect(() => {
    const d = new Date();
    setToday(new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10));
  }, []);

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

  return (
    <section aria-label="Enquiry" className="relative -mt-[136px] flex min-h-[624px] items-center overflow-hidden bg-cover bg-center pb-[104px] pt-28 transition-[background-image] duration-700 sm:-mt-[144px] sm:pb-32" style={{ backgroundImage: `linear-gradient(90deg,rgba(4,24,56,.3),rgba(4,24,56,.06)),url('${backgrounds[background]}')` }}>
      {/* the banner image carries no text */}
      {image !== "/images/home/hero.svg" && <Image src={image} alt="" fill priority sizes="100vw" className="object-cover object-center" />}
      <h1 className="sr-only">AirFare Travel Info</h1>

      <div className="relative z-10 mx-auto w-full max-w-6xl translate-y-14 px-4 sm:translate-y-16 sm:px-6 lg:px-10">
        <div className="rounded-2xl bg-white shadow-2xl shadow-black/20">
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

          <form onSubmit={handleSubmit} aria-label="Travel enquiry" className="px-5 pb-3 pt-5 sm:px-6 sm:pt-6">
            <TabPanel key={`${service}-${resets}`} idBase={base} tabId={service} animate={interacted}>
              {service === "flights" && <FlightsFields today={today} />}
              {service === "hotels" && <HotelsFields today={today} />}
              {service === "holidays" && <HolidaysFields today={today} />}
              {!["flights", "hotels", "holidays"].includes(service) && <OtherServiceFields service={service} today={today} />}
            </TabPanel>

            <div className={`mt-6 border-t border-slate-200 pt-6 ${GRID}`}>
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
                  pattern="[0-9+\(\)\-\s]{7,18}"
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
                  className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-brand px-6 text-xs font-bold uppercase tracking-wide text-white shadow-md shadow-black/10 transition hover:bg-brand-dark hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-wait disabled:opacity-60"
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
        </div>
      </div>
    </section>
  );
}

export default HeroBanner;
