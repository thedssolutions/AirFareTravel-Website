import type { Metadata } from "next";
import { SITE } from "./data";

export function pageMeta(title: string, description: string, path: string, opts?: { noindex?: boolean }): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path, siteName: SITE.name, type: "website" },
    twitter: { card: "summary_large_image", title, description },
    robots: opts?.noindex ? { index: false, follow: true } : undefined,
  };
}
