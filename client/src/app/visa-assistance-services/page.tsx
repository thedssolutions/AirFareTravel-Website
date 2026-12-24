import VisaInquiryForm from "@/components/forms/VisaInquiryForm";
import PageHero from "@/components/ui/PageHero";
import SectionHeading from "@/components/ui/SectionHeading";
import FAQSection from "@/components/ui/FAQSection";
import CTASection from "@/components/ui/CTASection";
import BenefitGrid from "@/components/ui/BenefitGrid";
import { VISA_CATEGORIES, VISA_DESTINATIONS, VISA_FAQS, VISA_STEPS } from "@/lib/content";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta("visa assistance services", "Get guidance on visa requirements and application support for popular destinations. Airfare Travel does not guarantee visa approval.", "/visa-assistance-services");

export default function VisaPage() {
  return (
    <>
      <PageHero eyebrow="Visa" title="Visa assistance for your trip" subtitle="Tell us your plans and we will guide you on requirements and the application process." crumbs={[{ label: "Visa" }]} backgroundImage="/Visa.png" textPosition="center" contentWidth="narrow" />

      <section className="section">
        <div className="container-x grid gap-10 lg:grid-cols-[1fr_1.2fr]">
          <div>
            <SectionHeading align="left" eyebrow="How we help" title="Guidance at every step" />
            <p className="mt-3 text-slate-600">Visa rules differ by nationality and destination and can change. We help you understand the current requirements and prepare your application. Decisions are made only by the issuing authority, and we cannot guarantee approval.</p>
            <h3 className="mt-6 font-semibold">Visa categories</h3>
            <ul className="mt-2 flex flex-wrap gap-2">{VISA_CATEGORIES.map((c) => <li key={c} className="rounded-full bg-slate-100 px-3 py-1 text-sm">{c}</li>)}</ul>
            <h3 className="mt-6 font-semibold">Popular destinations</h3>
            <ul className="mt-2 flex flex-wrap gap-2">{VISA_DESTINATIONS.filter((d) => d !== "Other").map((c) => <li key={c} className="rounded-full border border-slate-200 px-3 py-1 text-sm">{c}</li>)}</ul>
          </div>
          <div id="enquire" className="card p-5 sm:p-8"><h2 className="mb-4 text-xl font-bold">Visa enquiry</h2><VisaInquiryForm /></div>
        </div>
      </section>

      <section className="section bg-slate-50">
        <div className="container-x">
          <SectionHeading eyebrow="Process" title="Visa assistance process" />
          <ol className="mobile-card-slider mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {VISA_STEPS.map((s, i) => (
              <li key={s.title} className="card p-6">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand font-bold text-white">{i + 1}</span>
                <h3 className="mt-4 font-semibold">{s.title}</h3>
                <p className="mt-2 text-sm text-slate-600">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <BenefitGrid />
      <FAQSection faqs={VISA_FAQS} tint />
      <CTASection service="Visa" title="Questions about your visa?" text="Speak to our team about your destination and documents." />
    </>
  );
}
