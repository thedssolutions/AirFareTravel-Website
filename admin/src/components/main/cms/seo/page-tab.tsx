"use client";

import { useCallback, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { resolvePageSeo, scorePageSeo, type PageSeoRecord } from "@/lib/domain/seo-management";
import { useAsyncResource } from "@/hooks/use-async-resource";
import { getSeoPages, saveSeoPages } from "@/services/admin/cms";

const inputClass = "w-full";
const textClass = "text-xs text-gray-500 dark:text-gray-400";

export default function PageSeoTab() {
  const loader = useCallback(() => getSeoPages(), []);
  const remote = useAsyncResource(loader);
  const [draft, setDraft] = useState<PageSeoRecord[] | null>(null);
  const pages = useMemo(() => draft ?? remote.data ?? [], [draft, remote.data]);
  const [selectedId, setSelectedId] = useState("home");
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [indexFilter, setIndexFilter] = useState("all");
  const [scoreFilter, setScoreFilter] = useState("all");
  const [sort, setSort] = useState("name");
  const [pageNumber, setPageNumber] = useState(1);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const active = pages.find((page) => page.id === selectedId) ?? pages[0];
  const analysis = active ? scorePageSeo(active, pages) : null;
  const filtered = useMemo(() => {
    const result = pages.filter((page) => {
      const matchesSearch = `${page.name} ${page.url} ${page.title}`.toLowerCase().includes(search.toLowerCase());
      const matchesType = typeFilter === "all" || page.type === typeFilter;
      const matchesIndex = indexFilter === "all" || (indexFilter === "index" ? page.index : !page.index);
      const score = scorePageSeo(page, pages).score;
      const matchesScore = scoreFilter === "all" || (scoreFilter === "needs-work" ? score < 70 : score >= 70);
      return matchesSearch && matchesType && matchesIndex && matchesScore;
    });
    return result.sort((a, b) => sort === "score" ? scorePageSeo(b, pages).score - scorePageSeo(a, pages).score : a.name.localeCompare(b.name));
  }, [pages, search, typeFilter, indexFilter, scoreFilter, sort]);
  const pageSize = 8;
  const visible = filtered.slice((pageNumber - 1) * pageSize, pageNumber * pageSize);
  const patch = (values: Partial<PageSeoRecord>) => {
    if (active) setDraft((current) => (current ?? pages).map((page) => page.id === active.id ? { ...page, ...values } : page));
  };
  const save = async () => {
    if (!active || saving) return;
    setSaving(true);
    setError("");
    setMessage("");
    try {
      const updated = pages.map((page) => page.id === active.id ? { ...page, updatedAt: new Date().toISOString().slice(0, 10) } : page);
      await saveSeoPages(updated);
      setDraft(null);
      remote.reload();
      setMessage("Page SEO published to the public website.");
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Could not publish page SEO.");
    } finally {
      setSaving(false);
    }
  };
  const bulkIndex = (index: boolean) => {
    setDraft((current) => (current ?? pages).map((page) => selectedIds.includes(page.id) ? { ...page, index, updatedAt: new Date().toISOString().slice(0, 10) } : page));
    setSelectedIds([]); setMessage(`Updated indexing for ${selectedIds.length} pages. Publish Page SEO to apply the changes.`);
  };
  const resolved = active ? resolvePageSeo(active, { titleSuffix: "| AirFare Travel Info", description: "Plan your journey with AirFare Travel Info.", ogImage: "https://www.airfaretravelinfo.com/images/share-default.jpg", siteUrl: "https://www.airfaretravelinfo.com" }) : null;
  const showArticle = active?.type === "Blog";
  const showProduct = active?.type === "Service";

  if (!remote.data) {
    return <p role={remote.error ? "alert" : undefined} className="text-sm text-gray-500">{remote.loading ? "Loading page SEO…" : remote.error?.message ?? "Page SEO settings are unavailable."}</p>;
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-lg font-semibold text-gray-800 dark:text-white/90">Page SEO</h2><p className={textClass}>Publish page metadata to the live website. Changes take effect after publishing.</p></div><div className="flex gap-2"><Button variant="outline" onClick={() => { setDraft(null); remote.reload(); setMessage("Reloaded published page SEO."); }}>Discard changes</Button><Button onClick={save} disabled={saving}>{saving ? "Publishing…" : "Publish page SEO"}</Button></div></div>
      {message && <p aria-live="polite" className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-700 dark:bg-green-500/10 dark:text-green-300">{message}</p>}
      {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-300">{error}</p>}
      <div className="grid gap-5 xl:grid-cols-[minmax(280px,0.85fr)_minmax(0,1.6fr)]">
        <section className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
          <div className="space-y-3"><Input placeholder="Search pages" value={search} onChange={(event) => { setSearch(event.target.value); setPageNumber(1); }} />
            <div className="grid grid-cols-2 gap-2">
              <Select value={typeFilter} onValueChange={(value) => { setTypeFilter(value ?? "all"); setPageNumber(1); }}><SelectTrigger><SelectValue placeholder="Page type" /></SelectTrigger><SelectContent><SelectItem value="all">All page types</SelectItem>{["Homepage", "Service", "Destination", "Company", "Blog", "Legal"].map((type) => <SelectItem key={type} value={type}>{type}</SelectItem>)}</SelectContent></Select>
              <Select value={indexFilter} onValueChange={(value) => setIndexFilter(value ?? "all")}><SelectTrigger><SelectValue placeholder="Indexing" /></SelectTrigger><SelectContent><SelectItem value="all">All indexing</SelectItem><SelectItem value="index">Index</SelectItem><SelectItem value="noindex">No index</SelectItem></SelectContent></Select>
              <Select value={scoreFilter} onValueChange={(value) => setScoreFilter(value ?? "all")}><SelectTrigger><SelectValue placeholder="SEO score" /></SelectTrigger><SelectContent><SelectItem value="all">All scores</SelectItem><SelectItem value="healthy">70 and above</SelectItem><SelectItem value="needs-work">Needs work</SelectItem></SelectContent></Select>
              <Select value={sort} onValueChange={(value) => setSort(value ?? "name")}><SelectTrigger><SelectValue placeholder="Sort" /></SelectTrigger><SelectContent><SelectItem value="name">Sort by name</SelectItem><SelectItem value="score">Lowest score first</SelectItem></SelectContent></Select>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-2 border-b border-gray-100 pb-3 dark:border-gray-800"><Checkbox checked={visible.length > 0 && visible.every((item) => selectedIds.includes(item.id))} onCheckedChange={(checked) => setSelectedIds(checked ? Array.from(new Set([...selectedIds, ...visible.map((item) => item.id)])) : selectedIds.filter((id) => !visible.some((item) => item.id === id)))} /><span className={textClass}>Select visible ({selectedIds.length} selected)</span><Button size="sm" variant="outline" disabled={!selectedIds.length} onClick={() => bulkIndex(false)}>No index</Button><Button size="sm" variant="outline" disabled={!selectedIds.length} onClick={() => bulkIndex(true)}>Index</Button></div>
          <div className="mt-2 space-y-1">{visible.map((page) => { const score = scorePageSeo(page, pages).score; return <div key={page.id} className={`flex items-center gap-3 rounded-lg p-3 transition ${selectedId === page.id ? "bg-brand-50 dark:bg-brand-500/10" : "hover:bg-gray-50 dark:hover:bg-gray-800"}`}><Checkbox aria-label={`Select ${page.name}`} checked={selectedIds.includes(page.id)} onCheckedChange={(checked) => setSelectedIds(checked ? [...selectedIds, page.id] : selectedIds.filter((id) => id !== page.id))} /><button onClick={() => setSelectedId(page.id)} className="flex min-w-0 flex-1 items-center justify-between gap-3 text-start"><span className="min-w-0"><span className="block truncate text-sm font-medium text-gray-800 dark:text-white/90">{page.name}</span><span className={`${textClass} block truncate`}>{page.url} · {page.type}</span></span><span className={`rounded-full px-2 py-1 text-xs font-semibold ${score >= 70 ? "bg-green-50 text-green-700 dark:bg-green-500/10 dark:text-green-300" : "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300"}`}>{score}</span></button></div>; })}</div>
          <div className="mt-3 flex items-center justify-between"><span className={textClass}>{filtered.length} pages · Page {pageNumber} of {Math.max(1, Math.ceil(filtered.length / pageSize))}</span><div className="flex gap-2"><Button size="sm" variant="outline" disabled={pageNumber <= 1} onClick={() => setPageNumber((n) => n - 1)}>Previous</Button><Button size="sm" variant="outline" disabled={pageNumber >= Math.ceil(filtered.length / pageSize)} onClick={() => setPageNumber((n) => n + 1)}>Next</Button></div></div>
        </section>
        {active && resolved && analysis && <div className="space-y-4">
          <section className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900"><div className="mb-4 flex flex-wrap items-center justify-between gap-3"><div><h3 className="font-semibold text-gray-800 dark:text-white/90">Basic SEO</h3><p className={textClass}>Updated {active.updatedAt}</p></div><div className="flex items-center gap-3"><span className="text-2xl font-bold text-brand-600 dark:text-brand-400">{analysis.score}<span className="text-xs font-normal text-gray-500"> / 100</span></span><Button variant="outline" size="sm" onClick={() => { const copy = { ...active, id: `${active.id}-copy-${Date.now()}`, name: `${active.name} copy`, url: `${active.url.replace(/\/$/, "")}-copy`, canonicalUrl: "", updatedAt: new Date().toISOString().slice(0, 10) }; setDraft((current) => [...(current ?? pages), copy]); setSelectedId(copy.id); setMessage("SEO settings duplicated. Publish to save the new record."); }}>Duplicate SEO</Button></div></div>
            <div className="grid gap-4 md:grid-cols-2"><Field><FieldLabel>Page name</FieldLabel><Input className={inputClass} value={active.name} onChange={(e) => patch({ name: e.target.value })} /></Field><Field><FieldLabel>Page URL</FieldLabel><Input className={inputClass} value={active.url} onChange={(e) => patch({ url: e.target.value })} /></Field><Field className="md:col-span-2"><FieldLabel>SEO title <span className={textClass}>{active.title.length}/60</span></FieldLabel><Input value={active.title} onChange={(e) => patch({ title: e.target.value })} /><p className={textClass}>Recommended 30–60 characters.</p></Field><Field className="md:col-span-2"><FieldLabel>Meta description <span className={textClass}>{active.description.length}/160</span></FieldLabel><Textarea rows={3} value={active.description} onChange={(e) => patch({ description: e.target.value })} /><p className={textClass}>Recommended 120–160 characters.</p></Field><Field><FieldLabel>Focus keyword</FieldLabel><Input value={active.focusKeyword} onChange={(e) => patch({ focusKeyword: e.target.value })} /></Field><Field><FieldLabel>Secondary keywords</FieldLabel><Input value={active.secondaryKeywords} onChange={(e) => patch({ secondaryKeywords: e.target.value })} /></Field><Field className="md:col-span-2"><FieldLabel>Canonical URL</FieldLabel><Input value={active.canonicalUrl} onChange={(e) => patch({ canonicalUrl: e.target.value })} /></Field><Field><FieldLabel>Breadcrumb title</FieldLabel><Input value={active.breadcrumbTitle} onChange={(e) => patch({ breadcrumbTitle: e.target.value })} /></Field></div>
            <div className="mt-4 flex flex-wrap gap-5 text-sm"><label className="flex items-center gap-2"><Checkbox checked={active.index} onCheckedChange={(checked) => patch({ index: Boolean(checked) })} />Index</label><label className="flex items-center gap-2"><Checkbox checked={active.follow} onCheckedChange={(checked) => patch({ follow: Boolean(checked) })} />Follow links</label><span className={textClass}>Meta robots: {resolved.robots}</span></div>
          </section>
          <section className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900"><h3 className="mb-4 font-semibold text-gray-800 dark:text-white/90">Social metadata</h3><div className="grid gap-4 md:grid-cols-2"><Field><FieldLabel>Open Graph title</FieldLabel><Input value={active.ogTitle} onChange={(e) => patch({ ogTitle: e.target.value })} placeholder={resolved.title} /></Field><Field><FieldLabel>Open Graph description</FieldLabel><Input value={active.ogDescription} onChange={(e) => patch({ ogDescription: e.target.value })} placeholder={resolved.description} /></Field><Field><FieldLabel>Open Graph image URL</FieldLabel><Input value={active.ogImage} onChange={(e) => patch({ ogImage: e.target.value })} /></Field><Field><FieldLabel>Image alt text</FieldLabel><Input value={active.ogImageAlt} onChange={(e) => patch({ ogImageAlt: e.target.value })} /></Field><Field><FieldLabel>Open Graph type</FieldLabel><select className="h-11 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-800 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90" value={active.ogType} onChange={(e) => patch({ ogType: e.target.value as PageSeoRecord["ogType"] })}><option value="website">Website</option><option value="article">Article</option><option value="product">Product</option></select></Field><Field><FieldLabel>Twitter/X card type</FieldLabel><select className="h-11 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-800 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90" value={active.twitterCard} onChange={(e) => patch({ twitterCard: e.target.value as PageSeoRecord["twitterCard"] })}><option value="summary">Summary</option><option value="summary_large_image">Large image</option></select></Field><Field><FieldLabel>Twitter/X title</FieldLabel><Input value={active.twitterTitle} onChange={(e) => patch({ twitterTitle: e.target.value })} placeholder={resolved.ogTitle} /></Field><Field><FieldLabel>Twitter/X description</FieldLabel><Input value={active.twitterDescription} onChange={(e) => patch({ twitterDescription: e.target.value })} placeholder={resolved.ogDescription} /></Field><Field className="md:col-span-2"><FieldLabel>Twitter/X image URL</FieldLabel><Input value={active.twitterImage} onChange={(e) => patch({ twitterImage: e.target.value })} placeholder={resolved.ogImage} /></Field></div></section>
          <section className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900"><h3 className="mb-3 font-semibold text-gray-800 dark:text-white/90">Advanced SEO and structured data</h3><div className="space-y-4"><Field><FieldLabel>Custom meta tags (one name/content pair per line)</FieldLabel><Textarea rows={3} value={active.customMetaTags} onChange={(e) => patch({ customMetaTags: e.target.value })} placeholder="name=description | content=..." /></Field><Field><FieldLabel>Custom robots directives</FieldLabel><Input value={active.customRobotsDirectives} onChange={(e) => patch({ customRobotsDirectives: e.target.value })} placeholder="max-snippet:160, max-image-preview:large" /></Field><div className="grid gap-2 sm:grid-cols-2">{["Breadcrumb schema", "FAQ schema", ...(showArticle ? ["Article schema"] : []), ...(showProduct ? ["Product schema"] : [])].map((item) => <label key={item} className="flex items-center gap-2 text-sm"><Checkbox checked={active.structuredDataOptions.includes(item)} onCheckedChange={(checked) => patch({ structuredDataOptions: checked ? [...active.structuredDataOptions, item] : active.structuredDataOptions.filter((option) => option !== item) })} />{item}</label>)}</div><Field><FieldLabel>Custom JSON-LD schema</FieldLabel><Textarea rows={7} className="font-mono text-xs" spellCheck={false} value={active.customJsonLd} onChange={(e) => patch({ customJsonLd: e.target.value })} placeholder={'{\n  "@context": "https://schema.org",\n  "@type": "WebPage"\n}'} /></Field><Button variant="outline" size="sm" onClick={() => { try { if (active.customJsonLd.trim()) { const parsed: unknown = JSON.parse(active.customJsonLd); if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) throw new Error("Expected a JSON object."); } setMessage("Advanced metadata JSON is valid."); } catch (error) { setMessage(error instanceof Error ? error.message : "Invalid JSON."); } }}>Validate JSON-LD</Button></div><p className={`${textClass} mt-3`}>Structured data settings are preview-only; they are not published into website markup.</p></section>
          <section className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900"><div className="mb-3 flex items-center justify-between"><h3 className="font-semibold text-gray-800 dark:text-white/90">Rule-based SEO checks</h3><span className={textClass}>{analysis.passed}/{analysis.checks.length} checks passed</span></div><div className="grid gap-2 sm:grid-cols-2">{analysis.checks.map((check) => <p key={check.label} className={`rounded-lg px-3 py-2 text-xs ${check.passed ? "bg-green-50 text-green-700 dark:bg-green-500/10 dark:text-green-300" : "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300"}`}>{check.passed ? "✓" : "•"} {check.label}</p>)}</div></section>
          <section className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900"><h3 className="mb-3 font-semibold text-gray-800 dark:text-white/90">Search and social previews</h3><div className="grid gap-3 lg:grid-cols-2"><Preview title={resolved.title} description={resolved.description} url={resolved.canonical} label="Google desktop" /><Preview title={resolved.title} description={resolved.description} url={resolved.canonical} label="Google mobile" /><Preview title={resolved.ogTitle} description={resolved.ogDescription} url={resolved.canonical} label="Facebook" /><Preview title={active.twitterTitle || resolved.ogTitle} description={active.twitterDescription || resolved.ogDescription} url={resolved.canonical} label="Twitter / X" /></div></section>
        </div>}
      </div>
      <p className={textClass}>Scores check the configured metadata only; they do not represent Google rankings, search volume, or performance data.</p>
    </div>
  );
}

function Preview({ title, description, url, label }: { title: string; description: string; url: string; label: string }) {
  return <div className="min-w-0 rounded-lg border border-gray-200 p-3 dark:border-gray-800"><p className="mb-2 text-xs font-medium uppercase tracking-wide text-gray-400">{label}</p><p className="truncate text-xs text-gray-500">{url}</p><p className="mt-1 line-clamp-1 text-base text-brand-600 dark:text-brand-400">{title || "Add a page title"}</p><p className="mt-1 line-clamp-2 text-sm text-gray-600 dark:text-gray-300">{description || "Add a meta description for the preview."}</p></div>;
}
