"use client";

import { useId } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { storyTabs, type StoryTab } from "@/data/home-content";
import { cloudinaryPublicImageUrl } from "@/lib/cloudinary-images";
import { SectionShell } from "./SectionShell";
import { SectionTabs, TabPanel, useTabs } from "./SectionTabs";

export function TravelStories({ tabs = storyTabs }: { tabs?: StoryTab[] }) {
  const base = useId();
  const { value, onChange, interacted } = useTabs(tabs[0].id);
  const active = tabs.find((t) => t.id === value) ?? tabs[0];

  return (
    <SectionShell
      id={`${base}-heading`}
      title="Travel Stories"
      subtitle="Helpful ideas for planning flights, holidays and travel documents, from the Airfare Travel team."
      tabs={
        <SectionTabs tabs={tabs} value={active.id} onChange={onChange} idBase={base} label="Story categories" wrapOnMobile />
      }
    >
      <TabPanel key={active.id} idBase={base} tabId={active.id} animate={interacted}>
        <ul aria-label={active.label} className="mobile-card-slider grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {active.items.map((s) => (
            <li key={s.slug}>
              <article className="group h-full overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:shadow-lg">
                <Link
                  href={s.href}
                  className="block h-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                >
                  <span className="relative block aspect-[16/10] overflow-hidden">
                    <Image
                      src={cloudinaryPublicImageUrl(s.image)}
                      alt={s.title}
                      fill
                      sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                      unoptimized
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </span>
                  <span className="block p-5">
                    <span className="inline-block rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-brand">
                      {s.category}
                    </span>
                    <h3 className="mt-3 line-clamp-2 text-lg font-bold text-ink">{s.title}</h3>
                    <span className="mt-2 line-clamp-3 block text-sm text-slate-600">{s.excerpt}</span>
                    <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand transition-colors group-hover:text-brand-dark">
                      Read story
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                    </span>
                  </span>
                </Link>
              </article>
            </li>
          ))}
        </ul>
        <div className="mt-8 text-center">
          <Link
            href="/blogs"
            className="inline-flex items-center justify-center rounded-lg border border-slate-300 px-6 py-3 text-xs font-bold uppercase tracking-wide text-ink transition-colors hover:border-brand hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            View all stories
          </Link>
        </div>
      </TabPanel>
    </SectionShell>
  );
}

export default TravelStories;
