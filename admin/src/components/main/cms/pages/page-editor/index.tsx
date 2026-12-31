"use client";

import { useCallback, useState } from "react";
import ReorderList from "@/components/main/shared/reorder-list";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useAsyncResource } from "@/hooks/use-async-resource";
import { Link } from "@/i18n/navigation";
import { PAGE_SECTION_TYPES, labelForSectionType } from "@/lib/domain/section-types";
import { findPageDefinition } from "@/lib/domain/page-registry";
import type { ContentSection, ManagedPage, PublishStatus } from "@/lib/domain/types";
import { publicUrl } from "@/lib/site";
import { createLocalId } from "@/lib/ids";
import { getPage, savePage, savePageCardImage } from "@/services/admin/cms";
import ImageUploadField from "../../shared/image-upload-field";
import ContentSectionEditor from "../../shared/content-section-editor";
import PublishBar from "../../shared/publish-bar";
import SectionPreviewDialog from "../../shared/section-preview-dialog";
import SettingsCard from "../../shared/section-card";
import { useCmsDraft } from "../../shared/use-cms-draft";
import RevisionHistory from "./revision-history";
import TravelExtrasEditor from "./travel-extras-editor";

interface PageEditorProps {
  pageKey: string;
}

function newSection(): ContentSection {
  return {
    id: createLocalId(),
    type: "TEXT",
    title: "",
    subtitle: "",
    description: "",
    imageUrl: "",
    backgroundImageUrl: "",
    buttons: [],
    cards: [],
    enabled: true,
  };
}

export default function PageEditor({ pageKey }: PageEditorProps) {
  const definition = findPageDefinition(pageKey);
  const loader = useCallback(() => getPage(pageKey), [pageKey]);
  const remote = useAsyncResource(loader);
  const draft = useCmsDraft<ManagedPage>(remote.data, remote.data?.status ?? "PUBLISHED");
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);

  if (!definition) {
    return <p className="text-sm text-red-500">Unknown page.</p>;
  }
  const page = draft.current;
  if (!page) {
    return <p className="text-sm text-gray-500">{remote.loading ? "Loading page…" : "This page is not available."}</p>;
  }

  const patch = (changes: Partial<ManagedPage>) => draft.update({ ...page, ...changes });

  const save = async (status: PublishStatus) => {
    setPending(true);
    setMessage(null);
    try {
      await savePage(page, status);
      draft.clearDraft();
      remote.reload();
      setMessage(status === "PUBLISHED" ? "Page published." : "Draft saved.");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Save failed");
    } finally {
      setPending(false);
    }
  };

  const updateSection = (id: string, changes: Partial<ContentSection>) =>
    patch({ sections: page.sections.map((s) => (s.id === id ? { ...s, ...changes } : s)) });

  return (
    <div className="space-y-6">
      <PublishBar
        status={draft.status}
        pending={pending}
        message={message}
        onPreview={() => setPreviewOpen(true)}
        onSaveDraft={() => save("DRAFT")}
        onPublish={() => save("PUBLISHED")}
      />

      <SettingsCard title="Page details">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Field>
            <FieldLabel>Page title</FieldLabel>
            <Input value={page.title} onChange={(e) => patch({ title: e.target.value })} />
          </Field>
          <Field>
            <FieldLabel>URL slug</FieldLabel>
            <Input
              value={page.slug}
              readOnly={definition.slugEditable === false}
              onChange={(e) => patch({ slug: e.target.value.replace(/\s+/g, "-").toLowerCase() })}
            />
            <FieldDescription>
              Live address: {publicUrl(definition.publicPath)}.
              {definition.slugEditable === false ? " This page uses a fixed website route." : ` Default for this page: ${definition.publicPath}`}
            </FieldDescription>
          </Field>
          <Field className="md:col-span-2">
            <FieldLabel>Description</FieldLabel>
            <Textarea rows={2} value={page.description} onChange={(e) => patch({ description: e.target.value })} />
          </Field>
        </div>
      </SettingsCard>

      <SettingsCard title="Banner">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Field>
            <FieldLabel>Banner title</FieldLabel>
            <Input value={page.bannerTitle} onChange={(e) => patch({ bannerTitle: e.target.value })} />
          </Field>
          <Field>
            <FieldLabel>Banner subtitle</FieldLabel>
            <Input value={page.bannerSubtitle} onChange={(e) => patch({ bannerSubtitle: e.target.value })} />
          </Field>
          <div className="md:col-span-2">
            <ImageUploadField
              label="Banner image"
              value={page.bannerImageUrl}
              onChange={(bannerImageUrl) => patch({ bannerImageUrl })}
            />
          </div>
        </div>
      </SettingsCard>

      {definition.kind === "HELP" && (
        <SettingsCard title="Page content" desc="Plain text or HTML. A rich text editor needs an approved package.">
          <Textarea rows={12} value={page.bodyHtml} onChange={(e) => patch({ bodyHtml: e.target.value })} />
        </SettingsCard>
      )}

      {definition.kind === "TRAVEL" && (
        <SettingsCard
          title="Content sections"
          desc={page.key === "cheap-hotel-deals"
            ? "Add, reorder, duplicate or hide sections. Upload and save each destination card image separately."
            : page.key === "flight-tickets-booking"
              ? "Upload a photo in each route card's Card image field, then publish the page to show it on the website."
            : "Add, reorder, duplicate or hide sections."}
        >
          <ReorderList
            items={page.sections}
            onChange={(sections) => patch({ sections })}
            renderItem={(section) => (
              <div className="space-y-4">
                <div className="flex flex-wrap items-end gap-3">
                  <Field className="w-56">
                    <FieldLabel>Section type</FieldLabel>
                    <Select value={section.type} onValueChange={(next) => updateSection(section.id, { type: next ?? "TEXT" })}>
                      <SelectTrigger>
                        <SelectValue>{labelForSectionType(PAGE_SECTION_TYPES, section.type)}</SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        {PAGE_SECTION_TYPES.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </Field>
                  <Button variant="ghost" size="sm" className="text-red-500" onClick={() => patch({ sections: page.sections.filter((s) => s.id !== section.id) })}>
                    Remove section
                  </Button>
                </div>
                <ContentSectionEditor
                  section={section}
                  onChange={(next) => updateSection(section.id, next)}
                  showCards={["CARDS", "DESTINATIONS", "ROUTES", "FAQ"].includes(section.type)}
                  onSaveCardImage={page.key === "cheap-hotel-deals"
                    ? (sectionId, cardId, imageUrl) => savePageCardImage(page.key, sectionId, cardId, imageUrl)
                    : undefined}
                />
              </div>
            )}
          />
          <Button variant="outline" size="sm" onClick={() => patch({ sections: [...page.sections, newSection()] })}>
            Add section
          </Button>
        </SettingsCard>
      )}

      {definition.extras === "FLIGHT" && page.extras && (
        <SettingsCard title="Flight page extras">
          <TravelExtrasEditor extras={page.extras} onChange={(extras) => patch({ extras })} featuredLabel="Featured destinations" />
        </SettingsCard>
      )}
      {definition.extras === "BUS" && page.extras && (
        <SettingsCard title="Bus page extras">
          <TravelExtrasEditor extras={page.extras} onChange={(extras) => patch({ extras })} featuredLabel="Routes and destinations" />
        </SettingsCard>
      )}

      <SettingsCard title="SEO">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Field>
            <FieldLabel>SEO title ({page.seoTitle.length}/60)</FieldLabel>
            <Input value={page.seoTitle} onChange={(e) => patch({ seoTitle: e.target.value })} />
          </Field>
          <ImageUploadField
            label="Open Graph image"
            value={page.ogImageUrl}
            onChange={(ogImageUrl) => patch({ ogImageUrl })}
          />
          <Field className="md:col-span-2">
            <FieldLabel>SEO description ({page.seoDescription.length}/160)</FieldLabel>
            <Textarea rows={2} value={page.seoDescription} onChange={(e) => patch({ seoDescription: e.target.value })} />
          </Field>
        </div>
      </SettingsCard>

      <SettingsCard title="Version history">
        <RevisionHistory pageKey={page.key} />
      </SettingsCard>

      <div className="flex justify-between">
        <Link href="/pages" className="text-sm font-medium text-brand-500 hover:underline">
          Back to all pages
        </Link>
      </div>

      <SectionPreviewDialog open={previewOpen} onOpenChange={setPreviewOpen} title={page.title} sections={page.sections} />
    </div>
  );
}
