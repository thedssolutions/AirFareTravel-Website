import QuoteEnquiry from "@/components/forms/QuoteEnquiry";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta(
  "Get a Travel Quote",
  "Share your destination and trip requirements for a personalised travel quote from Airfare Travel.",
  "/get-a-quote",
);

export default function GetAQuotePage() {
  return <QuoteEnquiry />;
}
