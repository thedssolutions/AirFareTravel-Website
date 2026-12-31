import EnquiryForm from "@/components/forms/EnquiryForm";
import PageHero from "@/components/ui/PageHero";
import { pageMetaForPath } from "@/lib/seo";

export async function generateMetadata() {
  return pageMetaForPath("Forex Enquiry", "Enquire about foreign exchange services with Airfare Travel. Rates are provided on request.", "/forex");
}

export default function ForexPage() {
  return (
    <>
      <PageHero compact title="Forex services" subtitle="Enquire about currency exchange for your trip. Rates are shared by our team on request." crumbs={[{ label: "Forex" }]} />
      <section className="section">
        <div className="container-x max-w-2xl">
          <div className="card p-5 sm:p-8">
            <EnquiryForm
              type="forex-enquiry"
              subject="Forex enquiry"
              fields={[
                { name: "name", label: "Name", required: true },
                { name: "phone", label: "Phone", type: "tel", required: true },
                { name: "email", label: "Email", type: "email", required: true, full: true },
                { name: "currency", label: "Currency needed", required: true, placeholder: "e.g. USD, EUR, AED" },
                { name: "amount", label: "Approximate amount", type: "number" },
                { name: "message", label: "Message", type: "textarea" },
              ]}
            />
          </div>
        </div>
      </section>
    </>
  );
}
