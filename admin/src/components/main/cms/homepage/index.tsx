"use client";

import { useCallback, useState } from "react";
import ConfirmDialog from "@/components/main/shared/confirm-dialog";
import ReorderList from "@/components/main/shared/reorder-list";
import StatusBadge from "@/components/main/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useAsyncResource } from "@/hooks/use-async-resource";
import { labelForSectionType, HOMEPAGE_SECTION_TYPES } from "@/lib/domain/section-types";
import type { HomepageSection, HomepageSectionType, PublishStatus } from "@/lib/domain/types";
import { getHomepage, saveHomepage } from "@/services/admin/cms";
import ContentSectionEditor from "../shared/content-section-editor";
import PublishBar from "../shared/publish-bar";
import SectionPreviewDialog from "../shared/section-preview-dialog";
import AddSectionDialog from "./add-section-dialog";
import { createHomepageSection, duplicateHomepageSection, withSequentialOrder } from "./homepage-helpers";

/** Sections without a card list or button list in their default layout. */
const NO_CARDS = new Set<HomepageSectionType>(["HERO_BANNER", "FLIGHT_SEARCH", "NEWSLETTER", "PROMOTIONAL_BANNERS"]);

export default function HomepageCms() {
  const loader = useCallback(() => getHomepage(), []);
  const remote = useAsyncResource(loader);

  const [draft, setDraft] = useState<HomepageSection[] | null>(null);
  const [status, setStatus] = useState<PublishStatus>("PUBLISHED");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const sections = draft ?? remote.data?.sections ?? [];
  const currentStatus = draft ? "DRAFT" : status;

  const edit = (next: HomepageSection[]) => setDraft(withSequentialOrder(next));

  const replace = (id: string, next: HomepageSection) => edit(sections.map((s) => (s.id === id ? next : s)));

  const save = async (nextStatus: PublishStatus) => {
    setPending(true);
    setMessage(null);
    try {
      await saveHomepage(sections, nextStatus);
      setStatus(nextStatus);
      setDraft(null);
      setMessage(nextStatus === "PUBLISHED" ? "Homepage published." : "Draft saved.");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Save failed");
    } finally {
      setPending(false);
    }
  };

  const deleteTarget = sections.find((s) => s.id === deleteId);

  return (
    <div className="space-y-6">
      <PublishBar
        status={currentStatus}
        pending={pending}
        message={message}
        onPreview={() => setPreviewOpen(true)}
        onSaveDraft={() => save("DRAFT")}
        onPublish={() => save("PUBLISHED")}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-gray-500 dark:text-gray-400">Drag sections or use the arrows to change the order.</p>
        <Button size="sm" onClick={() => setAddOpen(true)}>
          Add section
        </Button>
      </div>

      {remote.loading && !remote.data ? (
        <p className="text-sm text-gray-500">Loading sections…</p>
      ) : (
        <ReorderList
          items={sections}
          onChange={(next) => edit(next)}
          renderItem={(section) => (
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="text-sm font-medium text-gray-800 dark:text-white/90">{section.title || "Untitled"}</span>
                  <StatusBadge value={section.enabled ? "PUBLISHED" : "DRAFT"} />
                  <span className="text-xs text-gray-500">{labelForSectionType(HOMEPAGE_SECTION_TYPES, section.type)}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Switch className="self-start" checked={section.enabled} aria-label="Show section" onCheckedChange={(checked) => replace(section.id, { ...section, enabled: Boolean(checked) })} />
                  <Button variant="ghost" size="sm" onClick={() => setExpandedId(expandedId === section.id ? null : section.id)}>
                    {expandedId === section.id ? "Close" : "Edit"}
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => edit([...sections.slice(0, sections.indexOf(section) + 1), duplicateHomepageSection(section), ...sections.slice(sections.indexOf(section) + 1)])}>
                    Duplicate
                  </Button>
                  <Button variant="ghost" size="sm" className="text-red-500" onClick={() => setDeleteId(section.id)}>
                    Delete
                  </Button>
                </div>
              </div>
              {expandedId === section.id && (
                <div className="mt-5 border-t border-gray-100 pt-5 dark:border-gray-800">
                  <ContentSectionEditor section={section} onChange={(next) => replace(section.id, { ...section, ...next, type: section.type })} showCards={!NO_CARDS.has(section.type)} />
                </div>
              )}
            </div>
          )}
        />
      )}

      <AddSectionDialog
        open={addOpen}
        onOpenChange={setAddOpen}
        onAdd={(type, label) => {
          const created = createHomepageSection(type, label, sections.length + 1);
          edit([...sections, created]);
          setExpandedId(created.id);
        }}
      />

      <ConfirmDialog
        open={deleteId !== null}
        onOpenChange={(open) => !open && setDeleteId(null)}
        title="Delete this section?"
        description={`"${deleteTarget?.title ?? ""}" will be removed from the homepage draft.`}
        confirmLabel="Delete section"
        onConfirm={() => {
          if (deleteId) edit(sections.filter((s) => s.id !== deleteId));
          setDeleteId(null);
        }}
      />

      <SectionPreviewDialog open={previewOpen} onOpenChange={setPreviewOpen} title="Homepage" sections={sections} />
    </div>
  );
}
