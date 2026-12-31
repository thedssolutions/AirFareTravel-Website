"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import EnquiryForm from "./EnquiryForm";
import PageHero from "@/components/ui/PageHero";
import { destinationTabs } from "@/data/home-content";
import { decodeQueryValue } from "@/lib/url-query";

type QuoteValues = {
  from: string;
  to: string;
  destination: string;
};

const EMPTY_VALUES: QuoteValues = { from: "", to: "", destination: "" };

function readQuoteValues(): QuoteValues {
  const fragment = new URLSearchParams(window.location.hash.slice(1));
  const query = new URLSearchParams(window.location.search);
  return {
    from: decodeQueryValue(fragment.get("from") ?? query.get("from")),
    to: decodeQueryValue(fragment.get("to") ?? query.get("to")),
    destination: decodeQueryValue(fragment.get("destination") ?? query.get("destination")),
  };
}

export default function QuoteEnquiry() {
  const router = useRouter();
  const [values, setValues] = useState(EMPTY_VALUES);

  useEffect(() => {
    const updateValues = () => setValues(readQuoteValues());
    updateValues();
    window.addEventListener("hashchange", updateValues);
    return () => window.removeEventListener("hashchange", updateValues);
  }, []);

  const destinationSlug = useMemo(() => {
    const match = destinationTabs
      .flatMap((tab) => tab.items)
      .find((destination) => destination.name.toLowerCase() === values.destination.trim().toLowerCase());
    return match?.slug;
  }, [values.destination]);

  useEffect(() => {
    if (destinationSlug) router.replace(`/destinations/${destinationSlug}`);
  }, [destinationSlug, router]);

  const routeContext: [string, string][] = values.from && values.to
    ? [["From", values.from], ["To", values.to]]
    : [];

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
              key={`${values.from}-${values.to}-${values.destination}`}
              type="quote-request"
              subject={values.from && values.to ? `Flight quote: ${values.from} to ${values.to}` : "Travel quote request"}
              submitLabel="Get quote"
              context={routeContext}
              fields={[
                { name: "name", label: "Name", required: true, full: true },
                { name: "phone", label: "Phone", type: "tel", required: true, full: true },
                { name: "email", label: "Email", type: "email", full: true },
                { name: "destination", label: "Destination", defaultValue: values.destination, required: true, full: true },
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
