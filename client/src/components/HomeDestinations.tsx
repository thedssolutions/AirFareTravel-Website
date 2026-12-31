import Link from "next/link";
import Image from "next/image";
import { HOTEL_DESTINATIONS } from "@/lib/content";
import SectionHeading from "@/components/ui/SectionHeading";
import { cloudinaryPublicImageUrl } from "@/lib/cloudinary-images";
import { buildFragmentUrl } from "@/lib/url-query";

const RECOMMENDED_IMAGES: Record<string, string> = {
  dubai: "/dubai.jpg",
  singapore: "/singapore.jpg",
  bali: "/bali.jpg",
  tokyo: "/tokyo.jpg",
  london: "/london.jpg",
  maldives: "/maldives.jpg",
  goa: "/goa.jpg",
  manali: "/manali.jpg",
};

export default function HomeDestinations() {
  const picks = HOTEL_DESTINATIONS.filter((d) => ["dubai", "singapore", "bali", "tokyo", "london", "maldives", "goa", "manali"].includes(d.slug));
  return (
    <section className="section bg-slate-50">
      <div className="container-x">
        <SectionHeading eyebrow="Explore" title="Recommended Destinations" subtitle="Pick a destination to see holiday ideas, or enquire about hotels." />
        <ul className="mobile-card-slider mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {picks.map((d) => (
            <li key={d.slug}>
              <Link
                href={buildFragmentUrl("/cheap-holiday-deals", { q: d.name })}
                className="group relative block aspect-[1.68/1] overflow-hidden rounded-2xl bg-slate-900 text-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl"
              >
                <Image
                  src={cloudinaryPublicImageUrl(RECOMMENDED_IMAGES[d.slug] ?? "/holiday.jpg")}
                  alt={`${d.name}, ${d.country} recommended destination`}
                  fill
                  sizes="(min-width: 640px) 25vw, 50vw"
                  unoptimized
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <span className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/10 to-transparent" />
                <span className="absolute inset-x-0 bottom-0 p-4 text-left sm:p-5">
                  <span className="block text-xl font-bold sm:text-2xl">{d.name}</span>
                  <span className="mt-1 block text-sm font-medium text-white/90">{d.country}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
