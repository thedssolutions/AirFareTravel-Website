import Image from "next/image";
import Link from "next/link";
import { CreditCard } from "lucide-react";
import { SITE } from "@/lib/data";

export default function SiteTopBar() {
  return (
    <div className="relative z-40 -mb-4 px-6 pt-4 sm:px-6 lg:px-12">
      <div className="relative mx-auto flex min-h-12 max-w-7xl items-center justify-between gap-3 overflow-hidden rounded-t-xl border border-white/10 bg-gradient-to-r from-[#082b5b] via-brand-dark to-[#1268cf] px-3 py-2 text-white shadow-lg shadow-brand-dark/20 sm:px-5">
        <div className="pointer-events-none absolute -right-8 -top-12 size-36 rounded-full bg-white/10 blur-2xl" aria-hidden="true" />
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <Image
            src={SITE.iataCertified}
            alt="IATA Certified"
            width={80}
            height={40}
            className="relative h-8 w-auto shrink-0 rounded-md border border-white/30 bg-white p-0.5 shadow-sm"
          />
          <span className="truncate text-xs font-semibold sm:text-sm">IATA Certified Travel Agency</span>
          <span className="hidden items-center gap-2 text-sm text-white/75 sm:inline-flex">
            <span className="size-1 rounded-full bg-white/60" aria-hidden="true" />
            Your trusted travel partner
          </span>
        </div>
        <Link
          href="/my-account/payments"
          className="group relative inline-flex min-h-9 shrink-0 items-center gap-2 rounded-full border border-white/25 bg-gradient-to-r from-amber-300 via-amber-400 to-orange-400 px-4 py-2 text-xs font-bold text-ink shadow-md shadow-black/15 transition duration-200 hover:-translate-y-0.5 hover:brightness-105 hover:shadow-lg hover:shadow-black/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 active:translate-y-0 active:scale-[0.98]"
        >
          <CreditCard className="size-4 transition-transform duration-200 group-hover:scale-110 group-hover:-rotate-6" aria-hidden="true" />
          Pay now
        </Link>
      </div>
    </div>
  );
}
