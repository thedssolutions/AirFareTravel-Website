"use client";

import Link from "next/link";
import { Plane } from "lucide-react";

export default function TravelOffersFooterLink() {
  return (
    <Link
      href="/#travel-offers"
      onClick={() => window.dispatchEvent(new Event("open-travel-offers"))}
      className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-full bg-brand px-4 text-sm font-semibold text-white transition hover:bg-brand-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
    >
      <Plane className="size-4" aria-hidden="true" />
      Travel Offers
    </Link>
  );
}
