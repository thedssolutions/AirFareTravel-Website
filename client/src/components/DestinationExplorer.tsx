"use client";

import { useMemo, useState } from "react";
import type { Destination } from "@/lib/content";
import DestinationCard from "@/components/ui/DestinationCard";
import { EmptyState } from "@/components/ui/states";
import { buildFragmentUrl } from "@/lib/url-query";

export default function DestinationExplorer({
  items,
  service,
  icon,
  groups = ["All", "International", "Domestic"],
  noun = "destinations",
}: {
  items: Destination[];
  service: string;
  icon?: string;
  groups?: string[];
  noun?: string;
}) {
  const [q, setQ] = useState("");
  const [group, setGroup] = useState("All");
  const [sort, setSort] = useState("default");

  const list = useMemo(() => {
    const n = q.trim().toLowerCase();
    const out = items.filter((d) => (group === "All" || d.region === group) && (!n || `${d.name} ${d.country} ${d.blurb}`.toLowerCase().includes(n)));
    if (sort === "az") out.sort((a, b) => a.name.localeCompare(b.name));
    if (sort === "za") out.sort((a, b) => b.name.localeCompare(a.name));
    return out;
  }, [items, q, group, sort]);

  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-3">
        <div>
          <label htmlFor={`${service}-q`} className="label">Search {noun}</label>
          <input id={`${service}-q`} type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Type a name" className="input" />
        </div>
        <div>
          <label htmlFor={`${service}-g`} className="label">Filter</label>
          <select id={`${service}-g`} value={group} onChange={(e) => setGroup(e.target.value)} className="input">
            {groups.map((g) => <option key={g}>{g}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor={`${service}-s`} className="label">Sort</label>
          <select id={`${service}-s`} value={sort} onChange={(e) => setSort(e.target.value)} className="input">
            <option value="default">Default</option><option value="az">A–Z</option><option value="za">Z–A</option>
          </select>
        </div>
      </div>
      {list.length === 0 ? (
        <div className="mt-6"><EmptyState title={`No ${noun} found`} action={{ label: "Clear filters", onClick: () => { setQ(""); setGroup("All"); setSort("default"); } }} /></div>
      ) : (
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {list.map((d) => <DestinationCard key={d.slug} item={d} service={service} icon={icon} primary={{ label: "Holiday ideas", href: buildFragmentUrl("/cheap-holiday-deals", { q: d.name.split(" ")[0] }) }} />)}
        </div>
      )}
    </div>
  );
}
