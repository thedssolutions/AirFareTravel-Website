"use client";

import { useCallback, useState } from "react";
import ReorderList from "@/components/main/shared/reorder-list";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useAsyncResource } from "@/hooks/use-async-resource";
import { createLocalId } from "@/lib/ids";
import type { FooterColumn, FooterSettings, PublishStatus } from "@/lib/domain/types";
import { getFooter, saveFooter } from "@/services/admin/cms";
import LinkListEditor from "../shared/link-list-editor";
import PublishBar from "../shared/publish-bar";
import SettingsCard from "../shared/section-card";
import { useCmsDraft } from "../shared/use-cms-draft";

export default function FooterCms() {
  const loader = useCallback(() => getFooter(), []);
  const remote = useAsyncResource(loader);
  const draft = useCmsDraft<FooterSettings>(remote.data, remote.data?.status ?? "PUBLISHED");
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const settings = draft.current;

  const save = async (status: PublishStatus) => {
    if (!settings) return;
    setPending(true);
    setMessage(null);
    try {
      await saveFooter(settings, status);
      draft.clearDraft();
      remote.reload();
      setMessage(status === "PUBLISHED" ? "Footer published." : "Draft saved.");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Save failed");
    } finally {
      setPending(false);
    }
  };

  if (!settings) return <p className="text-sm text-gray-500">{remote.loading ? "Loading footer…" : "Footer unavailable."}</p>;

  const patch = (changes: Partial<FooterSettings>) => draft.update({ ...settings, ...changes });
  const updateColumn = (id: string, changes: Partial<FooterColumn>) =>
    patch({ columns: settings.columns.map((column) => (column.id === id ? { ...column, ...changes } : column)) });

  return (
    <div className="space-y-6">
      <PublishBar status={draft.status} pending={pending} message={message} onSaveDraft={() => save("DRAFT")} onPublish={() => save("PUBLISHED")} />

      <SettingsCard title="Company details">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Field>
            <FieldLabel>Footer logo URL</FieldLabel>
            <Input value={settings.logoUrl} placeholder="https://…" onChange={(e) => patch({ logoUrl: e.target.value })} />
          </Field>
          <Field>
            <FieldLabel>Copyright text</FieldLabel>
            <Input value={settings.copyrightText} onChange={(e) => patch({ copyrightText: e.target.value })} />
          </Field>
          <Field className="md:col-span-2">
            <FieldLabel>Company description</FieldLabel>
            <Textarea rows={3} value={settings.description} onChange={(e) => patch({ description: e.target.value })} />
          </Field>
          <Field>
            <FieldLabel>Address</FieldLabel>
            <Input value={settings.address} onChange={(e) => patch({ address: e.target.value })} />
          </Field>
          <Field>
            <FieldLabel>Phone</FieldLabel>
            <Input value={settings.phone} onChange={(e) => patch({ phone: e.target.value })} />
          </Field>
          <Field>
            <FieldLabel>Email</FieldLabel>
            <Input value={settings.email} onChange={(e) => patch({ email: e.target.value })} />
          </Field>
          <Field>
            <FieldLabel>Payment icon URLs (one per line)</FieldLabel>
            <Textarea
              rows={3}
              value={settings.paymentIconUrls.join("\n")}
              onChange={(e) => patch({ paymentIconUrls: e.target.value.split("\n").map((u) => u.trim()).filter(Boolean) })}
            />
          </Field>
        </div>
      </SettingsCard>

      <SettingsCard title="Footer columns" desc="Each column holds its own links. Drag or use the arrows to reorder.">
        <div className="space-y-6">
          <ReorderList
            items={settings.columns}
            onChange={(columns) => patch({ columns })}
            renderItem={(column) => (
              <div className="space-y-4">
                <div className="flex flex-wrap items-end gap-4">
                  <Field className="min-w-48 flex-1">
                    <FieldLabel>Column title</FieldLabel>
                    <Input value={column.title} onChange={(e) => updateColumn(column.id, { title: e.target.value })} />
                  </Field>
                  <Field>
                    <FieldLabel>Visible</FieldLabel>
                    <Switch className="self-start" checked={column.enabled} onCheckedChange={(checked) => updateColumn(column.id, { enabled: Boolean(checked) })} />
                  </Field>
                  <Button variant="ghost" size="sm" className="text-red-500" onClick={() => patch({ columns: settings.columns.filter((c) => c.id !== column.id) })}>
                    Remove column
                  </Button>
                </div>
                <LinkListEditor items={column.links} addLabel="Add link" onChange={(links) => updateColumn(column.id, { links })} />
              </div>
            )}
          />
          <Button variant="outline" size="sm" onClick={() => patch({ columns: [...settings.columns, { id: createLocalId(), title: "", enabled: true, links: [] }] })}>
            Add column
          </Button>
        </div>
      </SettingsCard>

      <SettingsCard title="Newsletter">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <label className="flex items-center gap-3 text-sm text-gray-700 dark:text-gray-300 md:col-span-2">
            <Switch className="self-start" checked={settings.newsletter.enabled} onCheckedChange={(checked) => patch({ newsletter: { ...settings.newsletter, enabled: Boolean(checked) } })} /> Show newsletter section
          </label>
          <Field>
            <FieldLabel>Title</FieldLabel>
            <Input value={settings.newsletter.title} onChange={(e) => patch({ newsletter: { ...settings.newsletter, title: e.target.value } })} />
          </Field>
          <Field>
            <FieldLabel>Description</FieldLabel>
            <Input value={settings.newsletter.description} onChange={(e) => patch({ newsletter: { ...settings.newsletter, description: e.target.value } })} />
          </Field>
        </div>
      </SettingsCard>

      <SettingsCard title="Social links">
        <LinkListEditor items={settings.socialLinks} onChange={(socialLinks) => patch({ socialLinks })} addLabel="Add social link" labelPlaceholder="Platform, e.g. Instagram" />
      </SettingsCard>
    </div>
  );
}
