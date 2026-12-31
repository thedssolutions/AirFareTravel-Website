import QuoteEnquiry from "@/components/forms/QuoteEnquiry";
import { pageMetaForPath } from "@/lib/seo";

export async function generateMetadata() {
  return pageMetaForPath(
    "Get a Travel Quote",
    "Share your destination and trip requirements for a personalised travel quote from Airfare Travel.",
    "/get-a-quote",
  );
}

export default function GetAQuotePage() {
  return <QuoteEnquiry />;
}
