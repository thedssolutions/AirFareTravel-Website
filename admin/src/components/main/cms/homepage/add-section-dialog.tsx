"use client";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { HOMEPAGE_SECTION_TYPES } from "@/lib/domain/section-types";
import type { HomepageSectionType } from "@/lib/domain/types";

interface AddSectionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdd: (type: HomepageSectionType, label: string) => void;
}

export default function AddSectionDialog({ open, onOpenChange, onAdd }: AddSectionDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add homepage section</DialogTitle>
          <DialogDescription>Choose a section type. You can edit its content and move it afterwards.</DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {HOMEPAGE_SECTION_TYPES.map((option) => (
            <Button
              key={option.value}
              variant="outline"
              className="justify-start"
              onClick={() => {
                onAdd(option.value, option.label);
                onOpenChange(false);
              }}
            >
              {option.label}
            </Button>
          ))}
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
