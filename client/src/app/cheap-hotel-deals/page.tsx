import { HotelSearchForm } from "@/components/forms/SearchForms";
import DestinationExplorer from "@/components/DestinationExplorer";
import PageHero from "@/components/ui/PageHero";
import SearchCard from "@/components/ui/SearchCard";
import SectionHeading from "@/components/ui/SectionHeading";
import FAQSection from "@/components/ui/FAQSection";
import CTASection from "@/components/ui/CTASection";
import { HOTEL_DESTINATIONS, HOTEL_FAQS } from "@/lib/content";
import { getPublishedPage } from "@/lib/public-content";
import { pageMeta } from "@/lib/seo";
import PublishedPageSections from "@/components/ui/PublishedPageSections";

const DEFAULT_DESCRIPTION = "Find hotels in popular domestic and international destinations. Send your stay details and Airfare Travel will share options.";

export async function generateMetadata() {
  const page = await getPublishedPage("cheap-hotel-deals");
  return pageMeta(
    page?.seoTitle || "cheap hotel deals",
    page?.seoDescription || DEFAULT_DESCRIPTION,
    "/cheap-hotel-deals",
  );
}

export default async function HotelsPage() {
  const managedPage = await getPublishedPage("cheap-hotel-deals");
  if (managedPage) {
    return (
      <>
        <PageHero
          eyebrow="Hotels"
          title={managedPage.bannerTitle || managedPage.title}
          subtitle={managedPage.bannerSubtitle || managedPage.description}
          crumbs={[{ label: "Hotels" }]}
          backgroundImage={managedPage.bannerImageUrl || "/Hotel.png"}
          textPosition="center"
        >
          <SearchCard><HotelSearchForm /></SearchCard>
        </PageHero>
        <PublishedPageSections sections={managedPage.sections} />
      </>
    );
  }

  return (
    <>
      <PageHero eyebrow="Hotels" title="Find the right stay" subtitle="Share your destination and dates. We reply with hotel options and prices." crumbs={[{ label: "Hotels" }]} backgroundImage="/Hotel.png" textPosition="center">
        <SearchCard><HotelSearchForm /></SearchCard>
      </PageHero>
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
