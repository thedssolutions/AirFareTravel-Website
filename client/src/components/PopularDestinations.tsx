"use client";

import { useId } from "react";
import Image from "next/image";
import Link from "next/link";
import { MapPin } from "lucide-react";
import { destinationTabs, type DestinationTab } from "@/data/home-content";
import { ScrollRow } from "./ScrollRow";
import { SectionShell } from "./SectionShell";
import { SectionTabs, TabPanel, useTabs } from "./SectionTabs";
import { cloudinaryPublicImageUrl } from "@/lib/cloudinary-images";

export function PopularDestinations({ tabs = destinationTabs }: { tabs?: DestinationTab[] }) {
  const base = useId();
  const { value, onChange, interacted } = useTabs(tabs[0].id);
  const active = tabs.find((t) => t.id === value) ?? tabs[0];

  return (
    <SectionShell
      id={`${base}-heading`}
      title="Popular Destinations"
      subtitle="Explore memorable escapes across India, Asia, Europe and the Middle East, with travel plans tailored to you."
      tabs={
        <SectionTabs
          tabs={tabs}
          value={active.id}
          onChange={onChange}
          idBase={base}
          label="Destination regions"
          wrapOnMobile
        />
      }
    >
      <TabPanel key={active.id} idBase={base} tabId={active.id} animate={interacted}>
        <ScrollRow resetKey={active.id} label={`${active.label} destinations`}>
          {active.items.map((d) => (
            <li
              key={d.slug}
              className="shrink-0 basis-[70%] snap-start sm:basis-[calc(50%_-_10px)] lg:basis-[calc(25%_-_15px)]"
            >
              <Link
                href={`/destinations/${d.slug}`}
                className="group relative block aspect-[3/4] overflow-hidden rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              >
                <Image
                  src={cloudinaryPublicImageUrl(d.image)}
                  alt={`${d.name}, ${d.country} travel destination`}
                  fill
                  sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 70vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <span className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                <span className="absolute inset-x-0 bottom-0 p-5 text-white">
                  <span className="block text-xl font-bold">{d.name}</span>
                  <span className="mt-1 flex items-center gap-1.5 text-sm text-white/90">
                    <MapPin className="h-4 w-4" aria-hidden="true" />
                    {d.country}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ScrollRow>
      </TabPanel>
    </SectionShell>
  );
}

export default PopularDestinations;
