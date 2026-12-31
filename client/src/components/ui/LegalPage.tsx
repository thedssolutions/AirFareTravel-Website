import type { LegalDoc } from "@/lib/content";
import Link from "next/link";
import PageHero from "./PageHero";

export default function LegalPage({ doc }: { doc: LegalDoc }) {
  return (
    <>
      <PageHero compact eyebrow="Legal information" title={doc.title} subtitle={doc.summary} crumbs={[{ label: doc.title }]} />
      <section className="section bg-slate-50">
        <div className="container-x max-w-4xl">
          <article className="space-y-4">
            {doc.sections.map((section, index) => (
              <section key={section.heading} id={`legal-section-${index + 1}`} aria-labelledby={`legal-heading-${index + 1}`} className="scroll-mt-28 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
                <div className="flex items-start gap-4">
                  <span aria-hidden="true" className="flex size-9 shrink-0 items-center justify-center rounded-full bg-blue-50 text-sm font-bold text-brand">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div className="min-w-0">
                    <h2 id={`legal-heading-${index + 1}`} className="text-lg font-bold text-slate-900 sm:text-xl">{section.heading}</h2>
                    <div className="mt-3 space-y-3 text-sm leading-7 text-slate-700 sm:text-base">
                      {section.paragraphs.map((paragraph, paragraphIndex) => <p key={paragraphIndex}>{paragraph}</p>)}
                    </div>
                  </div>
                </div>
              </section>
            ))}
          </article>

          <aside className="mt-8 rounded-2xl bg-brand-dark p-6 text-white sm:flex sm:items-center sm:justify-between sm:gap-6 sm:p-8">
            <div>
              <h2 className="text-xl font-bold">Need help with a travel request?</h2>
              <p className="mt-2 text-sm leading-relaxed text-blue-100">Contact our team for booking questions or privacy requests.</p>
            </div>
            <Link href="/contact-us" className="btn-accent mt-5 shrink-0 sm:mt-0">Contact Us</Link>
          </aside>
        </div>
      </section>
    </>
  );
}
