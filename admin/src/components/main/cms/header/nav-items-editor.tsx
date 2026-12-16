"use client";

import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import ReorderList from "@/components/main/shared/reorder-list";
import LinkListEditor from "../shared/link-list-editor";
import { createLocalId } from "@/lib/ids";
import type { NavMenuItem } from "@/lib/domain/types";

interface NavItemsEditorProps {
  items: NavMenuItem[];
  onChange: (items: NavMenuItem[]) => void;
}

/** Top-level menu items. Each item can hold dropdown children (one level deep). */
export default function NavItemsEditor({ items, onChange }: NavItemsEditorProps) {
  const update = (id: string, patch: Partial<NavMenuItem>) =>
    onChange(items.map((item) => (item.id === id ? { ...item, ...patch } : item)));

  return (
    <div className="space-y-4">
      {items.length > 0 && (
        <ReorderList
          items={items}
          onChange={onChange}
          renderItem={(item) => (
            <div className="space-y-4">
              <div className="grid grid-cols-1 items-end gap-3 md:grid-cols-[1fr_1.5fr_auto_auto]">
                <Field>
                  <FieldLabel>Menu text</FieldLabel>
                  <Input value={item.label} onChange={(e) => update(item.id, { label: e.target.value })} />
                </Field>
                <Field>
                  <FieldLabel>URL</FieldLabel>
                  <Input value={item.url} onChange={(e) => update(item.id, { url: e.target.value })} />
                </Field>
                <Field>
                  <FieldLabel>Visible</FieldLabel>
                  <Switch className="self-start" checked={item.enabled} onCheckedChange={(checked) => update(item.id, { enabled: Boolean(checked) })} />
                </Field>
                <Button variant="ghost" size="sm" className="text-red-500" onClick={() => onChange(items.filter((i) => i.id !== item.id))}>
                  Remove
                </Button>
              </div>
              <div className="ms-4 border-s-2 border-gray-100 ps-4 dark:border-gray-800">
                <p className="mb-2 text-xs font-medium uppercase text-gray-400">Dropdown items</p>
                <LinkListEditor
                  items={item.children}
                  addLabel="Add dropdown item"
                  onChange={(children) => update(item.id, { children })}
                />
              </div>
            </div>
          )}
        />
      )}
      <Button
        variant="outline"
        size="sm"
        onClick={() => onChange([...items, { id: createLocalId(), label: "", url: "", enabled: true, children: [] }])}
      >
        Add menu item
      </Button>
    </div>
  );
}
