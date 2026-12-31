import Link from "next/link";
import SectionHeading from "@/components/ui/SectionHeading";
import BenefitGrid from "@/components/ui/BenefitGrid";
import FAQSection from "@/components/ui/FAQSection";
import CTASection from "@/components/ui/CTASection";
import { FLIGHT_FAQS, FLIGHT_ROUTES } from "@/lib/content";
import type { PublishedManagedPage } from "@/lib/public-content";
import PublishedPageSections from "@/components/ui/PublishedPageSections";
import { buildFragmentUrl } from "@/lib/url-query";
import { cloudinaryPublicImageUrl } from "@/lib/cloudinary-images";

export default function FlightLandingContent({ page }: { page: PublishedManagedPage | null }) {
  if (page) return <PublishedPageSections sections={page.sections} />;

  return (
    <>
      <section className="section">
        <div className="container-x grid gap-6 md:grid-cols-2">
          {[
            { t: "Domestic flights", d: "Travelling within India? Share your route and dates and we will help you find suitable flights.", q: "Domestic flight" },
            { t: "International flights", d: "From the USA to India, across Europe or Asia: we assist with international itineraries and long-haul trips.", q: "International flight" },
          ].map((card) => (
            <div key={card.t} className="card p-6">
              <h2 className="text-xl font-bold">{card.t}</h2>
              <p className="mt-2 text-slate-600">{card.d}</p>
              <Link href={buildFragmentUrl("/form-page", { service: "Flights", destination: card.q })} className="btn-primary mt-4">Enquire now</Link>
            </div>
          ))}
        </div>
      </section>

      <section
        className="relative isolate overflow-hidden py-12 sm:py-16"
        style={{
          backgroundImage: `linear-gradient(rgba(248, 250, 252, 0.76), rgba(248, 250, 252, 0.76)), url("${cloudinaryPublicImageUrl("/global-travel-adventure-collage.png")}")`,
          backgroundPosition: "center",
          backgroundSize: "cover",
        }}
      >
        <div className="container-x">
          <SectionHeading eyebrow="Popular routes" title="Routes travellers ask us about" subtitle="Select a route to send an enquiry. Fares are provided on request." />
          <ul className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {FLIGHT_ROUTES.map((route) => (
              <li key={route}>
                <Link
                  href={buildFragmentUrl("/form-page", { service: "Flights", destination: route })}
                  className="card card-hover flex min-h-12 items-center justify-center whitespace-nowrap px-3 py-3 text-center text-sm font-semibold"
                >
                  {route}
                </Link>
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
