import EnquiryForm from "@/components/forms/EnquiryForm";
import PageHero from "@/components/ui/PageHero";
import SectionHeading from "@/components/ui/SectionHeading";
import { whatsappLink } from "@/lib/config";
import { FOOTER, SITE } from "@/lib/data";
import { pageMetaForPath } from "@/lib/seo";

export async function generateMetadata() {
  return pageMetaForPath("Contact Us", "Contact Airfare Travel by phone, email or the enquiry form. 24/7 customer support for bookings and travel assistance.", "/contact-us");
}

function Block({ b }: { b: typeof FOOTER.registered }) {
  return (
    <div className="card p-6">
      <h3 className="font-semibold">{b.title}</h3>
      <address className="mt-2 text-sm not-italic text-slate-600">{b.address}</address>
      <ul className="mt-3 space-y-1 text-sm">
        {b.phones.map((p) => <li key={p.href}><a href={p.href} className="font-medium text-brand hover:underline">{p.label}</a></li>)}
        <li><a href={`mailto:${b.email}`} className="font-medium text-brand hover:underline">{b.email}</a></li>
      </ul>
    </div>
  );
}

export default function ContactPage() {
  const wa = whatsappLink();
  const mapSrc = `https://maps.google.com/maps?q=${encodeURIComponent(FOOTER.branch.address)}&output=embed`;
  return (
    <>
      <PageHero eyebrow="Contact" title="We're here to help" subtitle="24/7 customer support for bookings, changes and travel enquiries." crumbs={[{ label: "Contact Us" }]} />
      <section className="section">
        <div className="container-x grid gap-10 lg:grid-cols-2">
          <div className="space-y-5">
            <SectionHeading align="left" title="Get in touch" />
            <div className="grid gap-5 sm:grid-cols-2"><Block b={FOOTER.registered} /><Block b={FOOTER.branch} /></div>
            <div className="card p-6 text-sm">
              <h3 className="font-semibold">Customer support</h3>
              <p className="mt-1 text-slate-600">Available 24/7.</p>
              <ul className="mt-3 space-y-1">
                <li><a href={SITE.phoneIntlHref} className="font-medium text-brand hover:underline">{SITE.phoneIntl} (International)</a></li>
                <li><a href={SITE.phoneDomesticHref} className="font-medium text-brand hover:underline">{SITE.phoneDomestic} (Domestic)</a></li>
                <li><a href={`mailto:${SITE.email}`} className="font-medium text-brand hover:underline">{SITE.email}</a></li>
              </ul>
              <div className="mt-4 flex flex-wrap gap-2">
                {wa && <a href={wa} target="_blank" rel="noopener noreferrer" className="btn-accent">Chat on WhatsApp</a>}
                {FOOTER.social.map((s) => <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" className="btn-outline">{s.label}</a>)}
              </div>
            </div>
          </div>

          <div className="card p-5 sm:p-8">
            <h2 className="mb-4 text-xl font-bold">Send us a message</h2>
            <EnquiryForm
              type="contact"
              subject="Website contact enquiry"
              fields={[
                { name: "name", label: "Name", required: true },
                { name: "phone", label: "Phone", type: "tel", required: true },
                { name: "email", label: "Email", type: "email", required: true, full: true },
                { name: "subject", label: "Subject", full: true },
                { name: "message", label: "Message", type: "textarea", required: true },
              ]}
              submitLabel="Send Message"
            />
          </div>
        </div>
      </section>

      <section className="pb-12 sm:pb-16">
        <div className="container-x">
          <h2 className="mb-4 text-xl font-bold">Find our branch office</h2>
          <iframe title="Map of Airfare Travel branch office, Mohali" src={mapSrc} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="h-80 w-full rounded-2xl border-0" />
        </div>
      </section>
    </>
  );
}
