import Link from "next/link";
import { notFound } from "next/navigation";
import EnquiryForm from "@/components/forms/EnquiryForm";
import PageHero from "@/components/ui/PageHero";
import SectionHeading from "@/components/ui/SectionHeading";
import { destinationTabs, type Destination } from "@/data/home-content";
import { cloudinaryPublicImageUrl } from "@/lib/cloudinary-images";
import { pageMetaForPath } from "@/lib/seo";

const DESTINATIONS = destinationTabs.flatMap((tab) => tab.items);

const REGION_THEME: Record<string, {
  eyebrow: string;
  accent: string;
  panel: string;
  heroPosition: string;
  highlights: string[];
  experiences: string[];
}> = {
  India: {
    eyebrow: "Incredible India",
    accent: "bg-orange-50 text-orange-800",
    panel: "bg-gradient-to-br from-orange-50 via-white to-amber-50",
    heroPosition: "center",
    highlights: ["Scenic landscapes", "Local culture", "Handpicked stays", "Flexible sightseeing"],
    experiences: ["Guided day tours", "Local cuisine", "Nature & adventure", "Heritage walks"],
  },
  Asia: {
    eyebrow: "Explore Asia",
    accent: "bg-teal-50 text-teal-800",
    panel: "bg-gradient-to-br from-teal-50 via-white to-cyan-50",
    heroPosition: "center",
    highlights: ["Island escapes", "City discoveries", "Beach stays", "Easy transfers"],
    experiences: ["Food & market tours", "Island excursions", "Water activities", "Family attractions"],
  },
  Europe: {
    eyebrow: "European Journey",
    accent: "bg-indigo-50 text-indigo-800",
    panel: "bg-gradient-to-br from-indigo-50 via-white to-slate-100",
    heroPosition: "center",
    highlights: ["Historic cities", "Art & architecture", "Scenic rail journeys", "Curated itineraries"],
    experiences: ["Museums & monuments", "Countryside escapes", "Cafes & shopping", "Day trips"],
  },
  "Middle East": {
    eyebrow: "Middle East Discovery",
    accent: "bg-amber-50 text-amber-900",
    panel: "bg-gradient-to-br from-amber-50 via-white to-yellow-50",
    heroPosition: "center",
    highlights: ["Luxury stays", "Desert experiences", "Modern landmarks", "Premium transfers"],
    experiences: ["City sightseeing", "Desert safari", "Dining experiences", "Shopping tours"],
  },
};

function regionFor(destination: Destination): string {
  return destinationTabs.find((tab) => tab.items.some((item) => item.slug === destination.slug))?.label ?? "India";
}

export function generateStaticParams() {
  return DESTINATIONS.map((destination) => ({ slug: destination.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const destination = DESTINATIONS.find((item) => item.slug === slug);
  if (!destination) return {};
  return pageMetaForPath(
    `${destination.name} Holiday Packages`,
    `Explore ${destination.name}, ${destination.country}, with flights, hotels and custom holiday plans from Airfare Travel.`,
    `/destinations/${destination.slug}`,
  );
}

export default async function DestinationPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const destination = DESTINATIONS.find((item) => item.slug === slug);
  if (!destination) notFound();

  const region = regionFor(destination);
  const theme = REGION_THEME[region];
  const related = DESTINATIONS.filter((item) => item.slug !== destination.slug && regionFor(item) === region).slice(0, 3);

  return (
    <>
      <PageHero
        compact
        eyebrow={theme.eyebrow}
        title={destination.name}
        subtitle={`Discover ${destination.name}, ${destination.country}, with a holiday planned around your dates, budget and travel style.`}
        backgroundImage={destination.image}
        backgroundPosition={theme.heroPosition}
        textPosition={region === "Europe" ? "right" : "left"}
        textTone="dark"
      />

      <section className="section">
        <div className="container-x grid gap-8 lg:grid-cols-[1.55fr_0.75fr]">
          <div className="space-y-8">
            <div className={`overflow-hidden rounded-3xl border border-slate-200 p-6 sm:p-8 ${theme.panel}`}>
              <p className="text-sm font-bold uppercase tracking-[0.16em] text-slate-500">Why visit {destination.name}</p>
              <h2 className="mt-3 text-3xl font-bold text-slate-950">{destination.name} holiday at a glance</h2>
              <p className="mt-4 max-w-2xl leading-7 text-slate-600">
                Whether you want a relaxed break, a family trip or a sightseeing-focused itinerary,
                our team can combine flights, hotels and local activities into one tailored plan.
              </p>
              <div className="mt-7 grid gap-3 sm:grid-cols-2">
                {theme.highlights.map((item, index) => (
                  <div key={item} className="flex items-center gap-3 rounded-2xl border border-white/80 bg-white/80 p-4 shadow-sm">
                    <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold ${theme.accent}`}>
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="font-semibold text-slate-800">{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <SectionHeading align="left" eyebrow="Plan your trip" title={`Things to experience in ${destination.name}`} />
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {theme.experiences.map((experience, index) => (
                  <article key={experience} className="group rounded-2xl border border-slate-200 bg-white p-5 transition hover:-translate-y-1 hover:border-brand/30 hover:shadow-lg">
                    <span className="text-xs font-bold uppercase tracking-widest text-brand">0{index + 1}</span>
                    <h3 className="mt-2 text-lg font-bold">{experience}</h3>
                    <p className="mt-2 text-sm leading-6 text-slate-600">
                      Add this to your {destination.name} itinerary, subject to dates and local availability.
                    </p>
                  </article>
                ))}
              </div>
            </div>
          </div>

          <aside id="enquire" className="lg:sticky lg:top-28 lg:self-start">
            <div className="card p-5 sm:p-6">
              <p className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${theme.accent}`}>Custom trip enquiry</p>
              <h2 className="mt-3 text-xl font-bold">Plan {destination.name}</h2>
              <p className="mt-2 text-sm text-slate-600">Share your requirements and our team will suggest suitable options.</p>
              <div className="mt-5">
                <EnquiryForm
                  type="destination-enquiry"
                  subject={`Destination enquiry: ${destination.name}`}
                  context={[["Destination", destination.name], ["Country", destination.country], ["Region", region]]}
                  submitLabel="Get my trip quote"
                  fields={[
                    { name: "name", label: "Name", required: true, full: true },
                    { name: "phone", label: "Phone", type: "tel", required: true, full: true },
                    { name: "email", label: "Email", type: "email", full: true },
                    { name: "travelDate", label: "Preferred travel date", type: "date", full: true },
                    { name: "travellers", label: "Travellers", type: "number", defaultValue: "2", full: true },
                    { name: "notes", label: "Trip details", type: "textarea", full: true },
                  ]}
                />
              </div>
            </div>
          </aside>
        </div>
      </section>

      {related.length > 0 && (
        <section className="section bg-slate-50">
          <div className="container-x">
            <SectionHeading eyebrow="Nearby ideas" title={`More ${region} destinations`} />
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <Link key={item.slug} href={`/destinations/${item.slug}`} className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl">
                  <div
                    className="h-44 bg-cover bg-center transition duration-500 group-hover:scale-[1.02]"
                    style={{ backgroundImage: `url("${cloudinaryPublicImageUrl(item.image)}")` }}
                  />
                  <div className="p-5">
                    <p className="text-xs font-bold uppercase tracking-widest text-brand">{item.country}</p>
                    <h3 className="mt-1 text-xl font-bold">{item.name}</h3>
                    <span className="mt-3 inline-block text-sm font-semibold text-brand">Explore destination →</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
