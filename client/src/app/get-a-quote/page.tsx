import { redirect } from "next/navigation";
import EnquiryForm from "@/components/forms/EnquiryForm";
import PageHero from "@/components/ui/PageHero";
import { destinationTabs } from "@/data/home-content";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta(
  "Get a Travel Quote",
  "Share your destination and trip requirements for a personalised travel quote from Airfare Travel.",
  "/get-a-quote",
);

type QuotePageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function GetAQuotePage({ searchParams }: QuotePageProps) {
  const params = await searchParams;
  const destinationValue = typeof params.destination === "string" ? params.destination : "";
  const destinationMatch = destinationTabs
    .flatMap((tab) => tab.items)
    .find((destination) => destination.name.toLowerCase() === destinationValue.trim().toLowerCase());

  if (destinationMatch) {
    redirect(`/destinations/${destinationMatch.slug}`);
  }

  const from = typeof params.from === "string" ? params.from : "";
  const to = typeof params.to === "string" ? params.to : "";
  const routeContext: [string, string][] = from && to ? [["From", from], ["To", to]] : [];

  return (
    <>
      <PageHero
        compact
        eyebrow="Personalised travel planning"
        title="Get a travel quote"
        subtitle="Tell us your destination, dates and traveller count. Our team will share suitable options."
      />
      <section className="section">
        <div className="container-x max-w-2xl">
          <div className="card p-5 sm:p-8">
            <EnquiryForm
              type="quote-request"
              subject={from && to ? `Flight quote: ${from} to ${to}` : "Travel quote request"}
              submitLabel="Get quote"
              context={routeContext}
              fields={[
                { name: "name", label: "Name", required: true, full: true },
                { name: "phone", label: "Phone", type: "tel", required: true, full: true },
                { name: "email", label: "Email", type: "email", full: true },
                { name: "destination", label: "Destination", defaultValue: destinationValue, required: true, full: true },
                { name: "travelDate", label: "Preferred travel date", type: "date", full: true },
                { name: "travellers", label: "Travellers", type: "number", defaultValue: "2", full: true },
                { name: "notes", label: "Trip details", type: "textarea", full: true },
              ]}
            />
          </div>
        </div>
      </section>
    </>
  );
}
