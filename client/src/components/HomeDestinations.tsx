import Link from "next/link";
import { HOTEL_DESTINATIONS } from "@/lib/content";
import SectionHeading from "@/components/ui/SectionHeading";

export default function HomeDestinations() {
  const picks = HOTEL_DESTINATIONS.filter((d) => ["dubai", "singapore", "bali", "tokyo", "london", "maldives", "goa", "manali"].includes(d.slug));
  return (
    <section className="section bg-slate-50">
      <div className="container-x">
        <SectionHeading eyebrow="Explore" title="Recommended Destinations" subtitle="Pick a destination to see holiday ideas, or enquire about hotels." />
        <ul className="mobile-card-slider mt-10 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {picks.map((d) => (
            <li key={d.slug}>
              <Link href={`/holidays?q=${encodeURIComponent(d.name)}`} className="card card-hover block p-5 text-center">
                <span className="block text-lg font-semibold">{d.name}</span>
                <span className="text-xs text-slate-500">{d.country}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
