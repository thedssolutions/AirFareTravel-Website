import ServiceEnquiry from "@/components/forms/ServiceEnquiry";
import PageHero from "@/components/ui/PageHero";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta("Send an Enquiry", "Send an enquiry to Airfare Travel for flights, hotels, visas, holidays, study abroad, Umrah, passports and more.", "/form-page");

export default function FormPage() {
  return (
    <>
      <PageHero compact title="Send an enquiry" subtitle="Tell us what you need and our team will get back to you." crumbs={[{ label: "Enquiry" }]} />
      <section className="section">
        <div className="container-x max-w-2xl">
          <div className="card p-5 sm:p-8"><ServiceEnquiry /></div>
        </div>
      </section>
    </>
  );
}
