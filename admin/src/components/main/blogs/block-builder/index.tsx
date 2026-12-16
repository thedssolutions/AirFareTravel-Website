"use client";

import { useState } from "react";
import ReorderList from "@/components/main/shared/reorder-list";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cloneBlock, createBlock } from "@/lib/blog/blocks";
import { BLOCK_TYPE_OPTIONS } from "@/lib/domain/labels";
import type { BlockType, BlogBlock } from "@/lib/domain/blog";
import { labelFor } from "@/lib/options";
import BlockEditor from "./block-editor";

interface BlockBuilderProps {
  value: BlogBlock[];
  onChange: (next: BlogBlock[]) => void;
}

/** Ordered list of blocks for the Custom Builder template. Reorder with drag or the arrow buttons. */
export default function BlockBuilder({ value, onChange }: BlockBuilderProps) {
  const [nextType, setNextType] = useState<BlockType>("PARAGRAPH");

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end gap-3 rounded-xl border border-dashed border-gray-300 p-4 dark:border-gray-700">
        <Field className="min-w-56">
          <FieldLabel>Block type</FieldLabel>
          <Select value={nextType} onValueChange={(next) => setNextType((next ?? "PARAGRAPH") as BlockType)}>
            <SelectTrigger>
              <SelectValue>{labelFor(BLOCK_TYPE_OPTIONS, nextType)}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              {BLOCK_TYPE_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <Button type="button" onClick={() => onChange([...value, createBlock(nextType)])}>
          Add block
        </Button>
      </div>

      {value.length === 0 ? (
        <p className="rounded-xl bg-gray-50 p-6 text-center text-sm text-gray-500 dark:bg-white/3 dark:text-gray-400">
          No blocks yet. Add a block to start building the page.
        </p>
      ) : (
        <ReorderList
          items={value}
          onChange={onChange}
          renderItem={(block, index) => (
            <div>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-medium text-gray-800 dark:text-white/90">
                  {index + 1}. {labelFor(BLOCK_TYPE_OPTIONS, block.type)}
                </p>
                <div className="flex gap-1">
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      const copy = [...value];
                      copy.splice(index + 1, 0, cloneBlock(block));
                      onChange(copy);
                    }}
                  >
                    Duplicate
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    className="text-red-500 hover:text-red-600"
                    onClick={() => onChange(value.filter((item) => item.id !== block.id))}
                  >
                    Remove
                  </Button>
                </div>
              </div>
              <BlockEditor block={block} onChange={(next) => onChange(value.map((item) => (item.id === block.id ? next : item)))} />
            </div>
          )}
        />
      )}
    </div>
  );
}
