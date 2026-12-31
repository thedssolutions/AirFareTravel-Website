import Link from "next/link";
import FlightSearchForm from "@/components/forms/FlightSearchForm";
import PageHero from "@/components/ui/PageHero";
import SearchCard from "@/components/ui/SearchCard";
import SectionHeading from "@/components/ui/SectionHeading";
import BenefitGrid from "@/components/ui/BenefitGrid";
import FAQSection from "@/components/ui/FAQSection";
import CTASection from "@/components/ui/CTASection";
import { FLIGHT_FAQS, FLIGHT_ROUTES } from "@/lib/content";
import { getPublishedPage } from "@/lib/public-content";
import { pageMeta } from "@/lib/seo";
import PublishedPageSections from "@/components/ui/PublishedPageSections";
import { buildFragmentUrl } from "@/lib/url-query";

const DEFAULT_DESCRIPTION = "Search domestic and international flights and get personalised booking assistance from Airfare Travel's travel experts.";

export async function generateMetadata() {
  const page = await getPublishedPage("flight-tickets-booking");
  return pageMeta(
    page?.seoTitle || "flight tickets booking",
    page?.seoDescription || DEFAULT_DESCRIPTION,
    "/flight-tickets-booking",
  );
}

export default async function FlightsPage() {
  const managedPage = await getPublishedPage("flight-tickets-booking");
  if (managedPage) {
    return (
      <>
        <PageHero
          eyebrow="Flights"
          title={managedPage.bannerTitle || managedPage.title}
          subtitle={managedPage.bannerSubtitle || managedPage.description}
          crumbs={[{ label: "Flights" }]}
          backgroundImage={managedPage.bannerImageUrl || "/global-travel-adventure-collage.png"}
          textPosition="center"
          contentWidth="narrow"
        >
          <SearchCard><FlightSearchForm /></SearchCard>
        </PageHero>
        <PublishedPageSections sections={managedPage.sections} />
      </>
    );
  }

  return (
    <>
      <PageHero eyebrow="Flights" title="Flight Tickets Booking" subtitle="Tell us where and when you want to fly and our experts will get back to you with options." crumbs={[{ label: "Flights" }]} backgroundImage="/global-travel-adventure-collage.png" textPosition="center" verticalTextPosition="bottom" contentWidth="narrow" heroVariant="flight">
        <SearchCard><FlightSearchForm /></SearchCard>
      </PageHero>

      <section className="section">
        <div className="container-x grid gap-6 md:grid-cols-2">
          {[
            { t: "Domestic flights", d: "Travelling within India? Share your route and dates and we will help you find suitable flights.", q: "Domestic flight" },
            { t: "International flights", d: "From the USA to India, across Europe or Asia: we assist with international itineraries and long-haul trips.", q: "International flight" },
          ].map((c) => (
            <div key={c.t} className="card p-6">
              <h2 className="text-xl font-bold">{c.t}</h2>
              <p className="mt-2 text-slate-600">{c.d}</p>
              <Link href={buildFragmentUrl("/form-page", { service: "Flights", destination: c.q })} className="btn-primary mt-4">Enquire now</Link>
            </div>
          ))}
        </div>
      </section>

      <section className="section bg-slate-50">
        <div className="container-x">
          <SectionHeading eyebrow="Popular routes" title="Routes travellers ask us about" subtitle="Select a route to send an enquiry. Fares are provided on request." />
          <ul className="mobile-card-slider mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {FLIGHT_ROUTES.map((r) => (
              <li key={r}>
                <Link href={buildFragmentUrl("/form-page", { service: "Flights", destination: r })} className="card card-hover block px-4 py-3 text-center text-sm font-semibold">{r}</Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <BenefitGrid title="Booking benefits" />
      <FAQSection faqs={FLIGHT_FAQS} tint />
      <CTASection title="Need help with your booking?" text="Our team is available 24/7 for bookings, changes and cancellations." service="Flights" />
    </>
  );
}
