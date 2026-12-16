"use client";

import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { createLocalId } from "@/lib/ids";
import type { LinkItem } from "@/lib/domain/types";
import ReorderList from "@/components/main/shared/reorder-list";

interface LinkListEditorProps {
  items: LinkItem[];
  onChange: (items: LinkItem[]) => void;
  addLabel?: string;
  labelPlaceholder?: string;
  /** Hide the label field for links whose label is fixed (e.g. social platform names). */
  labelEditable?: boolean;
}

/** Add, edit, enable/disable, remove and reorder a list of links. */
export default function LinkListEditor({
  items,
  onChange,
  addLabel = "Add link",
  labelPlaceholder = "Link text",
  labelEditable = true,
}: LinkListEditorProps) {
  const update = (id: string, patch: Partial<LinkItem>) =>
    onChange(items.map((item) => (item.id === id ? { ...item, ...patch } : item)));

  return (
    <div className="space-y-3">
      {items.length > 0 && (
        <ReorderList
          items={items}
          onChange={onChange}
          renderItem={(item) => (
            <div className="grid grid-cols-1 items-end gap-3 md:grid-cols-[1fr_1.5fr_auto_auto]">
              <Field>
                <FieldLabel>Label</FieldLabel>
                <Input
                  value={item.label}
                  placeholder={labelPlaceholder}
                  disabled={!labelEditable}
                  onChange={(event) => update(item.id, { label: event.target.value })}
                />
              </Field>
              <Field>
                <FieldLabel>URL</FieldLabel>
                <Input value={item.url} placeholder="/page or https://…" onChange={(event) => update(item.id, { url: event.target.value })} />
              </Field>
              <Field>
                <FieldLabel>Visible</FieldLabel>
                <Switch className="self-start" checked={item.enabled} onCheckedChange={(checked) => update(item.id, { enabled: Boolean(checked) })} />
              </Field>
              <Button variant="ghost" size="sm" className="text-red-500" onClick={() => onChange(items.filter((i) => i.id !== item.id))}>
                Remove
              </Button>
            </div>
          )}
        />
      )}
      <Button variant="outline" size="sm" onClick={() => onChange([...items, { id: createLocalId(), label: "", url: "", enabled: true }])}>
        {addLabel}
      </Button>
    </div>
  );
}
