import LegalPage from "@/components/ui/LegalPage";
import { LEGAL } from "@/lib/content";
import { pageMetaForPath } from "@/lib/seo";

const doc = LEGAL["privacy-policy"];
export async function generateMetadata() {
  return pageMetaForPath(doc.title, doc.summary, "/privacy-policy");
}

export default function Page() {
  return <LegalPage doc={doc} />;
}
