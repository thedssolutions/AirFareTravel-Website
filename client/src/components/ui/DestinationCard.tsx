import Link from "next/link";
import type { Destination } from "@/lib/content";
import { buildFragmentUrl } from "@/lib/url-query";
import MediaBox from "./MediaBox";

export default function DestinationCard({ item, service, icon = "📍", primary }: { item: Destination; service: string; icon?: string; primary?: { label: string; href: string } }) {
  const enquire = buildFragmentUrl("/form-page", { service, destination: item.name });
  return (
    <article className="card card-hover flex h-full flex-col overflow-hidden">
      <MediaBox alt={item.name} label={item.tag ?? item.region} icon={icon} className="h-32" />
      <div className="flex flex-1 flex-col p-4">
        <h3 className="text-lg font-semibold">{item.name}</h3>
        <p className="text-xs text-slate-500">{item.country}</p>
        <p className="mt-2 flex-1 text-sm text-slate-600">{item.blurb}</p>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <Link href={primary?.href ?? "/cheap-holiday-deals"} className="btn-outline px-3">{primary?.label ?? "View Details"}</Link>
          <Link href={enquire} className="btn-primary px-3">Book Now</Link>
        </div>
      </div>
    </article>
  );
}
