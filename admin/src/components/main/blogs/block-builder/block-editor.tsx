"use client";

import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ALIGNMENT_OPTIONS, IMAGE_SIZE_OPTIONS, SPACER_HEIGHT_OPTIONS } from "@/lib/blog/layout-options";
import { INFO_TONE_OPTIONS, type Option } from "@/lib/domain/labels";
import type { BlogBlock } from "@/lib/domain/blog";
import { labelFor } from "@/lib/options";

interface BlockEditorProps {
  block: BlogBlock;
  onChange: (next: BlogBlock) => void;
}

const HEADING_LEVELS: Option<"2" | "3">[] = [
  { value: "2", label: "Heading 2" },
  { value: "3", label: "Heading 3" },
];

const COLUMN_OPTIONS: Option<"2" | "3">[] = [
  { value: "2", label: "2 columns" },
  { value: "3", label: "3 columns" },
];

function TextInput({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (value: string) => void; placeholder?: string }) {
  return (
    <Field>
      <FieldLabel>{label}</FieldLabel>
      <Input value={value} placeholder={placeholder} onChange={(event) => onChange(event.target.value)} />
    </Field>
  );
}

function AreaInput({ label, value, onChange, rows = 3, hint }: { label: string; value: string; onChange: (value: string) => void; rows?: number; hint?: string }) {
  return (
    <Field className="md:col-span-2">
      <FieldLabel>{label}</FieldLabel>
      <Textarea rows={rows} value={value} onChange={(event) => onChange(event.target.value)} />
      {hint && <p className="text-xs text-gray-500 dark:text-gray-400">{hint}</p>}
    </Field>
  );
}

function ChoiceInput<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: readonly Option<T>[]; onChange: (value: T) => void }) {
  return (
    <Field>
      <FieldLabel>{label}</FieldLabel>
      <Select value={value} onValueChange={(next) => next && onChange(next as T)}>
        <SelectTrigger>
          <SelectValue>{labelFor(options, value)}</SelectValue>
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Field>
  );
}

/** Editor fields for one block. Each type shows only the fields it uses. */
export default function BlockEditor({ block, onChange }: BlockEditorProps) {
  const update = (patch: Record<string, unknown>) => onChange({ ...block, ...patch } as BlogBlock);

  switch (block.type) {
    case "HEADING":
      return (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <TextInput label="Heading text" value={block.text} onChange={(text) => update({ text })} />
          <ChoiceInput label="Level" value={String(block.level) as "2" | "3"} options={HEADING_LEVELS} onChange={(level) => update({ level: Number(level) })} />
          <ChoiceInput label="Alignment" value={block.align} options={ALIGNMENT_OPTIONS} onChange={(align) => update({ align })} />
        </div>
      );
    case "PARAGRAPH":
      return (
        <div className="grid grid-cols-1 gap-4">
          <AreaInput label="Paragraph" value={block.text} rows={4} onChange={(text) => update({ text })} />
        </div>
      );
    case "IMAGE":
      return (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <TextInput label="Image URL" value={block.src} onChange={(src) => update({ src })} placeholder="/images/… or https://…" />
          <TextInput label="Alt text" value={block.alt} onChange={(alt) => update({ alt })} placeholder="Describe the image" />
          <TextInput label="Caption" value={block.caption} onChange={(caption) => update({ caption })} />
          <div className="grid grid-cols-2 gap-4">
            <ChoiceInput label="Alignment" value={block.align} options={ALIGNMENT_OPTIONS} onChange={(align) => update({ align })} />
            <ChoiceInput label="Size" value={block.size} options={IMAGE_SIZE_OPTIONS} onChange={(size) => update({ size })} />
          </div>
        </div>
      );
    case "GALLERY":
      return (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <AreaInput
            label="Image URLs"
            value={block.images.map((image) => image.src).join("\n")}
            rows={4}
            hint="One image URL per line."
            onChange={(text) => update({ images: text.split("\n").map((src) => src.trim()).filter(Boolean).map((src) => ({ src, alt: "" })) })}
          />
          <ChoiceInput label="Columns" value={String(block.columns) as "2" | "3"} options={COLUMN_OPTIONS} onChange={(columns) => update({ columns: Number(columns) })} />
        </div>
      );
    case "QUOTE":
      return (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <AreaInput label="Quote" value={block.text} onChange={(text) => update({ text })} />
          <TextInput label="Attribution" value={block.author} onChange={(author) => update({ author })} />
        </div>
      );
    case "BULLET_LIST":
    case "NUMBERED_LIST":
      return (
        <AreaInput
          label="Items"
          value={block.items.join("\n")}
          rows={4}
          hint="One item per line."
          onChange={(text) => update({ items: text.split("\n") })}
        />
      );
    case "VIDEO":
      return (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <TextInput label="Video link" value={block.url} onChange={(url) => update({ url })} placeholder="Paste a link later" />
          <TextInput label="Caption" value={block.caption} onChange={(caption) => update({ caption })} />
        </div>
      );
    case "CTA":
      return (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <TextInput label="Button label" value={block.label} onChange={(label) => update({ label })} />
          <TextInput label="Button link" value={block.url} onChange={(url) => update({ url })} placeholder="/flights or https://…" />
        </div>
      );
    case "INFO_BOX":
      return (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <TextInput label="Title" value={block.title} onChange={(title) => update({ title })} />
          <ChoiceInput label="Tone" value={block.tone} options={INFO_TONE_OPTIONS} onChange={(tone) => update({ tone })} />
          <AreaInput label="Text" value={block.text} onChange={(text) => update({ text })} />
        </div>
      );
    case "DIVIDER":
      return <p className="text-sm text-gray-500 dark:text-gray-400">A horizontal line. No settings.</p>;
    case "SPACER":
      return (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <ChoiceInput label="Height" value={block.height} options={SPACER_HEIGHT_OPTIONS} onChange={(height) => update({ height })} />
        </div>
      );
  }
}
