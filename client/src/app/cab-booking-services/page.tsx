import { CabSearchForm } from "@/components/forms/SearchForms";
import PageHero from "@/components/ui/PageHero";
import SearchCard from "@/components/ui/SearchCard";
import { CabLandingContent } from "@/components/ServiceLandingContent";
import { pageMetaForPath } from "@/lib/seo";

export async function generateMetadata() {
  return pageMetaForPath("cab booking services", "Airport transfers, outstation and local cab services. Share your trip details and Airfare Travel will send a quote.", "/cab-booking-services");
}

export default function CabsPage() {
  return (
    <>
      <PageHero eyebrow="Cabs" title="Cabs and airport transfers" subtitle="Tell us your pick-up, drop and date. We reply with a quote." crumbs={[{ label: "Cabs" }]} backgroundImage="/Cab.png" textPosition="right">
        <SearchCard><CabSearchForm /></SearchCard>
      </PageHero>
      <CabLandingContent />
    </>
  );
}
