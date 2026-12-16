"use client";

import { useCallback, useState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useAsyncResource } from "@/hooks/use-async-resource";
import type { SeoGlobalSettings } from "@/lib/domain/types";
import { getSeoSettings, saveSeoSettings } from "@/services/admin/cms";

export default function SettingsTab() {
  const loader = useCallback(() => getSeoSettings(), []);
  const remote = useAsyncResource(loader);
  const [draft, setDraft] = useState<SeoGlobalSettings | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const settings = draft ?? remote.data;
  const dirty = Boolean(draft && remote.data && JSON.stringify(draft) !== JSON.stringify(remote.data));

  const update = (changes: Partial<SeoGlobalSettings>) => {
    if (settings) setDraft({ ...settings, ...changes });
  };

  const save = async () => {
    if (!settings) return;
    setSaving(true);
    setMessage(null);
    try {
      await saveSeoSettings(settings);
      setDraft(null);
      remote.reload();
      setMessage("SEO defaults published to the public website.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not save SEO settings.");
    } finally {
      setSaving(false);
    }
  };

  if (!settings) {
    return <p className="text-sm text-gray-500">{remote.loading ? "Loading SEO settings…" : remote.error?.message ?? "SEO settings are unavailable."}</p>;
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-base font-semibold text-gray-800 dark:text-white/90">Global SEO defaults</h2>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          These values are saved in MongoDB and used by the public website where a page does not define its own metadata.
        </p>
      </div>
      <div className="grid gap-5 rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/3">
        <Field>
          <FieldLabel>Site title suffix</FieldLabel>
          <Input value={settings.siteTitleSuffix} onChange={(event) => update({ siteTitleSuffix: event.target.value })} />
        </Field>
        <Field>
          <FieldLabel>Default meta description</FieldLabel>
          <Input value={settings.defaultDescription} onChange={(event) => update({ defaultDescription: event.target.value })} />
        </Field>
        <Field>
          <FieldLabel>Default Open Graph image URL</FieldLabel>
          <Input value={settings.defaultOgImageUrl} placeholder="Paste an uploaded image URL" onChange={(event) => update({ defaultOgImageUrl: event.target.value })} />
        </Field>
      </div>
      {message && (
        <Alert variant={message.includes("published") ? "info" : "destructive"}>
          <AlertDescription>{message}</AlertDescription>
        </Alert>
      )}
      <div className="flex justify-end">
        <Button onClick={save} disabled={!dirty || saving}>
          {saving ? "Publishing…" : "Publish SEO defaults"}
        </Button>
      </div>
    </div>
  );
}
