"use client";

import { useRef } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { PACKAGES } from "@/lib/content";
import PackageCard from "@/components/ui/PackageCard";
import SectionHeading from "@/components/ui/SectionHeading";

export default function PopularTours() {
  const featured = PACKAGES.filter((p) => p.featured);
  const slider = useRef<HTMLDivElement>(null);

  const move = (direction: -1 | 1) => {
    const track = slider.current;
    if (!track) return;
    const card = track.querySelector<HTMLElement>("[data-tour-card]");
    track.scrollBy({ left: direction * ((card?.offsetWidth ?? 300) + 24), behavior: "smooth" });
  };

  return (
    <section className="section overflow-hidden">
      <div className="container-x">
        <div className="flex items-end justify-between gap-4">
          <SectionHeading eyebrow="Recommended" title="Our Popular Tours" subtitle="Send an enquiry and our team will tailor dates, stays and pricing for you." />
          <div className="mb-1 hidden shrink-0 gap-2 sm:flex">
            <button type="button" onClick={() => move(-1)} aria-label="Previous tours" className="flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:border-brand hover:bg-brand hover:text-white">
              <ArrowLeft size={19} />
            </button>
            <button type="button" onClick={() => move(1)} aria-label="Next tours" className="flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:border-brand hover:bg-brand hover:text-white">
              <ArrowRight size={19} />
            </button>
          </div>
        </div>
        <div ref={slider} className="mt-10 flex snap-x snap-mandatory gap-6 overflow-x-auto scroll-smooth pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" aria-label="Popular tour packages">
          {featured.map((p) => (
            <div key={p.slug} data-tour-card className="w-[82%] shrink-0 snap-start sm:w-[calc(50%_-_0.75rem)] lg:w-[calc(33.333%_-_1rem)]">
              <PackageCard pkg={p} />
            </div>
          ))}
        </div>
        <div className="mt-4 flex justify-center gap-2 sm:hidden">
          <button type="button" onClick={() => move(-1)} aria-label="Previous tours" className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm"><ArrowLeft size={18} /></button>
          <button type="button" onClick={() => move(1)} aria-label="Next tours" className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm"><ArrowRight size={18} /></button>
        </div>
        <div className="mt-8 text-center"><Link href="/cheap-holiday-deals" className="btn-outline">View all holiday packages</Link></div>
      </div>
    </section>
  );
}
