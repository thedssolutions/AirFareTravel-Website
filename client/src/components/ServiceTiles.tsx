import Link from "next/link";
import {
  ArrowRight,
  BadgeDollarSign,
  BookOpenCheck,
  BriefcaseBusiness,
  Building2,
  Globe2,
  Landmark,
  PackageCheck,
  Plane,
  Stamp,
  type LucideIcon,
} from "lucide-react";
import { SERVICES } from "@/lib/data";
import { cloudinaryPublicImageUrl } from "@/lib/cloudinary-images";

const SERVICE_DETAILS: Record<string, { icon: LucideIcon; tone: string; category: string; description: string }> = {
  Academy: {
    icon: BookOpenCheck,
    tone: "from-violet-500 to-purple-600",
    category: "Learning",
    description: "Build travel skills and explore training opportunities with our travel academy.",
  },
  "Study Abroad": {
    icon: Globe2,
    tone: "from-sky-500 to-blue-600",
    category: "Education",
    description: "Get guidance for international study plans, destination choices, and travel needs.",
  },
  Umrah: {
    icon: Landmark,
    tone: "from-emerald-500 to-teal-600",
    category: "Pilgrimage",
    description: "Plan your Umrah journey with help coordinating the essential travel arrangements.",
  },
  Passport: {
    icon: Stamp,
    tone: "from-amber-500 to-orange-600",
    category: "Documents",
    description: "Find support and guidance for passport related travel requirements.",
  },
  Charters: {
    icon: Plane,
    tone: "from-blue-500 to-indigo-600",
    category: "Private travel",
    description: "Ask about private aircraft options for flexible group and business travel.",
  },
  Cargo: {
    icon: PackageCheck,
    tone: "from-orange-500 to-rose-500",
    category: "Shipping",
    description: "Arrange air cargo support for documents, parcels, and business shipments.",
  },
  MICE: {
    icon: Building2,
    tone: "from-cyan-500 to-teal-600",
    category: "Events",
    description: "Coordinate meetings, incentive trips, conferences, and exhibitions.",
  },
  Corporate: {
    icon: BriefcaseBusiness,
    tone: "from-indigo-500 to-violet-600",
    category: "Business travel",
    description: "Get help organizing employee trips and ongoing corporate travel needs.",
  },
  Forex: {
    icon: BadgeDollarSign,
    tone: "from-rose-500 to-pink-600",
    category: "Travel money",
    description: "Explore foreign exchange support for your upcoming international trip.",
  },
};

export default function ServiceTiles() {
  return (
    <section className="relative isolate overflow-clip py-14 text-white sm:py-20">
      <div className="absolute inset-0 -z-20">
        <div className="sticky top-0 h-[100svh] overflow-hidden">
          <img
            src={cloudinaryPublicImageUrl("/tokyo.jpg")}
            alt="Tokyo travel destination with Mount Fuji"
            className="h-full w-full object-cover"
          />
          <div aria-hidden="true" className="absolute inset-0 bg-slate-950/65" />
          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-b from-slate-950/35 via-slate-950/20 to-slate-950/75" />
        </div>
      </div>

      <div className="container-x relative z-10">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-sky-100">
            Travel support, all in one place
          </span>
          <h2 className="mt-5 text-3xl font-bold tracking-tight text-white sm:text-4xl">More ways to make your journey happen</h2>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-6 text-blue-100 sm:text-base">
            From study plans and pilgrimage to business travel and foreign exchange, find the support you need for every kind of trip.
          </p>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 sm:gap-5 lg:mt-12 lg:grid-cols-3">
          {SERVICES.map((service, index) => {
            const { icon: Icon, tone, category, description } = SERVICE_DETAILS[service.label];
            return (
              <Link
                key={service.label}
                href={service.href}
                className="group relative flex min-h-56 flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.07] p-5 shadow-lg shadow-slate-950/10 backdrop-blur-sm transition duration-200 hover:-translate-y-1 hover:border-white/25 hover:bg-white/[0.12] hover:shadow-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-300 sm:p-6"
              >
                <div className="flex items-start justify-between gap-4">
                  <span className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${tone} text-white shadow-lg shadow-black/15 transition duration-200 group-hover:scale-105`} aria-hidden="true">
                    <Icon size={23} strokeWidth={1.9} />
                  </span>
                  <span className="rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-blue-100">{category}</span>
                </div>
                <h3 className="mt-5 text-lg font-semibold text-white">{service.label}</h3>
                <p className="mt-2 flex-1 text-sm leading-6 text-blue-100/85">{description}</p>
                <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-sky-200 transition group-hover:gap-3 group-hover:text-white">
                  Explore service <ArrowRight size={16} aria-hidden="true" />
                </span>
                <span className="sr-only">Service {index + 1} of {SERVICES.length}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
