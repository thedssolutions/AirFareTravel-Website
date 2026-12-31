import PageHero from "@/components/ui/PageHero";
import { HolidayLandingContent } from "@/components/ServiceLandingContent";
import { pageMetaForPath } from "@/lib/seo";

export async function generateMetadata() {
  return pageMetaForPath("cheap holiday deals", "Browse international and domestic holiday packages: adventure, family, honeymoon and more. Enquire with Airfare Travel for a tailored plan.", "/cheap-holiday-deals");
}

export default function HolidaysPage() {
  return (
    <>
      <PageHero eyebrow="Holidays" title="Holiday packages for every traveller" subtitle="International and domestic tours, from family breaks to honeymoons. Enquire for dates and pricing." crumbs={[{ label: "Holidays" }]} backgroundImage="/holiday.jpg" textPosition="right" verticalTextPosition="top" />
      <HolidayLandingContent />
    </>
  );
}
