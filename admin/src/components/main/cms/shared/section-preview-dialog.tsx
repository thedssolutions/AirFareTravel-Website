"use client";

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import type { ContentSection } from "@/lib/domain/types";

interface SectionPreviewDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  sections: ContentSection[];
}

/** Lightweight preview of the content blocks in their saved order. Shows enabled sections only. */
export default function SectionPreviewDialog({ open, onOpenChange, title, sections }: SectionPreviewDialogProps) {
  const visible = sections.filter((section) => section.enabled);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>Preview: {title}</DialogTitle>
          <DialogDescription>Approximate layout. Hidden sections are not shown.</DialogDescription>
        </DialogHeader>
        <div className="max-h-[70vh] space-y-4 overflow-y-auto">
          {visible.length === 0 && <p className="text-sm text-gray-500">No visible sections.</p>}
          {visible.map((section) => (
            <div key={section.id} className="rounded-xl border border-gray-200 p-5 dark:border-gray-800">
              <p className="text-xs uppercase text-gray-400">{section.type}</p>
              <h4 className="mt-1 text-lg font-semibold text-gray-800 dark:text-white/90">{section.title || "Untitled"}</h4>
              {section.subtitle && <p className="text-sm text-gray-500">{section.subtitle}</p>}
              {section.description && <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">{section.description}</p>}
              {section.buttons.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {section.buttons.map((button, index) => (
                    <span key={index} className="rounded-lg bg-brand-500 px-3 py-1.5 text-xs font-medium text-white">
                      {button.label || "Button"}
                    </span>
                  ))}
                </div>
              )}
              {section.cards.length > 0 && (
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {section.cards.map((card) => (
                    <div key={card.id} className="rounded-lg border border-gray-100 p-3 text-sm dark:border-gray-800">
                      <p className="font-medium text-gray-800 dark:text-white/90">{card.title || "Card"}</p>
                      <p className="text-xs text-gray-500">{card.description}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
