import FlightSearchForm from "@/components/forms/FlightSearchForm";
import PageHero from "@/components/ui/PageHero";
import SearchCard from "@/components/ui/SearchCard";
import { getPublishedPage } from "@/lib/public-content";
import { pageMetaForPath } from "@/lib/seo";
import FlightLandingContent from "@/components/FlightLandingContent";

const DEFAULT_DESCRIPTION = "Search domestic and international flights and get personalised booking assistance from Airfare Travel's travel experts.";

export async function generateMetadata() {
  const page = await getPublishedPage("flight-tickets-booking");
  return pageMetaForPath(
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
        <FlightLandingContent page={managedPage} />
      </>
    );
  }

  return (
    <>
      <PageHero eyebrow="Flights" title="Flight Tickets Booking" subtitle="Tell us where and when you want to fly and our experts will get back to you with options." crumbs={[{ label: "Flights" }]} backgroundImage="/global-travel-adventure-collage.png" textPosition="center" verticalTextPosition="bottom" contentWidth="narrow" heroVariant="flight">
        <SearchCard><FlightSearchForm /></SearchCard>
      </PageHero>

      <FlightLandingContent page={null} />
    </>
  );
}
