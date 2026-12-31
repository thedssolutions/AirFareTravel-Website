import { HotelSearchForm } from "@/components/forms/SearchForms";
import PageHero from "@/components/ui/PageHero";
import SearchCard from "@/components/ui/SearchCard";
import { getPublishedPage } from "@/lib/public-content";
import { pageMetaForPath } from "@/lib/seo";
import { HotelLandingContent } from "@/components/ServiceLandingContent";

const DEFAULT_DESCRIPTION = "Find hotels in popular domestic and international destinations. Send your stay details and Airfare Travel will share options.";

export async function generateMetadata() {
  const page = await getPublishedPage("cheap-hotel-deals");
  return pageMetaForPath(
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
        <HotelLandingContent page={managedPage} />
      </>
    );
  }

  return (
    <>
      <PageHero eyebrow="Hotels" title="Find the right stay" subtitle="Share your destination and dates. We reply with hotel options and prices." crumbs={[{ label: "Hotels" }]} backgroundImage="/Hotel.png" textPosition="center">
        <SearchCard><HotelSearchForm /></SearchCard>
      </PageHero>
      <HotelLandingContent page={null} />
    </>
  );
}
