"use client";

import Link from "next/link";
import { useState } from "react";
import { NAV } from "@/lib/data";
import FlightSearchForm from "./forms/FlightSearchForm";
import { BusSearchForm, CabSearchForm, CruiseSearchForm, HotelSearchForm } from "./forms/SearchForms";

function LinkPanel({ text, href, cta }: { text: string; href: string; cta: string }) {
  return (
    <div className="mt-6 flex flex-col items-start gap-3 sm:flex-row sm:items-center">
      <p className="text-sm text-slate-600">{text}</p>
      <Link href={href} className="btn-primary">{cta}</Link>
    </div>
  );
}

export default function Hero() {
  const [tab, setTab] = useState("Flights");

  return (
    <section className="relative bg-gradient-to-br from-brand-dark via-brand to-sky-400 text-white">
      <div className="container-x py-12 sm:py-20">
        <div className="max-w-2xl reveal">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-sky-100">Your next adventure</p>
          <h1 className="mt-2 text-3xl font-bold leading-tight sm:text-5xl">Book your flight @ low cost Today!</h1>
          <p className="mt-3 text-sky-50 sm:text-lg">Call our expert to grab your exclusive deals</p>
        </div>

        <div className="mt-8 rounded-2xl bg-white p-4 text-ink shadow-xl sm:mt-10 sm:p-6">
          <div role="tablist" aria-label="Services" className="-mx-1 flex gap-2 overflow-x-auto border-b border-slate-100 px-1 pb-4">
            {NAV.map((item) => (
              <button
                key={item.label}
                type="button"
                role="tab"
                aria-selected={tab === item.label}
                onClick={() => setTab(item.label)}
                className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${tab === item.label ? "bg-brand text-white" : "bg-slate-100 hover:bg-slate-200"}`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div role="tabpanel" className="mt-4">
            {tab === "Flights" && <FlightSearchForm />}
            {tab === "Hotels" && <HotelSearchForm />}
            {tab === "Bus" && <BusSearchForm />}
            {tab === "Cruise" && <CruiseSearchForm />}
            {tab === "Cabs" && <CabSearchForm />}
            {tab === "Visa" && <LinkPanel text="Tell us where you are travelling and we will guide you through the visa process." href="/visa-assistance-services" cta="Start Visa Enquiry" />}
            {tab === "Holidays" && <LinkPanel text="Browse holiday packages and send an enquiry for the one you like." href="/cheap-holiday-deals" cta="Browse Holidays" />}
          </div>
        </div>
      </div>
    </section>
  );
}
