import type { LegalDoc } from "@/lib/content";
import PageHero from "./PageHero";

export default function LegalPage({ doc }: { doc: LegalDoc }) {
  return (
    <>
      <PageHero compact title={doc.title} crumbs={[{ label: doc.title }]} />
      <section className="section">
        <div className="container-x max-w-3xl">
          {doc.sections.length === 0 ? (
            <div className="rounded-2xl border border-amber-300 bg-amber-50 p-6 text-sm text-amber-900">
              <p className="font-semibold">Official text not yet added.</p>
              <p className="mt-1">
                Legal wording is intentionally not rewritten or invented. Paste the approved text from the live website into
                <code className="mx-1 rounded bg-white px-1">LEGAL[&quot;{doc.slug}&quot;].sections</code> in <code className="rounded bg-white px-1">src/lib/content.ts</code> and this page will render it with numbered headings.
              </p>
              <a href={doc.liveUrl} target="_blank" rel="noopener noreferrer" className="btn-outline mt-4">View the current policy on the live site</a>
            </div>
          ) : (
            <article className="space-y-8">
              {doc.sections.map((s, i) => (
                <section key={s.heading} id={`s${i + 1}`}>
                  <h2 className="text-xl font-bold">{i + 1}. {s.heading}</h2>
                  {s.paragraphs.map((p, j) => <p key={j} className="mt-3 leading-relaxed text-slate-700">{p}</p>)}
                </section>
              ))}
            </article>
          )}
        </div>
      </section>
    </>
  );
}
