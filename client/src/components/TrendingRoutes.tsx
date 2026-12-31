"use client";

import { useId } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronRight } from "lucide-react";
import { routeTabs, type RouteTab } from "@/data/home-content";
import { cloudinaryPublicImageUrl } from "@/lib/cloudinary-images";
import { buildFragmentUrl } from "@/lib/url-query";
import { SectionShell } from "./SectionShell";
import { SectionTabs, TabPanel, useTabs } from "./SectionTabs";

export function TrendingRoutes({ tabs = routeTabs }: { tabs?: RouteTab[] }) {
  const base = useId();
  const { value, onChange, interacted } = useTabs(tabs[0].id);
  const active = tabs.find((t) => t.id === value) ?? tabs[0];

  return (
    <SectionShell
      id={`${base}-heading`}
      title="Trending Routes With Cheap Prices"
      subtitle="Compare popular domestic and international journeys and ask our travel team for a fare that fits your plans."
      muted
      tabs={
        <SectionTabs tabs={tabs} value={active.id} onChange={onChange} idBase={base} label="Route types" />
      }
    >
      <TabPanel key={active.id} idBase={base} tabId={active.id} animate={interacted}>
        <ul aria-label={`${active.label} routes`} className="mobile-card-slider grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {active.items.map((r) => (
            <li key={`${r.from}-${r.to}`}>
              <Link
                href={buildFragmentUrl("/get-a-quote", { from: r.from, to: r.to })}
                className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-3 transition hover:border-brand hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              >
                <span className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl">
                  <Image src={cloudinaryPublicImageUrl(r.image)} alt={`${r.from} to ${r.to} flight route`} fill sizes="64px" className="object-cover" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-x-1.5 font-bold leading-snug text-ink">
                    <span>{r.from}</span>
                    <ArrowRight className="h-4 w-4 shrink-0 text-brand" aria-label="to" />
                    <span>{r.to}</span>
                  </span>
                  <span className="mt-1 flex items-center gap-1 text-sm">
                    {r.fromPrice ? (
                      <>
                        <span className="text-slate-500">From</span>
                        <span className="font-bold text-brand">₹{r.fromPrice.toLocaleString("en-IN")}</span>
                      </>
                    ) : (
                      <span className="font-semibold text-brand">Get best fare</span>
                    )}
                    <ChevronRight
                      className="h-4 w-4 shrink-0 text-brand transition-transform group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </TabPanel>
    </SectionShell>
  );
}

export default TrendingRoutes;
