import type { Faq } from "@/lib/content";
import SectionHeading from "./SectionHeading";

export default function FAQSection({ faqs, title = "Frequently Asked Questions", tint = false }: { faqs: Faq[]; title?: string; tint?: boolean }) {
  return (
    <section className={`section ${tint ? "bg-slate-50" : ""}`}>
      <div className="container-x max-w-6xl">
        <SectionHeading eyebrow="FAQ" title={title} />
        <div className="mt-8 space-y-3">
          {faqs.map((f) => (
            <details key={f.q} className="group card px-5 py-4 open:shadow-md">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold marker:content-none [&::-webkit-details-marker]:hidden">
                {f.q}
                <span aria-hidden className="text-xl text-brand transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
