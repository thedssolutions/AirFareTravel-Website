import Link from "next/link";
import type { TourPackage } from "@/lib/content";
import { buildFragmentUrl } from "@/lib/url-query";
import MediaBox from "./MediaBox";

export default function PackageCard({ pkg }: { pkg: TourPackage }) {
  const detailHref = pkg.catalogManaged
    ? buildFragmentUrl("/form-page", { service: "Holidays", destination: pkg.destination })
    : `/cheap-holiday-deals/${pkg.slug}`;
  return (
    <article className="card card-hover flex h-full flex-col overflow-hidden">
      <div className="relative">
        <MediaBox src={pkg.image} alt={`${pkg.title} – ${pkg.destination}`} label={pkg.region} icon={pkg.japan ? "🗾" : pkg.region === "Domestic" ? "🏞️" : "🌍"} />
        {pkg.featured && <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-ink">Featured</span>}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <p className="text-xs font-medium text-slate-500">{pkg.destination}{pkg.duration ? ` · ${pkg.duration}` : ""}</p>
        <h3 className="mt-1 text-lg font-semibold">{pkg.title}</h3>
        <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">{pkg.summary}</p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {pkg.categories.map((c) => (
            <span key={c} className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs text-slate-600">{c}</span>
          ))}
        </div>
        <p className="mt-3 text-sm font-semibold text-ink">{pkg.priceFrom ? `From ${pkg.priceFrom}` : <span className="font-medium text-slate-500">Price on request</span>}</p>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <Link href={detailHref} className="btn-outline px-3">{pkg.catalogManaged ? "Request Details" : "View Details"}</Link>
          <Link href={pkg.catalogManaged ? detailHref : `/cheap-holiday-deals/${pkg.slug}#enquire`} className="btn-primary px-3">Enquire Now</Link>
        </div>
      </div>
    </article>
  );
}
