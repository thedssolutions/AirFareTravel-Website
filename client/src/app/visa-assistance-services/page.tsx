import PageHero from "@/components/ui/PageHero";
import { VisaLandingContent } from "@/components/ServiceLandingContent";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta("visa assistance services", "Get guidance on visa requirements and application support for popular destinations. Airfare Travel does not guarantee visa approval.", "/visa-assistance-services");

export default function VisaPage() {
  return (
    <>
      <PageHero eyebrow="Visa" title="Visa assistance for your trip" subtitle="Tell us your plans and we will guide you on requirements and the application process." crumbs={[{ label: "Visa" }]} backgroundImage="/Visa.png" textPosition="center" contentWidth="narrow" />
      <VisaLandingContent />
    </>
  );
}
