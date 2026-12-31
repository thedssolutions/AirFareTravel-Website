import Link from "next/link";
import { buildFragmentUrl } from "@/lib/url-query";
import { BusSearchForm } from "@/components/forms/SearchForms";
import PageHero from "@/components/ui/PageHero";
import SearchCard from "@/components/ui/SearchCard";
import SectionHeading from "@/components/ui/SectionHeading";
import CTASection from "@/components/ui/CTASection";
import { BUS_ROUTES } from "@/lib/content";
import { getPublishedPage } from "@/lib/public-content";
import { pageMeta } from "@/lib/seo";
import PublishedPageSections from "@/components/ui/PublishedPageSections";

const DEFAULT_DESCRIPTION = "Search intercity bus travel across India and get booking assistance from Airfare Travel.";

export async function generateMetadata() {
  const page = await getPublishedPage("online-bus-ticket-booking");
  return pageMeta(
    page?.seoTitle || "online bus ticket booking",
    page?.seoDescription || DEFAULT_DESCRIPTION,
    "/online-bus-ticket-booking",
  );
}

export default async function BusPage() {
  const managedPage = await getPublishedPage("online-bus-ticket-booking");
  if (managedPage) {
    return (
      <>
        <PageHero
          eyebrow="Bus"
          title={managedPage.bannerTitle || managedPage.title}
          subtitle={managedPage.bannerSubtitle || managedPage.description}
          crumbs={[{ label: "Bus" }]}
          backgroundImage={managedPage.bannerImageUrl || "/Bus.png"}
          textPosition="center"
          textTone="light"
          contentWidth="narrow"
        >
          <SearchCard><BusSearchForm /></SearchCard>
        </PageHero>
        <PublishedPageSections sections={managedPage.sections} />
      </>
    );
  }

  return (
    <>
      <PageHero eyebrow="Bus" title="Intercity bus travel" subtitle="Enter your route and date and we will help you with bus options." crumbs={[{ label: "Bus" }]} backgroundImage="/Bus.png" textPosition="center" textTone="light" contentWidth="narrow" singleLineTitle>
        <SearchCard><BusSearchForm /></SearchCard>
      </PageHero>
      <section className="section">
        <div className="container-x">
          <SectionHeading eyebrow="Popular routes" title="Routes travellers ask about" subtitle="Select a route to send an enquiry." />
          <ul className="mobile-card-slider mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {BUS_ROUTES.map((r) => (
              <li key={r.slug}>
                <Link href={buildFragmentUrl("/form-page", { service: "Bus", destination: r.name })} className="card card-hover block p-5">
                  <span className="font-semibold">{r.name}</span>
                  <span className="mt-1 block text-sm text-slate-600">{r.blurb}</span>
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
