import Link from "next/link";
import { notFound } from "next/navigation";
import EnquiryForm from "@/components/forms/EnquiryForm";
import MediaBox from "@/components/ui/MediaBox";
import PackageCard from "@/components/ui/PackageCard";
import PageHero from "@/components/ui/PageHero";
import SectionHeading from "@/components/ui/SectionHeading";
import { PACKAGES, getPackage } from "@/lib/content";
import { pageMetaForPath } from "@/lib/seo";

export function generateStaticParams() {
  return PACKAGES.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = getPackage(slug);
  return p ? pageMetaForPath(p.title, p.summary, `/cheap-holiday-deals/${p.slug}`) : {};
}

const list = (items: string[]) => (
  <ul className="mt-3 space-y-2">{items.map((i) => <li key={i} className="flex gap-2 text-sm"><span className="text-brand" aria-hidden>✓</span>{i}</li>)}</ul>
);

export default async function PackagePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const pkg = getPackage(slug);
  if (!pkg) notFound();
  const related = PACKAGES.filter((p) => p.slug !== pkg.slug && (p.japan === pkg.japan || p.region === pkg.region)).slice(0, 3);

  return (
    <>
      <PageHero compact eyebrow={pkg.region} title={pkg.title} subtitle={pkg.destination} crumbs={[{ label: "Holidays", href: "/cheap-holiday-deals" }, { label: pkg.title }]} />
      <section className="section">
        <div className="container-x grid gap-10 lg:grid-cols-[1.6fr_1fr]">
          <div className="space-y-10">
            <MediaBox src={pkg.image} alt={`${pkg.title} – ${pkg.destination}`} icon={pkg.japan ? "🗾" : "🌍"} className="h-64 rounded-2xl sm:h-80" />
            <div>
              <h2 className="text-2xl font-bold">Overview</h2>
              <p className="mt-3 text-slate-700">{pkg.summary}</p>
              <dl className="mt-4 grid grid-cols-2 gap-4 text-sm sm:grid-cols-3">
                <div><dt className="text-slate-500">Destination</dt><dd className="font-semibold">{pkg.destination}</dd></div>
                <div><dt className="text-slate-500">Duration</dt><dd className="font-semibold">{pkg.duration ?? "Flexible: tell us your dates"}</dd></div>
                <div><dt className="text-slate-500">Type</dt><dd className="font-semibold">{pkg.region}</dd></div>
              </dl>
            </div>
            <div>
              <h2 className="text-2xl font-bold">Tour highlights</h2>
              {list(pkg.highlights)}
            </div>
            {pkg.itinerary && (
              <div>
                <h2 className="text-2xl font-bold">Day-wise itinerary</h2>
                <ol className="mt-4 space-y-4 border-l-2 border-brand/30 pl-5">
                  {pkg.itinerary.map((d) => (
                    <li key={d.day}><p className="text-xs font-semibold uppercase tracking-wider text-brand">{d.day}</p><h3 className="font-semibold">{d.title}</h3><p className="text-sm text-slate-600">{d.text}</p></li>
                  ))}
                </ol>
              </div>
            )}
            {pkg.inclusions && <div><h2 className="text-2xl font-bold">Inclusions</h2>{list(pkg.inclusions)}</div>}
            {pkg.exclusions && <div><h2 className="text-2xl font-bold">Exclusions</h2>{list(pkg.exclusions)}</div>}
            {pkg.accommodation && <div><h2 className="text-2xl font-bold">Accommodation</h2><p className="mt-3 text-slate-700">{pkg.accommodation}</p></div>}
            <div className="rounded-2xl bg-slate-50 p-6">
              <h2 className="text-xl font-bold">Important information</h2>
              {list(pkg.important ?? [
                "Detailed itinerary, inclusions and exclusions are shared when you enquire.",
                "Pricing depends on travel dates, hotels, group size and availability.",
                "Visa and entry requirements depend on your nationality. See our Visa page.",
              ])}
            </div>
          </div>

          <aside className="space-y-6 lg:sticky lg:top-32 lg:self-start">
            <div className="card p-5">
              <h2 className="text-lg font-bold">Pricing</h2>
              <p className="mt-2 text-2xl font-bold text-brand">{pkg.priceFrom ? `From ${pkg.priceFrom}` : "Price on request"}</p>
              <p className="mt-1 text-xs text-slate-500">Final cost is confirmed in writing before you book.</p>
            </div>
            <div id="enquire" className="card scroll-mt-32 p-5">
              <h2 className="mb-4 text-lg font-bold">Enquire about this package</h2>
              <EnquiryForm
                type="package-enquiry"
                subject={`Package enquiry: ${pkg.title}`}
                context={[["Package", pkg.title]]}
                fields={[
                  { name: "name", label: "Name", required: true, full: true },
                  { name: "phone", label: "Phone", type: "tel", required: true, full: true },
                  { name: "email", label: "Email", type: "email", required: true, full: true },
                  { name: "travelDate", label: "Preferred travel date", type: "date", full: true },
                  { name: "travellers", label: "Travellers", type: "number", defaultValue: "2", full: true },
                  { name: "message", label: "Message", type: "textarea" },
                ]}
              />
            </div>
          </aside>
        </div>
      </section>

      {related.length > 0 && (
        <section className="section bg-slate-50">
          <div className="container-x">
            <SectionHeading title="Related packages" />
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{related.map((p) => <PackageCard key={p.slug} pkg={p} />)}</div>
            <div className="mt-8 text-center"><Link href="/cheap-holiday-deals" className="btn-outline">Back to all packages</Link></div>
          </div>
        </section>
      )}
    </>
  );
}
