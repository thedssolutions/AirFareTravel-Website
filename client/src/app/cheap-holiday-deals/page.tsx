import PackagesExplorer from "@/components/PackagesExplorer";
import PageHero from "@/components/ui/PageHero";
import SectionHeading from "@/components/ui/SectionHeading";
import FAQSection from "@/components/ui/FAQSection";
import CTASection from "@/components/ui/CTASection";
import { PACKAGES, PACKAGE_FAQS } from "@/lib/content";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta("cheap holiday deals", "Browse international and domestic holiday packages: adventure, family, honeymoon and more. Enquire with Airfare Travel for a tailored plan.", "/cheap-holiday-deals");

export default function HolidaysPage() {
  return (
    <>
      <PageHero eyebrow="Holidays" title="Holiday packages for every traveller" subtitle="International and domestic tours, from family breaks to honeymoons. Enquire for dates and pricing." crumbs={[{ label: "Holidays" }]} backgroundImage="/holiday.jpg" textPosition="right" verticalTextPosition="top" />
      <section className="section">
        <div className="container-x">
          <SectionHeading align="left" eyebrow="Packages" title="Find your next holiday" />
          <div className="mt-6"><PackagesExplorer packages={PACKAGES} /></div>
        </div>
      </section>
      <FAQSection faqs={PACKAGE_FAQS} tint />
      <CTASection service="Holidays" title="Can't find what you're looking for?" text="Tell us your ideal trip and we will design a custom plan." />
    </>
  );
}
