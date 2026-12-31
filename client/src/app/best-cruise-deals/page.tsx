import { CruiseSearchForm } from "@/components/forms/SearchForms";
import PageHero from "@/components/ui/PageHero";
import SearchCard from "@/components/ui/SearchCard";
import { CruiseLandingContent } from "@/components/ServiceLandingContent";
import { pageMetaForPath } from "@/lib/seo";

export async function generateMetadata() {
  return pageMetaForPath("best cruise deals", "Explore international and domestic cruise destinations and cruise lines. Send your preferences and Airfare Travel will check current sailings.", "/best-cruise-deals");
}

export default function CruisePage() {
  return (
    <>
      <PageHero eyebrow="Cruise" title={<>Set sail on your{" "}<span className="block">next cruise</span></>} subtitle="Choose a destination, date and cruise line. We check current sailings and prices for you." crumbs={[{ label: "Cruise" }]} backgroundImage="/Cruise.png" textPosition="right" contentWidth="medium">
        <SearchCard><CruiseSearchForm /></SearchCard>
      </PageHero>
      <CruiseLandingContent />
    </>
  );
}
