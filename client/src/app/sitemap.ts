import type { MetadataRoute } from "next";
import { PACKAGES } from "@/lib/content";
import { SITE } from "@/lib/data";
import { destinationTabs } from "@/data/home-content";

const STATIC = ["", "/flights", "/hotel-booking", "/visa", "/holidays", "/japan-tour-package", "/cruise", "/bus", "/cabs", "/about-us", "/contactus", "/blogs", "/form-page", "/forex", "/term-condition", "/privacy-policy", "/cancellation-and-refunds"];

export default function sitemap(): MetadataRoute.Sitemap {
  // Sample blog posts are noindex, so only real (non-sample) posts should be listed once added.
  return [
    ...STATIC.map((p) => ({ url: `${SITE.url}${p}` })),
    ...PACKAGES.map((p) => ({ url: `${SITE.url}/holidays/${p.slug}` })),
    ...destinationTabs.flatMap((tab) => tab.items).map((destination) => ({
      url: `${SITE.url}/destinations/${destination.slug}`,
    })),
  ];
}
