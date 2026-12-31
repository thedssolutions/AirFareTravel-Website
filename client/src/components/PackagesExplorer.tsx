"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import { PACKAGE_CATEGORIES, type PackageCategory, type Region, type TourPackage } from "@/lib/content";
import PackageCard from "@/components/ui/PackageCard";
import { EmptyState } from "@/components/ui/states";
import { listTravelOffers, type TravelOffer } from "@/lib/catalog-api";
import { decodeQueryValue } from "@/lib/url-query";

const PAGE = 6;

/** Reads search state from the fragment so it does not create crawlable query URLs. */
export default function PackagesExplorer({ packages }: { packages: TourPackage[] }) {
  const [apiOffers, setApiOffers] = useState<TravelOffer[]>([]);
  const [apiError, setApiError] = useState("");

  useEffect(() => {
    let active = true;
    listTravelOffers("holidays")
      .then((items) => {
        if (active) setApiOffers(items);
      })
      .catch((error: unknown) => {
        if (active) setApiError(error instanceof Error ? error.message : "Could not load current package prices.");
      });
    return () => { active = false; };
  }, []);

  const managedPackages = apiOffers
    .map((offer) => toTourPackage(offer, packages.find((item) => item.slug === offer.slug)))
    .filter((item): item is TourPackage => item !== null);
  const managedSlugs = new Set(managedPackages.map((item) => item.slug));
  const displayedPackages = [
    ...managedPackages,
    ...packages.filter((item) => !managedSlugs.has(item.slug)),
  ];

  return (
    <>
      {apiError && <p role="alert" className="mb-4 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">Could not refresh the managed package catalog: {apiError}. Existing package information is still shown.</p>}
      <Suspense fallback={null}>
        <QueryBoundExplorer packages={displayedPackages} />
      </Suspense>
    </>
  );
}

function stringList(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];
}

function toTourPackage(offer: TravelOffer, existing?: TourPackage): TourPackage | null {
  const attributes = offer.attributes;
  const destination = attributes.destination;
  const regionValue = attributes.region;
  const region: Region | undefined =
    regionValue === "Domestic" || regionValue === "International" ? regionValue : undefined;
  if (
    typeof destination !== "string" ||
    !region
  ) {
    return null;
  }

  const categorySet = new Set<string>(PACKAGE_CATEGORIES);
  const categories = stringList(attributes.categories)
    .filter((category): category is PackageCategory => categorySet.has(category));
  const priceFrom = offer.price > 0 ? `${offer.currency} ${offer.price.toLocaleString()}` : undefined;
  return {
    ...existing,
    slug: offer.slug,
    title: offer.name,
    destination,
    region,
    categories: categories.length ? categories : existing?.categories ?? [],
    summary: offer.summary,
    highlights: stringList(attributes.highlights).length
      ? stringList(attributes.highlights)
      : existing?.highlights ?? [],
    featured: attributes.featured === true,
    duration: typeof attributes.duration === "string" ? attributes.duration : existing?.duration,
    image: offer.imageUrl ?? existing?.image,
    inclusions: stringList(attributes.inclusions),
    exclusions: stringList(attributes.exclusions),
    priceFrom,
    catalogManaged: !existing,
  };
}

function QueryBoundExplorer({ packages }: { packages: TourPackage[] }) {
  const searchParams = useSearchParams();
  const [fragmentQuery, setFragmentQuery] = useState("");

  useEffect(() => {
    const readFragment = () => setFragmentQuery(decodeQueryValue(new URLSearchParams(window.location.hash.slice(1)).get("q")));
    readFragment();
    window.addEventListener("hashchange", readFragment);
    return () => window.removeEventListener("hashchange", readFragment);
  }, []);

  const q = fragmentQuery || decodeQueryValue(searchParams.get("q"));
  return <Explorer key={q} packages={packages} initialQuery={q} />;
}

function Explorer({ packages, initialQuery = "" }: { packages: TourPackage[]; initialQuery?: string }) {
  const [q, setQ] = useState(initialQuery);
  const [region, setRegion] = useState("All");
  const [cat, setCat] = useState("All");
  const [sort, setSort] = useState("recommended");
  const [shown, setShown] = useState(PAGE);

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const out = packages.filter(
      (p) =>
        (region === "All" || p.region === region) &&
        (cat === "All" || p.categories.some((category) => category === cat)) &&
        (!needle || `${p.title} ${p.destination} ${p.summary}`.toLowerCase().includes(needle)),
    );
    if (sort === "az") out.sort((a, b) => a.title.localeCompare(b.title));
    if (sort === "za") out.sort((a, b) => b.title.localeCompare(a.title));
    if (sort === "recommended") out.sort((a, b) => Number(!!b.featured) - Number(!!a.featured));
    return out;
  }, [packages, q, region, cat, sort]);

  const reset = () => { setQ(""); setRegion("All"); setCat("All"); setSort("recommended"); setShown(PAGE); };
  const onChange = <T,>(set: (v: T) => void) => (v: T) => { set(v); setShown(PAGE); };

  return (
    <div>
      <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-4">
        <div className="sm:col-span-2 lg:col-span-1">
          <label htmlFor="pkg-q" className="label">Search</label>
          <input id="pkg-q" type="search" value={q} onChange={(e) => onChange(setQ)(e.target.value)} placeholder="Destination or package" className="input" />
        </div>
        <div>
          <label htmlFor="pkg-region" className="label">Type</label>
          <select id="pkg-region" value={region} onChange={(e) => onChange(setRegion)(e.target.value)} className="input">
            <option>All</option><option>International</option><option>Domestic</option>
          </select>
        </div>
        <div>
          <label htmlFor="pkg-cat" className="label">Category</label>
          <select id="pkg-cat" value={cat} onChange={(e) => onChange(setCat)(e.target.value)} className="input">
            <option>All</option>
            {PACKAGE_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="pkg-sort" className="label">Sort by</label>
          <select id="pkg-sort" value={sort} onChange={(e) => setSort(e.target.value)} className="input">
            <option value="recommended">Recommended</option><option value="az">Name A–Z</option><option value="za">Name Z–A</option>
          </select>
        </div>
      </div>

      <p className="mt-4 text-sm text-slate-600" aria-live="polite">{list.length} package{list.length === 1 ? "" : "s"} found</p>

      {list.length === 0 ? (
        <div className="mt-4"><EmptyState title="No packages match your filters" text="Try a different destination or clear the filters." action={{ label: "Clear filters", onClick: reset }} /></div>
      ) : (
        <>
          <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {list.slice(0, shown).map((p) => <PackageCard key={p.slug} pkg={p} />)}
          </div>
          {shown < list.length && (
            <div className="mt-8 text-center">
              <button type="button" onClick={() => setShown((s) => s + PAGE)} className="btn-outline">Load more ({list.length - shown} remaining)</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
