import type { MetadataRoute } from "next";
import { BLOG_POSTS, PACKAGES } from "@/lib/content";
import { SITE } from "@/lib/data";
import { destinationTabs } from "@/data/home-content";

const STATIC = ["", "/flight-tickets-booking", "/cheap-hotel-deals", "/visa-assistance-services", "/cheap-holiday-deals", "/japan-tour-package", "/best-cruise-deals", "/online-bus-ticket-booking", "/cab-booking-services", "/about-us", "/contactus", "/blogs", "/form-page", "/forex", "/term-condition", "/privacy-policy", "/cancellation-and-refunds"];

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...STATIC.map((p) => ({ url: `${SITE.url}${p}` })),
    ...BLOG_POSTS.filter((post) => !post.sample).map((post) => ({
      url: `${SITE.url}/blogs/${post.slug}`,
    })),
    ...PACKAGES.map((p) => ({ url: `${SITE.url}/cheap-holiday-deals/${p.slug}` })),
    ...destinationTabs.flatMap((tab) => tab.items).map((destination) => ({
      url: `${SITE.url}/destinations/${destination.slug}`,
    })),
  ];
}
