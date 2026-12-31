import Image from "next/image";
import PageHero from "@/components/ui/PageHero";
import SectionHeading from "@/components/ui/SectionHeading";
import BenefitGrid from "@/components/ui/BenefitGrid";
import CTASection from "@/components/ui/CTASection";
import Link from "next/link";
import { ABOUT } from "@/lib/content";
import { NAV, SITE } from "@/lib/data";
import { pageMetaForPath } from "@/lib/seo";

export async function generateMetadata() {
  return pageMetaForPath("About Us", "Learn about Airfare Travel: your trusted travel partner for flights, hotels, visas, holidays and more.", "/about-us");
}

export default function AboutPage() {
  return (
    <>
      <PageHero eyebrow="About" title="About Airfare Travel" subtitle="Your trusted travel partner." crumbs={[{ label: "About Us" }]} />
      <section className="section">
        <div className="container-x grid items-center gap-10 md:grid-cols-2">
          <Image src={SITE.aboutImage} alt="About Airfare Travel" width={640} height={480} className="h-auto w-full rounded-2xl object-contain" />
          <div>
            <SectionHeading align="left" eyebrow="Who we are" title="Where the journey begins" />
            <p className="mt-4 leading-relaxed text-slate-600">
              Welcome to Airfare Travel, where the journey begins and memories last a lifetime! At <strong>Airfare Travel</strong>, we don&apos;t just book flights and plan trips; we craft experiences that fuel your wanderlust. With a passion for exploration and a commitment to personalized service, we take pride in being your trusted travel partner.
            </p>
          </div>
        </div>
      </section>

      {(ABOUT.story || ABOUT.mission || ABOUT.vision) && (
        <section className="section bg-slate-50">
          <div className="container-x grid gap-6 md:grid-cols-3">
            {ABOUT.story && <div className="card p-6 md:col-span-3"><h2 className="text-xl font-bold">Our Story</h2>{ABOUT.story.map((p) => <p key={p} className="mt-3 text-slate-600">{p}</p>)}</div>}
            {ABOUT.mission && <div className="card p-6 md:col-span-3 lg:col-span-1"><h2 className="text-xl font-bold">Our Mission</h2><p className="mt-3 text-slate-600">{ABOUT.mission}</p></div>}
            {ABOUT.vision && <div className="card p-6 md:col-span-3 lg:col-span-1"><h2 className="text-xl font-bold">Our Vision</h2><p className="mt-3 text-slate-600">{ABOUT.vision}</p></div>}
          </div>
        </section>
      )}

      <section className="section bg-slate-50">
        <div className="container-x">
          <SectionHeading eyebrow="Services" title="Travel services" />
          <ul className="mobile-card-slider mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-7">
            {NAV.map((n) => <li key={n.label}><Link href={n.href} className="card card-hover block p-4 text-center text-sm font-semibold">{n.label}</Link></li>)}
          </ul>
        </div>
      </section>

      <BenefitGrid />

      <section className="section bg-slate-50">
        <div className="container-x max-w-3xl text-center">
          <SectionHeading title="Our commitment to you" subtitle="Our travel experts are available 24/7 to assist with bookings, flight changes, cancellations and travel enquiries." />
        </div>
      </section>

      {ABOUT.team && ABOUT.team.length > 0 && (
        <section className="section">
          <div className="container-x">
            <SectionHeading title="Our team" />
            <ul className="mobile-card-slider mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{ABOUT.team.map((m) => <li key={m.name} className="card p-6 text-center"><p className="font-semibold">{m.name}</p><p className="text-sm text-slate-600">{m.role}</p></li>)}</ul>
          </div>
        </section>
      )}
      <CTASection />
    </>
  );
}
