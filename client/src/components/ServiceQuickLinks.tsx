import Link from "next/link";
import {
  Building2,
  CreditCard,
  Globe2,
  GraduationCap,
  Moon,
  Package,
  Plane,
  Stamp,
  type LucideIcon,
} from "lucide-react";
import { SERVICES } from "@/lib/data";

const SERVICE_ICONS: Record<string, LucideIcon> = {
  Academy: GraduationCap,
  "Study Abroad": Globe2,
  Umrah: Moon,
  Passport: Stamp,
  Charters: Plane,
  Cargo: Package,
  MICE: Globe2,
  Corporate: Building2,
  Forex: CreditCard,
};

export default function ServiceQuickLinks() {
  return (
    <nav aria-label="More travel services" className="relative z-20 mx-auto -mt-5 mb-10 w-[calc(100%-2rem)] max-w-6xl rounded-xl border border-slate-200 bg-white px-3 py-4 shadow-lg shadow-black/10 sm:-mt-7 sm:px-5 sm:py-5">
      <ul className="flex snap-x snap-mandatory items-center gap-x-5 gap-y-3 overflow-x-auto scroll-smooth px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:flex-wrap sm:justify-center sm:overflow-visible sm:px-0 sm:pb-0 lg:justify-between lg:gap-x-4">
        {SERVICES.map((service) => {
          const Icon = SERVICE_ICONS[service.label];
          return (
            <li key={service.label} className="shrink-0 snap-start">
              <Link
                href={service.href}
                className="group inline-flex min-h-11 items-center gap-2 rounded-md px-1 text-sm font-semibold text-ink underline decoration-transparent underline-offset-4 transition-colors hover:text-brand hover:decoration-current focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              >
                {Icon && <Icon className="h-7 w-7 shrink-0 stroke-[2.5] text-ink transition-colors group-hover:text-brand" aria-hidden="true" />}
                <span>{service.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
