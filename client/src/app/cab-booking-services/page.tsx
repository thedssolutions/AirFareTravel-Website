import { CabSearchForm } from "@/components/forms/SearchForms";
import PageHero from "@/components/ui/PageHero";
import SearchCard from "@/components/ui/SearchCard";
import SectionHeading from "@/components/ui/SectionHeading";
import MediaBox from "@/components/ui/MediaBox";
import FAQSection from "@/components/ui/FAQSection";
import CTASection from "@/components/ui/CTASection";
import Link from "next/link";
import { buildFragmentUrl } from "@/lib/url-query";
import { CAB_CATEGORIES, CAB_FAQS, CAB_SERVICES } from "@/lib/content";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta("cab booking services", "Airport transfers, outstation and local cab services. Share your trip details and Airfare Travel will send a quote.", "/cab-booking-services");

export default function CabsPage() {
  return (
    <>
      <PageHero eyebrow="Cabs" title="Cabs and airport transfers" subtitle="Tell us your pick-up, drop and date. We reply with a quote." crumbs={[{ label: "Cabs" }]} backgroundImage="/Cab.png" textPosition="right">
        <SearchCard><CabSearchForm /></SearchCard>
      </PageHero>
      <section className="section">
        <div className="container-x">
          <SectionHeading eyebrow="Services" title="Cab services" />
          <div className="mobile-card-slider mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {CAB_SERVICES.map((s) => (
              <div key={s.name} className="card p-6"><h3 className="font-semibold">{s.name}</h3><p className="mt-2 text-sm text-slate-600">{s.note}</p></div>
            ))}
          </div>
        </div>
      </section>
      <section className="section bg-slate-50">
        <div className="container-x">
          <SectionHeading eyebrow="Vehicles" title="Vehicle categories" subtitle="Price is provided on request, based on route and timing." />
          <div className="mobile-card-slider mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {CAB_CATEGORIES.map((c) => (
              <article key={c.name} className="card card-hover overflow-hidden">
                <MediaBox alt={c.name} icon="🚖" className="h-28" />
                <div className="p-4">
                  <h3 className="font-semibold">{c.name}</h3>
                  <p className="mt-1 text-sm text-slate-600">{c.note}</p>
                  <Link href={buildFragmentUrl("/form-page", { service: "Cabs", destination: c.name })} className="btn-primary mt-4 w-full">Enquire Now</Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
      <FAQSection faqs={CAB_FAQS} />
      <CTASection service="Cabs" title="Need a ride arranged?" text="Share your flight or travel details and we will plan the transfer." />
    </>
  );
}
