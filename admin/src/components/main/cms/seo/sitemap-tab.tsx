"use client";

import { useCallback, useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAsyncResource } from "@/hooks/use-async-resource";
import type { SeoSitemapSettings, SeoSitemapUrl, SitemapFrequency } from "@/lib/domain/seo-management";
import { getSeoSitemap, saveSeoSitemap } from "@/services/admin/cms";

const sitemapUrl = "https://www.airfaretravelinfo.com/sitemap.xml";
const siteOrigin = new URL(sitemapUrl).origin;
const frequencyOptions: SitemapFrequency[] = ["always", "hourly", "daily", "weekly", "monthly", "yearly", "never"];
const controlClass = "h-10 rounded-lg border border-gray-300 bg-white px-6 text-sm text-gray-800 shadow-theme-xs outline-hidden focus:border-brand-300 focus:ring-3 focus:ring-brand-500/20 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90";
const labelClass = "mb-1.5 block text-xs font-medium text-gray-600 dark:text-gray-400";
const cardClass = "rounded-2xl border border-gray-200 bg-white p-5 shadow-theme-xs dark:border-gray-800 dark:bg-white/[0.03] sm:p-6";

function escapeXml(value: string): string {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&apos;");
}

function buildXml(urls: SeoSitemapUrl[]): string {
  const entries = urls.filter((item) => item.included).map((item) => [
    "  <url>",
    `    <loc>${escapeXml(item.url)}</loc>`,
    ...(item.lastModified ? [`    <lastmod>${escapeXml(item.lastModified)}</lastmod>`] : []),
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
  const loader = useCallback(() => getSeoSitemap(), []);
  const remote = useAsyncResource(loader);
  const [draft, setDraft] = useState<SeoSitemapSettings | null>(null);
  const [draftUrl, setDraftUrl] = useState("");
  const [xmlOpen, setXmlOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const settings = draft ?? remote.data;
  const urls = useMemo(() => settings?.urls ?? [], [settings]);
  const categories = useMemo(() => settings?.categories ?? [], [settings]);
  const enabled = settings?.enabled ?? true;
  const excludedUrls = settings?.excludedUrls ?? "";
  const excludedPatternsText = settings?.excludedPatterns.join("\n") ?? "";
  const generatedAt = settings?.generatedAt ?? "";
  const activeCategoryIds = useMemo(() => new Set(categories.filter((item) => item.enabled).map((item) => item.id)), [categories]);
  const includedUrls = useMemo(() => urls.filter((item) => enabled && item.included && activeCategoryIds.has(item.categoryId) && !matchesExclusion(item.url, `${excludedUrls}\n${excludedPatternsText}`)), [urls, enabled, activeCategoryIds, excludedUrls, excludedPatternsText]);
  const xml = useMemo(() => buildXml(includedUrls), [includedUrls]);
  const validationErrors = useMemo(() => {
    const errors: string[] = [];
    for (const item of includedUrls) {
      try {
        const parsed = new URL(item.url);
        if (!/^https?:$/.test(parsed.protocol) || parsed.origin !== siteOrigin || parsed.search || parsed.hash) {
          errors.push(`${item.url} must be a URL on the Airfare Travel website without a query or hash.`);
        }
      } catch {
        errors.push(`${item.url || "A URL"} is not a valid absolute URL.`);
      }
      if (!Number.isFinite(item.priority) || item.priority < 0 || item.priority > 1) errors.push(`${item.url} has an invalid priority.`);
    }
    if (new Set(includedUrls.map((item) => item.url)).size !== includedUrls.length) errors.push("Duplicate URLs are included.");
    return errors;
  }, [includedUrls]);

  function updateSettings(updates: Partial<SeoSitemapSettings>) {
    if (!settings) return;
    setDraft((current) => ({ ...(current ?? settings), ...updates }));
    setMessage("Unsaved sitemap changes.");
  }

  function updateUrl(id: string, updates: Partial<SeoSitemapUrl>) {
    updateSettings({ urls: urls.map((item) => item.id === id ? { ...item, ...updates } : item) });
  }

  function addUrl() {
    const next = draftUrl.trim();
    if (!next) return;
    try {
      const parsed = new URL(next);
      if (!/^https?:$/.test(parsed.protocol) || parsed.origin !== siteOrigin || parsed.search || parsed.hash) throw new Error("invalid sitemap URL");
    } catch {
      setMessage("Enter a valid URL on the Airfare Travel website.");
      return;
    }
    if (urls.some((item) => item.url === next)) {
      setMessage("That URL is already in the sitemap list.");
      return;
    }
    updateSettings({ urls: [...urls, { id: `custom-${Date.now()}`, url: next, lastModified: "", frequency: "monthly", priority: 0.5, included: true, categoryId: "pages" }] });
    setDraftUrl("");
    setMessage("URL added to the sitemap draft.");
  }

  async function publish() {
    if (!settings || saving || validationErrors.length) return;
    setSaving(true);
    setMessage("");
    try {
      await saveSeoSitemap({ ...settings, generatedAt: new Date().toISOString() });
      setDraft(null);
      remote.reload();
      setMessage("Sitemap changes published to the public website.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not publish sitemap changes.");
    } finally {
      setSaving(false);
    }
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
    setMessage("XML preview downloaded.");
  }

  function generate() {
    updateSettings({ generatedAt: new Date().toISOString() });
    setMessage(validationErrors.length ? "Preview updated; fix the validation issues below before publishing." : "Sitemap preview generated. Publish changes to update the public sitemap.");
  }

  if (!settings) {
    return <p role={remote.error ? "alert" : undefined} className="text-sm text-gray-500">{remote.loading ? "Loading sitemap settings…" : remote.error?.message ?? "Sitemap settings are unavailable."}</p>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 rounded-xl border border-brand-200 bg-brand-50 p-4 dark:border-brand-500/20 dark:bg-brand-500/10 sm:flex-row sm:items-center sm:justify-between">
        <div><p className="font-medium text-gray-800 dark:text-white/90">Public sitemap settings</p><p className="mt-1 text-sm text-gray-600 dark:text-gray-400">Publish the configuration to update sitemap.xml. Current draft edits are not live yet.</p></div>
        <div className="flex gap-2"><Button variant="outline" onClick={() => { setDraft(null); remote.reload(); setMessage("Reloaded published sitemap settings."); }}>Discard changes</Button><Button onClick={publish} disabled={saving || validationErrors.length > 0}>{saving ? "Publishing…" : "Publish sitemap"}</Button><Badge color={enabled ? "success" : "gray"}>{enabled ? "Enabled" : "Disabled"}</Badge></div>
      </div>

      <section className={cardClass}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div><h2 className="text-base font-semibold text-gray-800 dark:text-white/90">Sitemap overview</h2><p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Review the configured URLs and publication status.</p></div>
          <Button variant="outline" size="sm" onClick={copySitemapUrl}>Copy sitemap URL</Button>
        </div>
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <Metric label="Sitemap URL" value="sitemap.xml" detail={sitemapUrl} />
          <Metric label="Configured URLs" value={String(urls.length)} detail="Manually managed URLs" />
          <Metric label="Included URLs" value={String(includedUrls.length)} detail={`${urls.length - includedUrls.length} excluded from the preview`} />
          <Metric label="Last published" value={generatedAt ? new Date(generatedAt).toLocaleDateString() : "Not published"} detail="Dynamic blog, package and destination URLs are added by the website." />
        </div>
        <div className="mt-5 flex flex-col gap-3 rounded-xl bg-gray-50 p-4 dark:bg-gray-800/50 sm:flex-row sm:items-center sm:justify-between">
          <div><p className="text-sm font-medium text-gray-800 dark:text-white/90">Sitemap generation</p><p className="mt-1 text-xs text-gray-500 dark:text-gray-400">The public sitemap updates when you publish these settings.</p></div>
          <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300"><Checkbox checked={enabled} onCheckedChange={(checked) => updateSettings({ enabled: checked === true })} />Enable sitemap</label>
        </div>
      </section>

      <section className={cardClass}>
        <div><h2 className="text-base font-semibold text-gray-800 dark:text-white/90">Sitemap configuration</h2><p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Choose which page groups the public sitemap should include.</p></div>
        <div className="mt-4 grid gap-x-6 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => <label key={category.id} className="flex items-center gap-2.5 text-sm text-gray-700 dark:text-gray-300"><Checkbox checked={category.enabled} onCheckedChange={(checked) => updateSettings({ categories: categories.map((item) => item.id === category.id ? { ...item, enabled: checked === true } : item) })} />Include {category.label}</label>)}
        </div>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <div><label className={labelClass} htmlFor="sitemap-excluded-urls">Exclude specific URLs (one per line)</label><Textarea id="sitemap-excluded-urls" rows={3} value={excludedUrls} onChange={(event) => updateSettings({ excludedUrls: event.target.value })} placeholder="/internal-page" /></div>
          <div><label className={labelClass} htmlFor="sitemap-excluded-patterns">Exclude URL patterns (one per line)</label><Textarea id="sitemap-excluded-patterns" rows={3} value={excludedPatternsText} onChange={(event) => updateSettings({ excludedPatterns: event.target.value.split(/\r?\n/) })} placeholder="/private/*" /></div>
        </div>
      </section>

      <section className={cardClass}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div><h2 className="text-base font-semibold text-gray-800 dark:text-white/90">URL management</h2><p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Edit sitemap metadata and choose which URLs enter the generated XML.</p></div>
          <Badge color="gray">{includedUrls.length} included</Badge>
        </div>
        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <Input aria-label="New sitemap URL" value={draftUrl} onChange={(event) => setDraftUrl(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") addUrl(); }} placeholder="https://www.airfaretravelinfo.com/new-page" />
          <Button onClick={addUrl}>Add URL</Button>
        </div>
        <div className="mt-4 max-w-full overflow-x-auto">
          <table className="w-full min-w-[760px] text-start text-sm">
            <thead><tr className="border-b border-gray-200 text-xs text-gray-500 dark:border-gray-800 dark:text-gray-400"><th className="px-3 py-3 text-start font-medium">URL</th><th className="px-3 py-3 text-start font-medium">Last modified</th><th className="px-3 py-3 text-start font-medium">Frequency</th><th className="px-3 py-3 text-start font-medium">Priority</th><th className="px-3 py-3 text-start font-medium">Included</th><th className="px-3 py-3 text-end font-medium">Action</th></tr></thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {urls.map((item) => <tr key={item.id} className="align-middle">
                <td className="px-3 py-3"><Input aria-label={`Sitemap URL ${item.id}`} className="min-w-64" value={item.url} onChange={(event) => updateUrl(item.id, { url: event.target.value })} /></td>
                <td className="px-3 py-3"><Input aria-label={`Last modified for ${item.url}`} type="date" className="h-9 min-w-36" value={item.lastModified} onChange={(event) => updateUrl(item.id, { lastModified: event.target.value })} /></td>
                <td className="px-3 py-3"><select aria-label={`Change frequency for ${item.url}`} className={controlClass} value={item.frequency} onChange={(event) => updateUrl(item.id, { frequency: event.target.value as SitemapFrequency })}>{frequencyOptions.map((frequency) => <option key={frequency} value={frequency}>{frequency}</option>)}</select></td>
                <td className="px-3 py-3"><select aria-label={`Priority for ${item.url}`} className={controlClass} value={item.priority} onChange={(event) => updateUrl(item.id, { priority: Number(event.target.value) })}>{Array.from({ length: 11 }, (_, index) => index / 10).map((priority) => <option key={priority} value={priority}>{priority.toFixed(1)}</option>)}</select></td>
                <td className="px-3 py-3"><Checkbox aria-label={`${item.included ? "Exclude" : "Include"} ${item.url}`} checked={item.included} onCheckedChange={(checked) => updateUrl(item.id, { included: checked === true })} /></td>
                <td className="px-3 py-3 text-end"><Button variant="ghost" size="xs" className="text-red-600 dark:text-red-400" onClick={() => updateSettings({ urls: urls.filter((entry) => entry.id !== item.id) })}>Remove</Button></td>
              </tr>)}
            </tbody>
          </table>
        </div>
      </section>

      <section className={cardClass}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div><h2 className="text-base font-semibold text-gray-800 dark:text-white/90">Generate and preview XML</h2><p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Preview the configured URLs. Published blogs, holiday packages and destinations are added automatically on the public website.</p></div>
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
