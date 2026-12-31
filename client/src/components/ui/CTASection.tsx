import Link from "next/link";
import { buildFragmentUrl } from "@/lib/url-query";
export default function CTASection({
  title = "Need help planning your trip?",
  text = "Talk to our travel experts for flights, hotels, visas, holidays and more.",
  service,
}: {
  title?: string;
  text?: string;
  service?: string;
}) {
  return (
    <section className="section">
      <div className="container-x">
        <div className="rounded-3xl bg-gradient-to-br from-brand-dark via-brand to-sky-400 px-6 py-10 text-center text-white sm:px-12">
          <h2 className="text-2xl font-bold sm:text-3xl">{title}</h2>
          <p className="mx-auto mt-3 max-w-2xl text-sky-50">{text}</p>
          <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href={service ? buildFragmentUrl("/form-page", { service }) : "/contactus"} className="btn-accent">
              Send an Enquiry
            </Link>
            <a href="tel:+918872150361" className="btn-outline-light">Call 8872150361</a>
          </div>
        </div>
      </div>
    </section>
  );
}
