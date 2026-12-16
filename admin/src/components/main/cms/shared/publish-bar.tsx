"use client";

import { Button } from "@/components/ui/button";
import StatusBadge from "@/components/main/shared/status-badge";
import type { PublishStatus } from "@/lib/domain/types";

interface PublishBarProps {
  status: PublishStatus;
  pending: boolean;
  message: string | null;
  onSaveDraft: () => void;
  onPublish: () => void;
  onPreview?: () => void;
}

/** Draft / publish controls shared by every CMS editor. */
export default function PublishBar({ status, pending, message, onSaveDraft, onPublish, onPreview }: PublishBarProps) {
  return (
    <div className="sticky top-20 z-10 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gray-200 bg-white/95 px-4 py-3 backdrop-blur dark:border-gray-800 dark:bg-gray-900/95">
      <div className="flex items-center gap-3">
        <span className="text-sm text-gray-500 dark:text-gray-400">Status</span>
        <StatusBadge value={status} />
        {message && <span className="text-sm text-green-600">{message}</span>}
      </div>
      <div className="flex flex-wrap gap-2">
        {onPreview && (
          <Button variant="outline" size="sm" onClick={onPreview}>
            Preview
          </Button>
        )}
        <Button variant="outline" size="sm" disabled={pending} onClick={onSaveDraft}>
          Save draft
        </Button>
        <Button size="sm" disabled={pending} onClick={onPublish}>
          Publish
        </Button>
      </div>
    </div>
  );
}
