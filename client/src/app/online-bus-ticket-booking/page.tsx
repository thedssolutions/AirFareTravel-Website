import { BusSearchForm } from "@/components/forms/SearchForms";
import PageHero from "@/components/ui/PageHero";
import SearchCard from "@/components/ui/SearchCard";
import { getPublishedPage } from "@/lib/public-content";
import { pageMetaForPath } from "@/lib/seo";
import { BusLandingContent } from "@/components/ServiceLandingContent";

const DEFAULT_DESCRIPTION = "Search intercity bus travel across India and get booking assistance from Airfare Travel.";

export async function generateMetadata() {
  const page = await getPublishedPage("online-bus-ticket-booking");
  return pageMetaForPath(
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
        <BusLandingContent page={managedPage} />
      </>
    );
  }

  return (
    <>
      <PageHero eyebrow="Bus" title="Intercity bus travel" subtitle="Enter your route and date and we will help you with bus options." crumbs={[{ label: "Bus" }]} backgroundImage="/Bus.png" textPosition="center" textTone="light" contentWidth="narrow" singleLineTitle>
        <SearchCard><BusSearchForm /></SearchCard>
      </PageHero>
      <BusLandingContent page={null} />
    </>
  );
}
