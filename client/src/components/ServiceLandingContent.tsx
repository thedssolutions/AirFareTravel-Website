import Link from "next/link";
import DestinationExplorer from "@/components/DestinationExplorer";
import PackagesExplorer from "@/components/PackagesExplorer";
import BenefitGrid from "@/components/ui/BenefitGrid";
import CTASection from "@/components/ui/CTASection";
import FAQSection from "@/components/ui/FAQSection";
import MediaBox from "@/components/ui/MediaBox";
import PublishedPageSections from "@/components/ui/PublishedPageSections";
import SectionHeading from "@/components/ui/SectionHeading";
import {
  BUS_ROUTES,
  CAB_CATEGORIES,
  CAB_FAQS,
  CAB_SERVICES,
  CRUISE_DESTINATIONS,
  CRUISE_FAQS,
  CRUISE_LINES,
  HOTEL_DESTINATIONS,
  HOTEL_FAQS,
  PACKAGES,
  PACKAGE_FAQS,
  VISA_CATEGORIES,
  VISA_DESTINATIONS,
  VISA_FAQS,
  VISA_STEPS,
} from "@/lib/content";
import type { PublishedManagedPage } from "@/lib/public-content";
import { buildFragmentUrl } from "@/lib/url-query";

type ManagedPageProps = { page: PublishedManagedPage | null };

export function HotelLandingContent({ page }: ManagedPageProps) {
  if (page) return <PublishedPageSections sections={page.sections} />;

  return (
    <>
      <section className="section">
        <div className="container-x">
          <SectionHeading eyebrow="Destinations" title="Popular hotel destinations" subtitle="Filter by domestic or international and enquire for the destination you like." />
          <div className="mt-8"><DestinationExplorer items={HOTEL_DESTINATIONS} service="Hotels" icon="🏨" noun="destinations" /></div>
        </div>
      </section>
      <FAQSection faqs={HOTEL_FAQS} tint />
      <CTASection service="Hotels" title="Looking for a specific hotel?" text="Tell us the property or area and we will check availability." />
    </>
  );
}

export function HolidayLandingContent() {
  return (
    <>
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

export function BusLandingContent({ page }: ManagedPageProps) {
  if (page) return <PublishedPageSections sections={page.sections} />;

  return (
    <>
      <section className="section">
        <div className="container-x">
          <SectionHeading eyebrow="Popular routes" title="Routes travellers ask about" subtitle="Select a route to send an enquiry." />
          <ul className="mobile-card-slider mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {BUS_ROUTES.map((route) => (
              <li key={route.slug}>
                <Link href={buildFragmentUrl("/form-page", { service: "Bus", destination: route.name })} className="card card-hover block p-5">
                  <span className="font-semibold">{route.name}</span>
                  <span className="mt-1 block text-sm text-slate-600">{route.blurb}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section className="section bg-slate-50">
        <div className="container-x max-w-3xl">
          <SectionHeading title="Travel information" />
          <ul className="mt-6 space-y-3 text-slate-700">
            <li>• Carry a valid photo ID for every passenger.</li>
            <li>• Reach the boarding point ahead of the departure time shared with you.</li>
            <li>• Operators, timings and fares vary by route and date; we confirm these before you book.</li>
          </ul>
        </div>
      </section>
      <CTASection service="Bus" title="Need booking assistance?" text="Call or send an enquiry and we will help you with your bus journey." />
    </>
  );
}

export function CruiseLandingContent() {
  return (
    <>
      <section className="section">
        <div className="container-x">
          <SectionHeading eyebrow="Destinations" title="Popular cruise destinations" subtitle="International and domestic routes. Schedules and availability are shared on request." />
          <div className="mt-8"><DestinationExplorer items={CRUISE_DESTINATIONS} service="Cruise" icon="🚢" noun="cruise destinations" /></div>
        </div>
      </section>
      <section className="section bg-slate-50">
        <div className="container-x">
          <SectionHeading title="Cruise lines we can help with" />
          <ul className="mt-8 flex flex-wrap justify-center gap-3">{CRUISE_LINES.map((line) => <li key={line} className="card px-4 py-2 text-sm font-semibold">{line}</li>)}</ul>
        </div>
      </section>
      <FAQSection faqs={CRUISE_FAQS} />
      <CTASection service="Cruise" title="Plan your cruise with us" text="Tell us your dates and group size and we will take it from there." />
    </>
  );
}

export function CabLandingContent() {
  return (
    <>
      <section className="section">
        <div className="container-x">
          <SectionHeading eyebrow="Services" title="Cab services" />
          <div className="mobile-card-slider mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {CAB_SERVICES.map((service) => (
              <div key={service.name} className="card p-6"><h3 className="font-semibold">{service.name}</h3><p className="mt-2 text-sm text-slate-600">{service.note}</p></div>
            ))}
          </div>
        </div>
      </section>
      <section className="section bg-slate-50">
        <div className="container-x">
          <SectionHeading eyebrow="Vehicles" title="Vehicle categories" subtitle="Price is provided on request, based on route and timing." />
          <div className="mobile-card-slider mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {CAB_CATEGORIES.map((category) => (
              <article key={category.name} className="card card-hover overflow-hidden">
                <MediaBox alt={category.name} icon="🚖" className="h-28" />
                <div className="p-4">
                  <h3 className="font-semibold">{category.name}</h3>
                  <p className="mt-1 text-sm text-slate-600">{category.note}</p>
                  <Link href={buildFragmentUrl("/form-page", { service: "Cabs", destination: category.name })} className="btn-primary mt-4 w-full">Enquire Now</Link>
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

export function VisaLandingContent() {
  return (
    <>
      <section className="section">
        <div className="container-x">
          <SectionHeading align="left" eyebrow="How we help" title="Guidance at every step" />
          <p className="mt-3 text-slate-600">Visa rules differ by nationality and destination and can change. We help you understand the current requirements and prepare your application. Decisions are made only by the issuing authority, and we cannot guarantee approval.</p>
          <h3 className="mt-6 font-semibold">Visa categories</h3>
          <ul className="mt-2 flex flex-wrap gap-2">{VISA_CATEGORIES.map((category) => <li key={category} className="rounded-full bg-slate-100 px-3 py-1 text-sm">{category}</li>)}</ul>
          <h3 className="mt-6 font-semibold">Popular destinations</h3>
          <ul className="mt-2 flex flex-wrap gap-2">{VISA_DESTINATIONS.filter((destination) => destination !== "Other").map((destination) => <li key={destination} className="rounded-full border border-slate-200 px-3 py-1 text-sm">{destination}</li>)}</ul>
        </div>
      </section>
      <section className="section bg-slate-50">
        <div className="container-x">
          <SectionHeading eyebrow="Process" title="Visa assistance process" />
          <ol className="mobile-card-slider mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {VISA_STEPS.map((step, index) => (
              <li key={step.title} className="card p-6">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand font-bold text-white">{index + 1}</span>
                <h3 className="mt-4 font-semibold">{step.title}</h3>
                <p className="mt-2 text-sm text-slate-600">{step.text}</p>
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
