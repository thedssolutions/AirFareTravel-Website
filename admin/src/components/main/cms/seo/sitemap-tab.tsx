"use client";

import { useEffect, useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { MANAGED_PAGE_DEFINITIONS } from "@/lib/domain/page-registry";

type Frequency = "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
type SitemapUrl = { id: string; url: string; lastModified: string; frequency: Frequency; priority: number; included: boolean; categoryId: string };
type Category = { id: string; label: string; enabled: boolean };

const pathOverrides: Record<string, string> = { buses: "/bus", cruises: "/cruise", destinations: "/destinations", "contact-us": "/contactus", terms: "/term-condition", privacy: "/privacy-policy", refund: "/cancellation-and-refunds" };
const serviceKeys = new Set(["flights", "buses", "holidays", "city-breaks", "cruises", "visa"]);
const initialUrls: SitemapUrl[] = [
  { id: "home", url: "https://airfaretravelinfo.com/", lastModified: "2026-11-28", frequency: "daily", priority: 1, included: true, categoryId: "pages" },
  ...MANAGED_PAGE_DEFINITIONS.map((page, index): SitemapUrl => {
    const path = pathOverrides[page.key] ?? page.publicPath;
    const categoryId = page.key === "blogs" ? "blogPosts" : serviceKeys.has(page.key) ? "services" : "pages";
    return { id: page.key, url: `https://airfaretravelinfo.com${path}`, lastModified: `2026-11-${String(Math.max(1, 27 - index)).padStart(2, "0")}`, frequency: categoryId === "services" ? "weekly" : "yearly", priority: categoryId === "services" ? 0.8 : 0.5, included: page.key !== "privacy", categoryId };
  }),
  { id: "blog-detail-guide", url: "https://airfaretravelinfo.com/blog/sample-travel-guide", lastModified: "2026-11-29", frequency: "weekly", priority: 0.7, included: true, categoryId: "blogPosts" },
  { id: "blog-detail-destination", url: "https://airfaretravelinfo.com/blog/sample-destination-guide", lastModified: "2026-11-26", frequency: "weekly", priority: 0.7, included: true, categoryId: "blogPosts" },
];

const initialCategories: Category[] = [
  { id: "pages", label: "Pages", enabled: true },
  { id: "services", label: "Services", enabled: true },
  { id: "industries", label: "Industries", enabled: false },
  { id: "portfolio", label: "Portfolio", enabled: false },
  { id: "blogPosts", label: "Blog posts", enabled: true },
  { id: "categories", label: "Categories", enabled: true },
  { id: "dynamicCmsPages", label: "Dynamic CMS pages", enabled: true },
];

const STORAGE_KEY = "airfare-admin-seo-sitemap-v1";
type SitemapDraft = { urls: SitemapUrl[]; categories: Category[]; enabled: boolean; excludedUrls: string; excludedPatterns: string[]; generatedAt: string };
function readSitemapDraft(): Partial<SitemapDraft> {
  if (typeof window === "undefined") return {};
  try {
    const value: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "null");
    return value && typeof value === "object" ? value as Partial<SitemapDraft> : {};
  } catch { return {}; }
}

const sitemapUrl = "https://airfaretravelinfo.com/sitemap.xml";
const frequencyOptions: Frequency[] = ["always", "hourly", "daily", "weekly", "monthly", "yearly", "never"];
const controlClass = "h-10 rounded-lg border border-gray-300 bg-white px-6 text-sm text-gray-800 shadow-theme-xs outline-hidden focus:border-brand-300 focus:ring-3 focus:ring-brand-500/20 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90";
const labelClass = "mb-1.5 block text-xs font-medium text-gray-600 dark:text-gray-400";
const cardClass = "rounded-2xl border border-gray-200 bg-white p-5 shadow-theme-xs dark:border-gray-800 dark:bg-white/[0.03] sm:p-6";

function escapeXml(value: string): string {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&apos;");
}

function buildXml(urls: SitemapUrl[]): string {
  const entries = urls.filter((item) => item.included).map((item) => [
    "  <url>",
    `    <loc>${escapeXml(item.url)}</loc>`,
    `    <lastmod>${escapeXml(item.lastModified)}</lastmod>`,
    `    <changefreq>${item.frequency}</changefreq>`,
    `    <priority>${item.priority.toFixed(1)}</priority>`,
    "  </url>",
  ].join("\n"));
  return ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">', ...entries, "</urlset>"].join("\n");
}

function matchesExclusion(url: string, exclusions: string): boolean {
  let pathname: string;
  try {
    pathname = new URL(url).pathname;
  } catch {
    return false;
  }
  return exclusions.split(/\r?\n/).map((entry) => entry.trim()).filter(Boolean).some((pattern) => {
    if (!pattern.includes("*")) return pathname === pattern || pathname === `${pattern}/`;
    const expression = new RegExp(`^${pattern.split("*").map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join(".*")}$`);
    return expression.test(pathname);
  });
}

function Metric({ label, value, detail }: { label: string; value: string; detail: string }) {
  return <div className="rounded-xl border border-gray-200 p-4 dark:border-gray-800"><p className="text-sm text-gray-500 dark:text-gray-400">{label}</p><p className="mt-2 text-2xl font-semibold text-gray-800 dark:text-white/90">{value}</p><p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{detail}</p></div>;
}

export default function SitemapTab() {
  const [savedDraft] = useState(readSitemapDraft);
  const [urls, setUrls] = useState(savedDraft.urls ?? initialUrls);
  const [categories, setCategories] = useState(savedDraft.categories ?? initialCategories);
  const [enabled, setEnabled] = useState(savedDraft.enabled ?? true);
  const [excludedUrls, setExcludedUrls] = useState(savedDraft.excludedUrls ?? "/terms-and-conditions");
  const [excludedPatterns, setExcludedPatterns] = useState(savedDraft.excludedPatterns?.join("\n") ?? "/admin/*\n/api/*");
  const [draftUrl, setDraftUrl] = useState("");
  const [xmlOpen, setXmlOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [generatedAt, setGeneratedAt] = useState(savedDraft.generatedAt ?? "2026-11-29 10:42");

  useEffect(() => {
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ urls, categories, enabled, excludedUrls, excludedPatterns: excludedPatterns.split(/\r?\n/), generatedAt })); }
    catch { setMessage("Browser storage is unavailable; sitemap edits remain in this session."); }
  }, [urls, categories, enabled, excludedUrls, excludedPatterns, generatedAt]);

  const activeCategoryIds = categories.filter((item) => item.enabled).map((item) => item.id);
  const includedUrls = urls.filter((item) => enabled && item.included && activeCategoryIds.includes(item.categoryId) && !matchesExclusion(item.url, `${excludedUrls}\n${excludedPatterns}`));
  const xml = useMemo(() => buildXml(includedUrls), [includedUrls]);
  const validationErrors = useMemo(() => {
    const errors: string[] = [];
    for (const item of includedUrls) {
      try {
        const parsed = new URL(item.url);
        if (!/^https?:$/.test(parsed.protocol)) errors.push(`${item.url} does not use HTTP or HTTPS.`);
      } catch {
        errors.push(`${item.url || "A URL"} is not a valid absolute URL.`);
      }
      if (!Number.isFinite(item.priority) || item.priority < 0 || item.priority > 1) errors.push(`${item.url} has an invalid priority.`);
    }
    if (new Set(includedUrls.map((item) => item.url)).size !== includedUrls.length) errors.push("Duplicate URLs are included.");
    return errors;
  }, [includedUrls]);

  function updateUrl(id: string, updates: Partial<SitemapUrl>) {
    setUrls((current) => current.map((item) => item.id === id ? { ...item, ...updates } : item));
    setMessage("Unsaved sitemap changes");
  }

  function addUrl() {
    const next = draftUrl.trim();
    if (!next) return;
    try {
      const parsed = new URL(next);
      if (!/^https?:$/.test(parsed.protocol)) throw new Error("invalid protocol");
    } catch {
      setMessage("Enter a valid absolute HTTP or HTTPS URL.");
      return;
    }
    if (urls.some((item) => item.url === next)) {
      setMessage("That URL is already in the sitemap list.");
      return;
    }
    setUrls((current) => [...current, { id: `custom-${Date.now()}`, url: next, lastModified: new Date().toISOString().slice(0, 10), frequency: "monthly", priority: 0.5, included: true, categoryId: "pages" }]);
    setDraftUrl("");
    setMessage("URL added to the local sitemap preview.");
  }

  async function copySitemapUrl() {
    try {
      await navigator.clipboard.writeText(sitemapUrl);
      setMessage("Sitemap URL copied.");
    } catch {
      setMessage("Clipboard access is unavailable in this browser.");
    }
  }

  function downloadXml() {
    const blob = new Blob([xml], { type: "application/xml;charset=utf-8" });
    const objectUrl = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = objectUrl;
    anchor.download = "sitemap.xml";
    anchor.click();
    URL.revokeObjectURL(objectUrl);
    setMessage("XML downloaded from the local preview.");
  }

  function generate() {
    setGeneratedAt(new Date().toLocaleString());
    setMessage(validationErrors.length ? "Generation preview updated; fix the validation issues below." : "Sitemap XML generated locally. It has not been published to the website.");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 rounded-xl border border-brand-200 bg-brand-50 p-4 dark:border-brand-500/20 dark:bg-brand-500/10 sm:flex-row sm:items-center sm:justify-between">
        <div><p className="font-medium text-gray-800 dark:text-white/90">Frontend sitemap preview</p><p className="mt-1 text-sm text-gray-600 dark:text-gray-400">Changes are kept in this demo session and do not publish files to the live website.</p></div>
        <Badge color={enabled ? "success" : "gray"}>{enabled ? "Enabled in preview" : "Disabled"}</Badge>
      </div>

      <section className={cardClass}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div><h2 className="text-base font-semibold text-gray-800 dark:text-white/90">Sitemap overview</h2><p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Review the mock sitemap registry and generation status.</p></div>
          <Button variant="outline" size="sm" onClick={copySitemapUrl}>Copy sitemap URL</Button>
        </div>
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <Metric label="Sitemap URL" value="sitemap.xml" detail={sitemapUrl} />
          <Metric label="Total URLs" value={String(urls.length)} detail="Configured in this mock registry" />
          <Metric label="Included URLs" value={String(includedUrls.length)} detail={`${urls.length - includedUrls.length} excluded`} />
          <Metric label="Last generated" value={generatedAt.split(",")[0]} detail={`Modified ${urls.at(-1)?.lastModified ?? "—"}`} />
        </div>
        <div className="mt-5 flex flex-col gap-3 rounded-xl bg-gray-50 p-4 dark:bg-gray-800/50 sm:flex-row sm:items-center sm:justify-between">
          <div><p className="text-sm font-medium text-gray-800 dark:text-white/90">Sitemap generation</p><p className="mt-1 text-xs text-gray-500 dark:text-gray-400">Local XML preview only. It is not served from this admin interface.</p></div>
          <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300"><Checkbox checked={enabled} onCheckedChange={(checked) => { setEnabled(checked === true); setMessage("Sitemap setting changed in the local draft."); }} />Enable sitemap in preview</label>
        </div>
      </section>

      <section className={cardClass}>
        <div><h2 className="text-base font-semibold text-gray-800 dark:text-white/90">Sitemap configuration</h2><p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Choose the mock content groups intended for inclusion.</p></div>
        <div className="mt-4 grid gap-x-6 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => <label key={category.id} className="flex items-center gap-2.5 text-sm text-gray-700 dark:text-gray-300"><Checkbox checked={category.enabled} onCheckedChange={(checked) => { setCategories((current) => current.map((item) => item.id === category.id ? { ...item, enabled: checked === true } : item)); setMessage("Sitemap configuration changed in the local draft."); }} />Include {category.label}</label>)}
        </div>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <div><label className={labelClass} htmlFor="sitemap-excluded-urls">Exclude specific URLs (one per line)</label><Textarea id="sitemap-excluded-urls" rows={3} value={excludedUrls} onChange={(event) => setExcludedUrls(event.target.value)} placeholder="/internal-page" /></div>
          <div><label className={labelClass} htmlFor="sitemap-excluded-patterns">Exclude URL patterns (one per line)</label><Textarea id="sitemap-excluded-patterns" rows={3} value={excludedPatterns} onChange={(event) => setExcludedPatterns(event.target.value)} placeholder="/private/*" /></div>
        </div>
      </section>

      <section className={cardClass}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div><h2 className="text-base font-semibold text-gray-800 dark:text-white/90">URL management</h2><p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Edit sitemap metadata and choose which URLs enter the generated XML.</p></div>
          <Badge color="gray">{includedUrls.length} included</Badge>
        </div>
        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <Input aria-label="New sitemap URL" value={draftUrl} onChange={(event) => setDraftUrl(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") addUrl(); }} placeholder="https://airfaretravelinfo.com/new-page" />
          <Button onClick={addUrl}>Add URL</Button>
        </div>
        <div className="mt-4 max-w-full overflow-x-auto">
          <table className="w-full min-w-[760px] text-start text-sm">
            <thead><tr className="border-b border-gray-200 text-xs text-gray-500 dark:border-gray-800 dark:text-gray-400"><th className="px-3 py-3 text-start font-medium">URL</th><th className="px-3 py-3 text-start font-medium">Last modified</th><th className="px-3 py-3 text-start font-medium">Frequency</th><th className="px-3 py-3 text-start font-medium">Priority</th><th className="px-3 py-3 text-start font-medium">Included</th><th className="px-3 py-3 text-end font-medium">Action</th></tr></thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {urls.map((item) => <tr key={item.id} className="align-middle">
                <td className="px-3 py-3"><Input aria-label={`Sitemap URL ${item.id}`} className="min-w-64" value={item.url} onChange={(event) => updateUrl(item.id, { url: event.target.value })} /></td>
                <td className="px-3 py-3"><Input aria-label={`Last modified for ${item.url}`} type="date" className="h-9 min-w-36" value={item.lastModified} onChange={(event) => updateUrl(item.id, { lastModified: event.target.value })} /></td>
                <td className="px-3 py-3"><select aria-label={`Change frequency for ${item.url}`} className={controlClass} value={item.frequency} onChange={(event) => updateUrl(item.id, { frequency: event.target.value as Frequency })}>{frequencyOptions.map((frequency) => <option key={frequency} value={frequency}>{frequency}</option>)}</select></td>
                <td className="px-3 py-3"><select aria-label={`Priority for ${item.url}`} className={controlClass} value={item.priority} onChange={(event) => updateUrl(item.id, { priority: Number(event.target.value) })}>{Array.from({ length: 11 }, (_, index) => index / 10).map((priority) => <option key={priority} value={priority}>{priority.toFixed(1)}</option>)}</select></td>
                <td className="px-3 py-3"><Checkbox aria-label={`${item.included ? "Exclude" : "Include"} ${item.url}`} checked={item.included} onCheckedChange={(checked) => updateUrl(item.id, { included: checked === true })} /></td>
                <td className="px-3 py-3 text-end"><Button variant="ghost" size="xs" className="text-red-600 dark:text-red-400" onClick={() => { setUrls((current) => current.filter((entry) => entry.id !== item.id)); setMessage("URL removed from the local registry."); }}>Remove</Button></td>
              </tr>)}
            </tbody>
          </table>
        </div>
      </section>

      <section className={cardClass}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div><h2 className="text-base font-semibold text-gray-800 dark:text-white/90">Generate and preview XML</h2><p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Generate a local XML string from included mock URLs, then inspect or download it.</p></div>
          <div className="flex flex-wrap gap-2"><Button variant="outline" onClick={() => setXmlOpen((current) => !current)}>{xmlOpen ? "Hide XML" : "Preview XML"}</Button><Button variant="outline" onClick={downloadXml}>Download XML</Button><Button onClick={generate}>Generate sitemap</Button></div>
        </div>
        {message && <p role="status" className="mt-3 text-sm text-gray-600 dark:text-gray-300">{message}</p>}
        <div className="mt-4 rounded-xl border border-gray-200 p-4 dark:border-gray-800">
          {validationErrors.length === 0 ? <p className="text-sm text-green-600 dark:text-green-400">Validation passed: {includedUrls.length} included URL{includedUrls.length === 1 ? "" : "s"}, no duplicate URLs, valid priorities, and well-formed generated XML.</p> : <div role="alert"><p className="text-sm font-medium text-red-600 dark:text-red-400">Resolve these validation issues:</p><ul className="mt-2 list-inside list-disc text-sm text-red-600 dark:text-red-400">{validationErrors.map((error) => <li key={error}>{error}</li>)}</ul></div>}
        </div>
        {xmlOpen && <pre className="mt-4 max-h-96 overflow-auto rounded-xl bg-gray-950 p-4 text-xs leading-6 whitespace-pre-wrap text-gray-100">{xml}</pre>}
        <div className="mt-4 flex flex-col gap-2 rounded-xl border border-gray-200 p-4 dark:border-gray-800 sm:flex-row sm:items-center sm:justify-between">
          <div><p className="text-sm font-medium text-gray-800 dark:text-white/90">Google Search Console submission</p><p className="mt-1 text-xs text-gray-500 dark:text-gray-400">Unavailable until a real Search Console integration is connected.</p></div>
          <Button variant="outline" disabled title="Future integration">Submit sitemap</Button>
        </div>
      </section>
    </div>
  );
}
