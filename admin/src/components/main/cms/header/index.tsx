"use client";

import { useCallback, useState } from "react";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { useAsyncResource } from "@/hooks/use-async-resource";
import type { HeaderSettings, LinkItem, PublishStatus } from "@/lib/domain/types";
import { getHeader, saveHeader } from "@/services/admin/cms";
import LinkListEditor from "../shared/link-list-editor";
import PublishBar from "../shared/publish-bar";
import SettingsCard from "../shared/section-card";
import { useCmsDraft } from "../shared/use-cms-draft";
import NavItemsEditor from "./nav-items-editor";

function SingleLinkFields({ value, onChange, label }: { value: LinkItem; onChange: (next: LinkItem) => void; label: string }) {
  return (
    <div className="grid grid-cols-1 items-end gap-4 md:grid-cols-[1fr_1.5fr_auto]">
      <Field>
        <FieldLabel>{label} text</FieldLabel>
        <Input value={value.label} onChange={(e) => onChange({ ...value, label: e.target.value })} />
      </Field>
      <Field>
        <FieldLabel>{label} URL</FieldLabel>
        <Input value={value.url} onChange={(e) => onChange({ ...value, url: e.target.value })} />
      </Field>
      <Field>
        <FieldLabel>Visible</FieldLabel>
        <Switch className="self-start" checked={value.enabled} onCheckedChange={(checked) => onChange({ ...value, enabled: Boolean(checked) })} />
      </Field>
    </div>
  );
}

export default function HeaderCms() {
  const loader = useCallback(() => getHeader(), []);
  const remote = useAsyncResource(loader);
  const draft = useCmsDraft<HeaderSettings>(remote.data, remote.data?.status ?? "PUBLISHED");
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const settings = draft.current;

  const save = async (status: PublishStatus) => {
    if (!settings) return;
    setPending(true);
    setMessage(null);
    try {
      await saveHeader(settings, status);
      draft.clearDraft();
      remote.reload();
      setMessage(status === "PUBLISHED" ? "Header published." : "Draft saved.");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Save failed");
    } finally {
      setPending(false);
    }
  };

  if (!settings) return <p className="text-sm text-gray-500">{remote.loading ? "Loading header…" : "Header unavailable."}</p>;

  const patch = (changes: Partial<HeaderSettings>) => draft.update({ ...settings, ...changes });

  return (
    <div className="space-y-6">
      <PublishBar
        status={draft.status}
        pending={pending}
        message={message}
        onSaveDraft={() => save("DRAFT")}
        onPublish={() => save("PUBLISHED")}
      />

      <SettingsCard title="Visibility and behaviour">
        <div className="flex flex-wrap gap-8">
          <label className="flex items-center gap-3 text-sm text-gray-700 dark:text-gray-300">
            <Switch className="self-start" checked={settings.visible} onCheckedChange={(checked) => patch({ visible: Boolean(checked) })} /> Show header
          </label>
          <label className="flex items-center gap-3 text-sm text-gray-700 dark:text-gray-300">
            <Switch className="self-start" checked={settings.stickyHeader} onCheckedChange={(checked) => patch({ stickyHeader: Boolean(checked) })} /> Sticky header
          </label>
        </div>
      </SettingsCard>

      <SettingsCard title="Logo and contact">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Field>
            <FieldLabel>Logo URL</FieldLabel>
            <Input value={settings.logoUrl} placeholder="https://…" onChange={(e) => patch({ logoUrl: e.target.value })} />
          </Field>
          <Field>
            <FieldLabel>Logo alt text</FieldLabel>
            <Input value={settings.logoAlt} onChange={(e) => patch({ logoAlt: e.target.value })} />
          </Field>
          <Field>
            <FieldLabel>Phone</FieldLabel>
            <Input value={settings.phone} onChange={(e) => patch({ phone: e.target.value })} />
          </Field>
          <Field>
            <FieldLabel>Email</FieldLabel>
            <Input value={settings.email} onChange={(e) => patch({ email: e.target.value })} />
          </Field>
        </div>
      </SettingsCard>

      <SettingsCard title="Announcement bar" desc="Shown above the header.">
        <div className="space-y-4">
          <label className="flex items-center gap-3 text-sm text-gray-700 dark:text-gray-300">
            <Switch className="self-start" checked={settings.announcementBar.enabled} onCheckedChange={(checked) => patch({ announcementBar: { ...settings.announcementBar, enabled: Boolean(checked) } })} /> Show announcement
          </label>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <Field className="md:col-span-3">
              <FieldLabel>Text</FieldLabel>
              <Input value={settings.announcementBar.text} onChange={(e) => patch({ announcementBar: { ...settings.announcementBar, text: e.target.value } })} />
            </Field>
            <Field>
              <FieldLabel>Link text</FieldLabel>
              <Input value={settings.announcementBar.linkLabel} onChange={(e) => patch({ announcementBar: { ...settings.announcementBar, linkLabel: e.target.value } })} />
            </Field>
            <Field className="md:col-span-2">
              <FieldLabel>Link URL</FieldLabel>
              <Input value={settings.announcementBar.linkUrl} onChange={(e) => patch({ announcementBar: { ...settings.announcementBar, linkUrl: e.target.value } })} />
            </Field>
          </div>
        </div>
      </SettingsCard>

      <SettingsCard title="IATA certification bar" desc="Enter your own accreditation text. Nothing is pre-filled for you.">
        <label className="mb-4 flex items-center gap-3 text-sm text-gray-700 dark:text-gray-300">
          <Switch className="self-start" checked={settings.iataBar.enabled} onCheckedChange={(checked) => patch({ iataBar: { ...settings.iataBar, enabled: Boolean(checked) } })} /> Show certification bar
        </label>
        <Field>
          <FieldLabel>Text</FieldLabel>
          <Input value={settings.iataBar.text} onChange={(e) => patch({ iataBar: { ...settings.iataBar, text: e.target.value } })} />
        </Field>
      </SettingsCard>

      <SettingsCard title="Navigation menu" desc="Top-level items and optional dropdown children.">
        <NavItemsEditor items={settings.navItems} onChange={(navItems) => patch({ navItems })} />
      </SettingsCard>

      <SettingsCard title="Header buttons">
        <div className="space-y-6">
          <SingleLinkFields label="CTA button" value={settings.ctaButton} onChange={(ctaButton) => patch({ ctaButton })} />
          <SingleLinkFields label="Payment button" value={settings.paymentButton} onChange={(paymentButton) => patch({ paymentButton })} />
        </div>
      </SettingsCard>

      <SettingsCard title="Social links">
        <LinkListEditor items={settings.socialLinks} onChange={(socialLinks) => patch({ socialLinks })} addLabel="Add social link" labelPlaceholder="Platform, e.g. Facebook" />
      </SettingsCard>
    </div>
  );
}
