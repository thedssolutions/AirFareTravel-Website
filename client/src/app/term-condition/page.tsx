import LegalPage from "@/components/ui/LegalPage";
import { LEGAL } from "@/lib/content";
import { pageMeta } from "@/lib/seo";

const doc = LEGAL["term-condition"];
export const metadata = pageMeta(doc.title, `${doc.title} for Airfare Travel.`, "/term-condition");

export default function Page() {
  return <LegalPage doc={doc} />;
}
