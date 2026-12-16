import LegalPage from "@/components/ui/LegalPage";
import { LEGAL } from "@/lib/content";
import { pageMeta } from "@/lib/seo";

const doc = LEGAL["cancellation-and-refunds"];
export const metadata = pageMeta(doc.title, `${doc.title} for Airfare Travel.`, "/cancellation-and-refunds");

export default function Page() {
  return <LegalPage doc={doc} />;
}
