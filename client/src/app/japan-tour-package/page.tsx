import Link from "next/link";
import PackageCard from "@/components/ui/PackageCard";
import PageHero from "@/components/ui/PageHero";
import SectionHeading from "@/components/ui/SectionHeading";
import FAQSection from "@/components/ui/FAQSection";
import CTASection from "@/components/ui/CTASection";
import BenefitGrid from "@/components/ui/BenefitGrid";
import { JAPAN_FAQS, JAPAN_PACKAGES, PACKAGES } from "@/lib/content";
import { pageMeta } from "@/lib/seo";
import { buildFragmentUrl } from "@/lib/url-query";

export const metadata = pageMeta("Japan Tour Packages", "Explore Tokyo, Kyoto, Osaka, Mount Fuji, Hokkaido and Okinawa with Airfare Travel. Enquire for tailored Japan tour packages from India and the USA.", "/japan-tour-package");

const GUIDE = [
  { place: "Tokyo", items: ["Senso-ji Temple", "Shibuya Crossing", "Meiji Shrine"], slug: "tokyo-tour-package" },
  { place: "Kyoto", items: ["Fushimi Inari Shrine", "Kinkaku-ji", "Arashiyama Bamboo Grove"], slug: "kyoto-tour-package" },
  { place: "Osaka", items: ["Osaka Castle", "Dotonbori", "Day trip to Nara"], slug: "osaka-tour-package" },
  { place: "Mount Fuji", items: ["Lake Kawaguchiko", "Chureito Pagoda", "Hakone"], slug: "mount-fuji-tour-package" },
  { place: "Hokkaido", items: ["Sapporo", "Otaru canal", "Seasonal landscapes"], slug: "hokkaido-tour-package" },
  { place: "Okinawa", items: ["Churaumi Aquarium", "Kerama Islands", "Beaches"], slug: "okinawa-tour-package" },
];

export default function JapanPage() {
  const main = PACKAGES.find((p) => p.slug === "japan-tour-package");
  const regional = JAPAN_PACKAGES.filter((p) => p.slug !== "japan-tour-package");
  return (
    <>
      <PageHero eyebrow="Japan" title="Japan tour packages" subtitle="Temples and neon cities, mountain views and island beaches. Let us plan your Japan trip from India or the USA." crumbs={[{ label: "Holidays", href: "/cheap-holiday-deals" }, { label: "Japan Tour Package" }]}>
        <div className="flex flex-wrap gap-3">
          <Link href="/cheap-holiday-deals/japan-tour-package#enquire" className="btn-accent">Enquire about Japan</Link>
          <a href="#destinations" className="btn-outline-light">Explore destinations</a>
        </div>
      </PageHero>

      <section className="section">
        <div className="container-x grid gap-6 md:grid-cols-2">
          {[
            { t: "Travelling from India", d: "We can arrange flights from major Indian airports and a land programme in Japan. Tell us your city and dates." },
            { t: "Travelling from the USA", d: "Planning from the USA? We can plan your flights, itinerary and stays. Entry requirements vary by nationality, so we help you check the current rules." },
          ].map((c) => (
            <div key={c.t} className="card p-6">
              <h2 className="text-xl font-bold">{c.t}</h2>
              <p className="mt-2 text-slate-600">{c.d}</p>
              <Link href={buildFragmentUrl("/visa-assistance-services", { destination: "Japan" })} className="mt-4 inline-block text-sm font-semibold text-brand">Visa guidance for Japan →</Link>
            </div>
          ))}
        </div>
      </section>

      <section className="section bg-slate-50" id="destinations">
        <div className="container-x">
          <SectionHeading eyebrow="Destinations" title="Where to go in Japan" subtitle="Popular attractions in each region. Choose one or combine several." />
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {GUIDE.map((g) => (
              <div key={g.place} className="card p-6">
                <h3 className="text-xl font-bold">{g.place}</h3>
                <ul className="mt-3 space-y-1.5 text-sm text-slate-600">{g.items.map((i) => <li key={i}>• {i}</li>)}</ul>
                <Link href={`/cheap-holiday-deals/${g.slug}`} className="mt-4 inline-block text-sm font-semibold text-brand">View package →</Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container-x">
          <SectionHeading eyebrow="Packages" title="Featured Japan tour packages" />
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {main && <PackageCard pkg={main} />}
            {regional.map((p) => <PackageCard key={p.slug} pkg={p} />)}
          </div>
        </div>
      </section>

      <section className="section bg-slate-50">
        <div className="container-x">
          <SectionHeading eyebrow="Compare" title="Package comparison" subtitle="A quick guide to what each region is best known for." />
          <div className="mt-8 overflow-x-auto rounded-2xl border border-slate-200 bg-white">
            <table className="w-full min-w-[34rem] text-left text-sm">
              <thead className="bg-slate-100"><tr><th className="p-3">Package</th><th className="p-3">Best for</th><th className="p-3">Highlights</th><th className="p-3" /></tr></thead>
              <tbody>
                {JAPAN_PACKAGES.map((p) => (
                  <tr key={p.slug} className="border-t border-slate-100">
                    <th scope="row" className="p-3 font-semibold">{p.title}</th>
                    <td className="p-3">{p.categories.join(", ")}</td>
                    <td className="p-3">{p.highlights.slice(0, 2).join("; ")}</td>
                    <td className="p-3"><Link href={`/cheap-holiday-deals/${p.slug}`} className="font-semibold text-brand">Details</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <BenefitGrid />
      <FAQSection faqs={JAPAN_FAQS} tint />
      <CTASection service="Holidays" title="Ready to plan your Japan trip?" text="Share your dates and interests and we will prepare a tailored plan." />
    </>
  );
}
