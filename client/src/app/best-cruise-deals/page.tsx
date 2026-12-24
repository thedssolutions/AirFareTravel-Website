import { CruiseSearchForm } from "@/components/forms/SearchForms";
import DestinationExplorer from "@/components/DestinationExplorer";
import PageHero from "@/components/ui/PageHero";
import SearchCard from "@/components/ui/SearchCard";
import SectionHeading from "@/components/ui/SectionHeading";
import FAQSection from "@/components/ui/FAQSection";
import CTASection from "@/components/ui/CTASection";
import { CRUISE_DESTINATIONS, CRUISE_FAQS, CRUISE_LINES } from "@/lib/content";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta("best cruise deals", "Explore international and domestic cruise destinations and cruise lines. Send your preferences and Airfare Travel will check current sailings.", "/best-cruise-deals");

export default function CruisePage() {
  return (
    <>
      <PageHero eyebrow="Cruise" title={<><span className="block">Set sail on your</span><span className="block">next cruise</span></>} subtitle="Choose a destination, date and cruise line. We check current sailings and prices for you." crumbs={[{ label: "Cruise" }]} backgroundImage="/Cruise.png" textPosition="right" contentWidth="medium">
        <SearchCard><CruiseSearchForm /></SearchCard>
      </PageHero>
      <section className="section">
        <div className="container-x">
          <SectionHeading eyebrow="Destinations" title="Popular cruise destinations" subtitle="International and domestic routes. Schedules and availability are shared on request." />
          <div className="mt-8"><DestinationExplorer items={CRUISE_DESTINATIONS} service="Cruise" icon="🚢" noun="cruise destinations" /></div>
        </div>
      </section>
      <section className="section bg-slate-50">
        <div className="container-x">
          <SectionHeading title="Cruise lines we can help with" />
          <ul className="mt-8 flex flex-wrap justify-center gap-3">{CRUISE_LINES.map((l) => <li key={l} className="card px-4 py-2 text-sm font-semibold">{l}</li>)}</ul>
        </div>
      </section>
      <FAQSection faqs={CRUISE_FAQS} />
      <CTASection service="Cruise" title="Plan your cruise with us" text="Tell us your dates and group size and we will take it from there." />
    </>
  );
}
