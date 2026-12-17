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
    <nav aria-label="More travel services" className="service-quick-links relative z-20 mx-auto -mt-5 mb-10 hidden w-[calc(100%-2rem)] max-w-7xl rounded-xl border border-slate-200 bg-white px-3 py-4 shadow-lg shadow-black/10 sm:-mt-7 sm:px-5 sm:py-5 lg:block">
      <ul className="service-quick-links-list grid grid-cols-3 gap-2 sm:flex sm:flex-wrap sm:items-center sm:justify-center sm:gap-x-5 sm:gap-y-3 lg:flex-nowrap lg:justify-between lg:gap-x-3">
        {SERVICES.map((service) => {
          const Icon = SERVICE_ICONS[service.label];
          return (
            <li key={service.label} className="min-w-0 sm:shrink-0">
              <Link
                href={service.href}
                className="service-quick-links-link group inline-flex min-h-11 items-center gap-2 rounded-md px-1 text-sm font-semibold text-ink underline decoration-transparent underline-offset-4 transition-colors hover:text-brand hover:decoration-current focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand max-sm:min-h-[4.25rem] max-sm:w-full max-sm:flex-col max-sm:justify-center max-sm:gap-1.5 max-sm:rounded-lg max-sm:border max-sm:border-slate-100 max-sm:bg-slate-50/70 max-sm:px-1 max-sm:py-2 max-sm:text-center max-sm:text-xs"
              >
                {Icon && <Icon className="h-7 w-7 shrink-0 stroke-[2.5] text-ink transition-colors group-hover:text-brand max-sm:h-5 max-sm:w-5" aria-hidden="true" />}
                <span className="max-sm:line-clamp-2 max-sm:leading-tight">{service.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
