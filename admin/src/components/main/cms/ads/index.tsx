"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";
import ConfirmDialog from "@/components/main/shared/confirm-dialog";
import StatusBadge from "@/components/main/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useAsyncResource } from "@/hooks/use-async-resource";
import { FloppyDiscIcon, PencilIcon, PlusIcon, TagIcon, TrashBinIcon } from "@/icons";
import type { AdsSettings, TravelAd, TravelAdCategory } from "@/lib/domain/types";
import { getAds, saveAds } from "@/services/admin/cms";
import ImageUploadField from "../shared/image-upload-field";

const CATEGORIES: { value: TravelAdCategory; label: string }[] = [
  { value: "HOTELS", label: "Hotels" },
  { value: "FLIGHTS", label: "Flights" },
  { value: "BUS", label: "Bus" },
  { value: "CRUISE", label: "Cruise" },
];

type AdForm = Omit<TravelAd, "id">;
type AdsDraft = Omit<AdsSettings, "status" | "updatedAt">;

const EMPTY_AD: AdForm = {
  category: "HOTELS",
  eyebrow: "Exclusive travel offer",
  title: "",
  description: "",
  imageUrl: "",
  buttonLabel: "View deals",
  linkUrl: "/holidays",
  enabled: true,
};

function isWebUrl(value: string) {
  return /^https?:\/\/\S+$/i.test(value);
}

export default function AdsManager() {
  const loader = useCallback(() => getAds(), []);
  const remote = useAsyncResource(loader);
  const [draft, setDraft] = useState<AdsDraft | null>(null);
  const [form, setForm] = useState<AdForm>(EMPTY_AD);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (remote.data && !draft) {
      setDraft({
        enabled: remote.data.enabled,
        autoRotate: remote.data.autoRotate,
        intervalSeconds: remote.data.intervalSeconds,
        items: remote.data.items,
      });
    }
  }, [draft, remote.data]);

  const settings = draft ?? (remote.data ? {
    enabled: remote.data.enabled,
    autoRotate: remote.data.autoRotate,
    intervalSeconds: remote.data.intervalSeconds,
    items: remote.data.items,
  } : null);
  const deleteTarget = settings?.items.find((item) => item.id === deleteId);

  function resetForm() {
    setForm(EMPTY_AD);
    setEditingId(null);
    setFormOpen(false);
  }

  function editAd(ad: TravelAd) {
    const { id, ...values } = ad;
    setEditingId(id);
    setForm(values);
    setFormOpen(true);
    setMessage("");
  }

  function submitAd(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!settings) return;
    const linkUrl = form.linkUrl.trim();
    const relativeLink = linkUrl.startsWith("/") && !linkUrl.startsWith("//") && !linkUrl.includes("\\");
    if (!relativeLink && !isWebUrl(linkUrl)) {
      setMessage("Enter a relative path (such as /holidays) or a valid https:// URL for the ad button.");
      return;
    }

    const nextAd: TravelAd = { ...form, linkUrl, id: editingId ?? crypto.randomUUID() };
    const items = editingId
      ? settings.items.map((item) => item.id === editingId ? nextAd : item)
      : [...settings.items, nextAd];
    setDraft({ ...settings, items });
    resetForm();
    setMessage("Ad added to the draft. Save changes to publish it.");
  }

  async function save() {
    if (!settings) return;
    setSaving(true);
    setMessage("");
    try {
      await saveAds(settings, "PUBLISHED");
      setMessage("Ads published successfully.");
      remote.reload();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not save ads.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <TagIcon className="size-5 text-brand-500" aria-hidden="true" />
            <h1 className="text-xl font-semibold text-gray-900 dark:text-white">Homepage promotional ads</h1>
          </div>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Ads appear after the homepage hero and rotate automatically until visitors close them.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {remote.data && <StatusBadge value={remote.data.status} />}
          <Button onClick={() => void save()} disabled={!settings || saving}>
            <FloppyDiscIcon className="size-4" aria-hidden="true" />
            {saving ? "Publishing…" : "Save and publish"}
          </Button>
        </div>
      </div>

      {message && (
        <p role="status" className="rounded-lg border border-blue-200 bg-blue-50 p-3 text-sm text-blue-800 dark:border-blue-900 dark:bg-blue-950/30 dark:text-blue-200">
          {message}
        </p>
      )}
      {remote.error && (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">
          Could not load ads: {remote.error.message}
        </p>
      )}
      {remote.loading && !settings ? (
        <p role="status" className="text-sm text-gray-500">Loading ads…</p>
      ) : settings ? (
        <>
          <section className="grid gap-4 rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900 sm:grid-cols-2">
            <label className="flex items-center justify-between gap-4">
              <span>
                <span className="block text-sm font-medium text-gray-900 dark:text-white">Show ads on homepage</span>
                <span className="text-xs text-gray-500">Turn the entire ad carousel on or off.</span>
              </span>
              <Switch
                checked={settings.enabled}
                aria-label="Show ads on homepage"
                onCheckedChange={(checked) => setDraft({ ...settings, enabled: Boolean(checked) })}
              />
            </label>
            <label className="flex items-center justify-between gap-4">
              <span>
                <span className="block text-sm font-medium text-gray-900 dark:text-white">Auto-rotate ads</span>
                <span className="text-xs text-gray-500">Automatically move to the next enabled ad.</span>
              </span>
              <Switch
                checked={settings.autoRotate}
                aria-label="Auto-rotate ads"
                onCheckedChange={(checked) => setDraft({ ...settings, autoRotate: Boolean(checked) })}
              />
            </label>
            <label className="max-w-xs text-sm font-medium text-gray-700 dark:text-gray-300">
              Rotate every
              <select
                value={settings.intervalSeconds}
                onChange={(event) => setDraft({ ...settings, intervalSeconds: Number(event.target.value) })}
                className="mt-1 block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-950 dark:text-white"
              >
                {[3, 5, 7, 10, 15].map((seconds) => <option key={seconds} value={seconds}>{seconds} seconds</option>)}
              </select>
            </label>
          </section>

          <section className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-semibold text-gray-900 dark:text-white">Ad slides ({settings.items.length})</h2>
                <p className="text-sm text-gray-500">Only enabled slides are shown to visitors.</p>
              </div>
              <Button variant="outline" onClick={() => { setForm(EMPTY_AD); setEditingId(null); setFormOpen(true); setMessage(""); }}>
                <PlusIcon className="size-4" aria-hidden="true" />
                Add ad
              </Button>
            </div>

            {settings.items.length === 0 ? (
              <p className="rounded-lg border border-dashed border-gray-300 p-6 text-center text-sm text-gray-500 dark:border-gray-700">
                No ads added yet. Add a slide, then save and publish it.
              </p>
            ) : (
              <div className="space-y-3">
                {settings.items.map((ad) => (
                  <article key={ad.id} className="flex flex-wrap items-center gap-4 rounded-lg border border-gray-200 p-3 dark:border-gray-800">
                    {isWebUrl(ad.imageUrl) ? (
                      <Image src={ad.imageUrl} alt="" width={112} height={72} unoptimized className="h-16 w-24 rounded-md object-cover" />
                    ) : (
                      <div className="flex h-16 w-24 items-center justify-center rounded-md bg-gray-100 text-xs text-gray-400 dark:bg-gray-800">No image</div>
                    )}
                    <div className="min-w-48 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-medium text-gray-900 dark:text-white">{ad.title}</h3>
                        <StatusBadge value={ad.enabled ? "PUBLISHED" : "DRAFT"} />
                        <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-600 dark:bg-gray-800 dark:text-gray-300">
                          {CATEGORIES.find(({ value }) => value === ad.category)?.label}
                        </span>
                      </div>
                      <p className="mt-1 line-clamp-2 text-sm text-gray-500">{ad.description}</p>
                    </div>
                    <div className="flex items-center gap-1">
                      <Switch
                        checked={ad.enabled}
                        aria-label={`Enable ${ad.title}`}
                        onCheckedChange={(checked) => setDraft({
                          ...settings,
                          items: settings.items.map((item) => item.id === ad.id ? { ...item, enabled: Boolean(checked) } : item),
                        })}
                      />
                      <Button variant="ghost" size="icon-sm" aria-label={`Edit ${ad.title}`} onClick={() => editAd(ad)}>
                        <PencilIcon className="size-4" />
                      </Button>
                      <Button variant="ghost" size="icon-sm" className="text-red-600 hover:text-red-700" aria-label={`Delete ${ad.title}`} onClick={() => setDeleteId(ad.id)}>
                        <TrashBinIcon className="size-4" />
                      </Button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>

          {formOpen && (
            <section className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
              <h2 className="mb-4 font-semibold text-gray-900 dark:text-white">{editingId ? "Edit ad slide" : "Add ad slide"}</h2>
              <form className="grid gap-4 sm:grid-cols-2" onSubmit={submitAd}>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Category
                  <select value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value as TravelAdCategory })} className="mt-1 block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 dark:border-gray-700 dark:bg-gray-950 dark:text-white">
                    {CATEGORIES.map((category) => <option key={category.value} value={category.value}>{category.label}</option>)}
                  </select>
                </label>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Eyebrow
                  <input value={form.eyebrow} onChange={(event) => setForm({ ...form, eyebrow: event.target.value })} maxLength={70} className="mt-1 block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 dark:border-gray-700 dark:bg-gray-950 dark:text-white" />
                </label>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Ad title
                  <input required value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} maxLength={120} className="mt-1 block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 dark:border-gray-700 dark:bg-gray-950 dark:text-white" />
                </label>
                <div className="space-y-2 sm:col-span-2">
                  <ImageUploadField
                    label="Ad photo"
                    value={form.imageUrl}
                    onChange={(imageUrl) => setForm({ ...form, imageUrl })}
                  />
                  {form.imageUrl && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="text-red-600 hover:text-red-700"
                      onClick={() => setForm({ ...form, imageUrl: "" })}
                    >
                      Remove photo from this ad
                    </Button>
                  )}
                </div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300 sm:col-span-2">
                  Description
                  <textarea required value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} maxLength={240} rows={2} className="mt-1 block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 dark:border-gray-700 dark:bg-gray-950 dark:text-white" />
                </label>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Button text
                  <input required value={form.buttonLabel} onChange={(event) => setForm({ ...form, buttonLabel: event.target.value })} maxLength={40} className="mt-1 block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 dark:border-gray-700 dark:bg-gray-950 dark:text-white" />
                </label>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Button link
                  <input required value={form.linkUrl} onChange={(event) => setForm({ ...form, linkUrl: event.target.value })} placeholder="/holidays or https://…" className="mt-1 block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 dark:border-gray-700 dark:bg-gray-950 dark:text-white" />
                </label>
                <label className="flex items-center gap-3 text-sm font-medium text-gray-700 dark:text-gray-300">
                  <Switch checked={form.enabled} aria-label="Enable this ad" onCheckedChange={(checked) => setForm({ ...form, enabled: Boolean(checked) })} />
                  Enable this ad
                </label>
                <div className="flex justify-end gap-2 sm:col-span-2">
                  <Button type="button" variant="outline" onClick={resetForm}>Cancel</Button>
                  <Button type="submit">{editingId ? "Update ad" : "Add ad"}</Button>
                </div>
              </form>
            </section>
          )}
        </>
      ) : null}

      <ConfirmDialog
        open={deleteId !== null}
        onOpenChange={(open) => !open && setDeleteId(null)}
        title="Delete this ad?"
        description={`"${deleteTarget?.title ?? ""}" will be removed when you save and publish changes.`}
        confirmLabel="Delete ad"
        onConfirm={() => {
          if (settings && deleteId) {
            setDraft({ ...settings, items: settings.items.filter((item) => item.id !== deleteId) });
            setMessage("Ad removed from the draft. Save changes to publish.");
          }
          setDeleteId(null);
        }}
      />
    </div>
  );
}
