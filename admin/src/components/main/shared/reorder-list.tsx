"use client";

import { Button } from "@/components/ui/button";
import { moveItem } from "@/lib/reorder";
import { useState, type DragEvent, type ReactNode } from "react";

interface ReorderListProps<T extends { id: string }> {
  items: T[];
  onChange: (items: T[]) => void;
  renderItem: (item: T, index: number) => ReactNode;
  moveUpLabel?: string;
  moveDownLabel?: string;
}

/**
 * Drag-and-drop list with keyboard-accessible Up/Down buttons.
 * Native HTML5 drag events are used, so no extra dependency is needed.
 */
export default function ReorderList<T extends { id: string }>({
  items,
  onChange,
  renderItem,
  moveUpLabel = "Move up",
  moveDownLabel = "Move down",
}: ReorderListProps<T>) {
  const [dragIndex, setDragIndex] = useState<number | null>(null);

  const handleDrop = (event: DragEvent<HTMLLIElement>, toIndex: number) => {
    event.preventDefault();
    if (dragIndex === null) return;
    onChange(moveItem(items, dragIndex, toIndex));
    setDragIndex(null);
  };

  return (
    <ul className="space-y-3">
      {items.map((item, index) => (
        <li
          key={item.id}
          draggable
          onDragStart={() => setDragIndex(index)}
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => handleDrop(event, index)}
          onDragEnd={() => setDragIndex(null)}
          className={`rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-white/3 ${
            dragIndex === index ? "opacity-50" : ""
          }`}
        >
          <div className="flex items-start gap-3">
            <div className="flex flex-col gap-1 pt-1">
              <Button
                variant="ghost"
                size="icon-xs"
                aria-label={moveUpLabel}
                disabled={index === 0}
                onClick={() => onChange(moveItem(items, index, index - 1))}
              >
                ↑
              </Button>
              <Button
                variant="ghost"
                size="icon-xs"
                aria-label={moveDownLabel}
                disabled={index === items.length - 1}
                onClick={() => onChange(moveItem(items, index, index + 1))}
              >
                ↓
              </Button>
            </div>
            <div className="min-w-0 flex-1">{renderItem(item, index)}</div>
          </div>
        </li>
      ))}
    </ul>
  );
}
