"use client";

import { useState } from "react";
import type { PublishStatus } from "@/lib/domain/types";

/**
 * Tracks an unsaved draft on top of the last saved document.
 * `current` is the draft when present, otherwise the saved value.
 */
export function useCmsDraft<T>(saved: T | null, savedStatus: PublishStatus) {
  const [draft, setDraft] = useState<T | null>(null);
  const current = draft ?? saved;
  return {
    current,
    status: draft ? ("DRAFT" as PublishStatus) : savedStatus,
    hasDraft: draft !== null,
    update: (next: T) => setDraft(next),
    clearDraft: () => setDraft(null),
  };
}
