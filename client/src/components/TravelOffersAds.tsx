"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Bus, Hotel, Plane, Ship, X } from "lucide-react";
import type { PublishedAdsSettings } from "@/lib/public-content";
import { isSafePublicUrl } from "@/lib/public-url";
import { normalizeParameterLink } from "@/lib/url-query";
import { cloudinaryPublicImageUrl } from "@/lib/cloudinary-images";

type TravelAdCategory = PublishedAdsSettings["items"][number]["category"];

const CATEGORY_INFO: Record<TravelAdCategory, { label: string; icon: typeof Hotel }> = {
  HOTELS: { label: "Hotels", icon: Hotel },
  FLIGHTS: { label: "Flights", icon: Plane },
  BUS: { label: "Bus", icon: Bus },
  CRUISE: { label: "Cruise", icon: Ship },
};

export default function TravelOffersAds({
  settings,
  placement = "inline",
  onClose,
}: {
  settings: PublishedAdsSettings | null;
  placement?: "inline" | "sidebar";
  onClose?: () => void;
}) {
  const [open, setOpen] = useState(true);
  const [activeAdIndex, setActiveAdIndex] = useState(0);

  const enabledAds = settings?.items.filter((ad) => ad.enabled) ?? [];
  const enabledAdCount = enabledAds.length;
  const categories = (Object.keys(CATEGORY_INFO) as TravelAdCategory[])
    .filter((category) => enabledAds.some((ad) => ad.category === category));
  const normalizedAdIndex = enabledAdCount ? activeAdIndex % enabledAdCount : 0;
  const activeAd = enabledAds[normalizedAdIndex];
  const selectedCategory = activeAd?.category;
  const categoryAds = selectedCategory
    ? enabledAds.filter((ad) => ad.category === selectedCategory)
    : [];
  const slideIndex = activeAd ? categoryAds.findIndex((ad) => ad.id === activeAd.id) : 0;
  const sectionClass = placement === "sidebar" ? "w-full" : "container-x";

  const closeAd = () => {
    setOpen(false);
    onClose?.();
  };

  useEffect(() => {
    setActiveAdIndex((index) => enabledAdCount ? index % enabledAdCount : 0);
  }, [enabledAdCount]);

  useEffect(() => {
    if (!open || !settings?.autoRotate || enabledAdCount < 2) return;
    const interval = Math.max(3, settings.intervalSeconds || 5) * 1000;
    const timer = window.setInterval(() => {
      setActiveAdIndex((index) => (index + 1) % enabledAdCount);
    }, interval);
    return () => window.clearInterval(timer);
  }, [enabledAdCount, open, settings?.autoRotate, settings?.intervalSeconds]);

  if (!open) return null;

  if (!activeAd) {
    return (
      <section
        aria-label="Travel offers"
        className={`${sectionClass} ${placement === "sidebar" ? "h-auto lg:h-full lg:min-h-0" : "py-8 sm:py-10"}`}
      >
        <div className="relative rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <button
            type="button"
            onClick={closeAd}
            aria-label="Close travel offers"
            className="absolute right-3 top-3 flex size-9 items-center justify-center rounded-full bg-slate-100 text-slate-500 transition hover:bg-slate-200 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand">Airfare exclusive</p>
          <h2 className="mt-1 pr-10 text-lg font-bold text-ink">Travel offers</h2>
          <p className="mt-2 text-sm text-slate-600">No travel offers are available right now. Please check back soon.</p>
        </div>
      </section>
    );
  }

  const moveSlide = (direction: -1 | 1) => {
    setActiveAdIndex((index) => (index + direction + enabledAdCount) % enabledAdCount);
  };
  const imageIsSafe = /^(https?:\/\/|\/(?!\/))/i.test(activeAd.imageUrl);
  const showButton = isSafePublicUrl(activeAd.linkUrl);

  return (
    <section
      aria-label="Travel offers"
      className={`${sectionClass} ${placement === "sidebar" ? "h-auto lg:h-full lg:min-h-0" : "py-8 sm:py-10"}`}
    >
      {placement === "sidebar" && (
        <div
          key={activeAd.id}
          className="offer-slide-enter relative mb-3 aspect-[2.4/1] w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-sm lg:hidden"
        >
          {imageIsSafe ? (
            <Image src={cloudinaryPublicImageUrl(activeAd.imageUrl)} alt={activeAd.title} fill unoptimized sizes="100vw" className="object-cover" />
          ) : (
            <div className="size-full bg-gradient-to-br from-[#0b2f63] via-brand to-sky-500" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/15 to-transparent" aria-hidden="true" />
          <span className="absolute left-3 top-3 rounded-full border border-white/30 bg-slate-950/45 px-2 py-1 text-[9px] font-bold uppercase tracking-wider text-white backdrop-blur-sm">
            AD
          </span>
          <div className="absolute inset-x-3 bottom-3 flex items-end justify-between gap-2 text-white">
            <div className="min-w-0">
              <p className="text-[9px] font-bold uppercase tracking-wider text-white/80">{CATEGORY_INFO[activeAd.category].label}</p>
              <p className="mt-0.5 line-clamp-2 text-sm font-extrabold leading-tight drop-shadow">{activeAd.title}</p>
            </div>
            {showButton && (
              <Link
                href={normalizeParameterLink(activeAd.linkUrl)}
                className="flex min-h-8 shrink-0 items-center gap-1 rounded-full bg-white px-3 py-1 text-[10px] font-bold text-[#102f67] shadow-md transition hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <span className="max-w-24 truncate">{activeAd.buttonLabel || "Explore offer"}</span>
                <ArrowRight className="size-3.5 shrink-0" aria-hidden="true" />
              </Link>
            )}
          </div>
          <button
            type="button"
            onClick={closeAd}
            aria-label="Close travel offers"
            className="absolute right-2 top-2 z-10 flex size-8 items-center justify-center rounded-full bg-white/90 text-slate-700 shadow-sm backdrop-blur transition hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>
      )}

      <div className={`overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm ${placement === "sidebar" ? "hidden lg:flex lg:h-full lg:min-h-0 lg:flex-col" : ""}`}>
        <div className={`flex shrink-0 items-start justify-between gap-3 ${placement === "sidebar" ? "travel-offers-header px-3 pb-2 pt-3" : "px-4 pb-3 pt-4 sm:px-6 sm:pt-5"}`}>
          <div>
            <div className="flex items-center gap-2">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand">Airfare exclusive</p>
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-slate-600">AD</span>
            </div>
            <h2 className={`mt-1 font-bold text-ink ${placement === "sidebar" ? "text-lg" : "text-2xl"}`}>Travel offers</h2>
            <p className={`mt-1 text-slate-600 ${placement === "sidebar" ? "travel-offers-subtitle text-xs leading-4" : "text-sm"}`}>Discover deals for your next journey.</p>
          </div>
          <button
            type="button"
            onClick={closeAd}
            aria-label="Close travel offers"
            className={`flex shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500 transition hover:rotate-90 hover:bg-slate-200 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${placement === "sidebar" ? "size-9" : "size-10"}`}
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>

        <div className={`grid shrink-0 grid-cols-4 gap-1 rounded-xl bg-slate-100 p-1 ${placement === "sidebar" ? "travel-offers-tabs mx-3 mb-2" : "mx-4 mb-3 sm:mx-6"}`}>
          {categories.map((category) => {
            const Icon = CATEGORY_INFO[category].icon;
            const selected = category === selectedCategory;
            return (
              <button
                key={category}
                type="button"
                aria-pressed={selected}
                onClick={() => {
                  setActiveAdIndex(enabledAds.findIndex((ad) => ad.category === category));
                }}
                className={`flex min-w-0 flex-col items-center justify-center gap-1 rounded-lg px-1 text-[11px] font-semibold leading-none transition ${placement === "sidebar" ? "travel-offers-tab min-h-11 py-1.5" : "min-h-14 py-2"} ${
                  selected
                    ? "bg-gradient-to-r from-[#102f67] to-brand text-white shadow-md"
                    : "text-slate-600 hover:bg-white hover:text-brand"
                }`}
              >
                <Icon className="size-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{CATEGORY_INFO[category].label}</span>
              </button>
            );
          })}
        </div>

        <article
          key={activeAd.id}
          aria-live="polite"
          className={`mx-3 mb-2 overflow-hidden rounded-xl border border-slate-100 ${placement === "sidebar" ? "travel-offers-article flex h-48 flex-row offer-slide-enter lg:h-auto lg:min-h-0 lg:flex-1 lg:flex-col" : "mx-4 mb-4 sm:mx-6 sm:mb-6"}`}
        >
          <div className={`relative overflow-hidden bg-gradient-to-br from-[#0b2f63] via-brand to-sky-500 ${placement === "sidebar" ? "travel-offers-image h-full w-[40%] flex-none lg:h-auto lg:min-h-24 lg:w-auto lg:flex-1" : "h-40 sm:h-56"}`}>
            {imageIsSafe && (
              <Image
                src={cloudinaryPublicImageUrl(activeAd.imageUrl)}
                alt={activeAd.title}
                fill
                unoptimized
                sizes="(max-width: 640px) 100vw, 1100px"
                className="object-cover"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-r from-slate-950/75 via-slate-950/35 to-transparent" aria-hidden="true" />
            <div className={`absolute bottom-3 text-white ${placement === "sidebar" ? "inset-x-3" : "inset-x-4 sm:inset-x-6 sm:bottom-6"}`}>
              <span className="inline-flex rounded-full border border-white/25 bg-white/15 px-3 py-1 text-[10px] font-bold uppercase tracking-wider backdrop-blur-sm">
                {CATEGORY_INFO[activeAd.category].label}
              </span>
              <p className={`mt-2 font-extrabold uppercase drop-shadow ${placement === "sidebar" ? "text-base" : "text-xl sm:text-3xl"}`}>Special travel offers</p>
            </div>
          </div>

          <div className={placement === "sidebar" ? "travel-offers-details min-w-0 flex-1 p-2 sm:p-3 lg:flex-none" : "p-4 sm:p-5"}>
            {activeAd.eyebrow && <p className={`text-xs font-bold uppercase tracking-wider text-brand ${placement === "sidebar" ? "travel-offers-eyebrow" : ""}`}>{activeAd.eyebrow}</p>}
            <h3 className={`mt-1 font-bold text-ink ${placement === "sidebar" ? "travel-offers-title line-clamp-2 text-sm lg:text-base" : "mt-2 text-xl"}`}>{activeAd.title}</h3>
            <p className={`mt-1 text-slate-600 ${placement === "sidebar" ? "travel-offers-description line-clamp-2 text-xs leading-4 lg:text-sm lg:leading-5" : "text-sm leading-6 mt-2"}`}>{activeAd.description}</p>
            {showButton && (
              <Link
                href={normalizeParameterLink(activeAd.linkUrl)}
                className={`group flex min-w-0 items-center justify-between gap-2 rounded-xl bg-gradient-to-r from-[#102f67] to-brand font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${placement === "sidebar" ? "travel-offers-cta mt-1 min-h-8 px-3 py-1 text-xs lg:mt-4 lg:min-h-10 lg:px-4 lg:py-2 lg:text-sm" : "mt-4 min-h-12 px-4 py-3"}`}
              >
                <span className="truncate">{activeAd.buttonLabel || "Explore offer"}</span>
                <ArrowRight className="size-4 shrink-0 transition-transform group-hover:translate-x-1 lg:size-5" aria-hidden="true" />
              </Link>
            )}
          </div>
        </article>

        <div className={`flex shrink-0 items-center justify-between gap-3 ${placement === "sidebar" ? "travel-offers-controls px-3 pb-3" : "px-4 pb-4 sm:px-6 sm:pb-5"}`}>
          <div className="flex items-center gap-1.5" aria-label={`Offer ${slideIndex + 1} of ${categoryAds.length}`}>
            {categoryAds.map((ad, index) => (
              <button
                key={ad.id}
                type="button"
                onClick={() => setActiveAdIndex(enabledAds.findIndex((enabledAd) => enabledAd.id === ad.id))}
                aria-label={`Show offer ${index + 1}`}
                aria-current={index === slideIndex ? "true" : undefined}
                className={`h-2.5 rounded-full transition-all ${index === slideIndex ? "w-8 bg-brand" : "w-2.5 bg-slate-300 hover:bg-slate-400"}`}
              />
            ))}
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => moveSlide(-1)} aria-label="Previous offer" disabled={enabledAdCount < 2} className={`flex items-center justify-center rounded-full border border-slate-200 text-slate-700 transition hover:border-brand hover:text-brand disabled:opacity-40 ${placement === "sidebar" ? "size-9" : "size-10"}`}>
              <ArrowLeft className="size-4" aria-hidden="true" />
            </button>
            <button type="button" onClick={() => moveSlide(1)} aria-label="Next offer" disabled={enabledAdCount < 2} className={`flex items-center justify-center rounded-full border border-slate-200 text-slate-700 transition hover:border-brand hover:text-brand disabled:opacity-40 ${placement === "sidebar" ? "size-9" : "size-10"}`}>
              <ArrowRight className="size-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
