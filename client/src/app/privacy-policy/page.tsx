import LegalPage from "@/components/ui/LegalPage";
import { LEGAL } from "@/lib/content";
import { pageMeta } from "@/lib/seo";

const doc = LEGAL["privacy-policy"];
export const metadata = pageMeta(doc.title, `${doc.title} for Airfare Travel.`, "/privacy-policy");

export default function Page() {
  return <LegalPage doc={doc} />;
}
