"use client";

import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";

interface SelectionBarProps {
  selectedCount: number;
  onClear: () => void;
  children?: ReactNode;
}

/** Appears above a list when rows are selected and holds the bulk action buttons. */
export default function SelectionBar({ selectedCount, onClear, children }: SelectionBarProps) {
  if (selectedCount === 0) return null;
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-brand-200 bg-brand-50 px-4 py-3 dark:border-brand-500/30 dark:bg-brand-500/10">
      <p className="text-sm font-medium text-gray-800 dark:text-white/90">{selectedCount} selected</p>
      <div className="flex flex-wrap gap-2">
        {children}
        <Button size="sm" variant="ghost" onClick={onClear}>
          Clear selection
        </Button>
      </div>
    </div>
  );
}
