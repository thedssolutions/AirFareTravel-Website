import type { Option } from "@/lib/domain/labels";
import type { Alignment, ContentWidth, ImageSize, SectionSpacing, SpacerHeight } from "@/lib/domain/blog";

export const ALIGNMENT_OPTIONS: Option<Alignment>[] = [
  { value: "LEFT", label: "Left" },
  { value: "CENTER", label: "Centre" },
  { value: "RIGHT", label: "Right" },
];

export const WIDTH_OPTIONS: Option<ContentWidth>[] = [
  { value: "NARROW", label: "Narrow (640px)" },
  { value: "STANDARD", label: "Standard (768px)" },
  { value: "WIDE", label: "Wide (1024px)" },
];

export const SECTION_SPACING_OPTIONS: Option<SectionSpacing>[] = [
  { value: "COMPACT", label: "Compact" },
  { value: "COMFORTABLE", label: "Comfortable" },
  { value: "SPACIOUS", label: "Spacious" },
];

export const IMAGE_SIZE_OPTIONS: Option<ImageSize>[] = [
  { value: "SMALL", label: "Small (40%)" },
  { value: "MEDIUM", label: "Medium (60%)" },
  { value: "LARGE", label: "Large (80%)" },
  { value: "FULL", label: "Full width" },
];

export const SPACER_HEIGHT_OPTIONS: Option<SpacerHeight>[] = [
  { value: "SMALL", label: "Small" },
  { value: "MEDIUM", label: "Medium" },
  { value: "LARGE", label: "Large" },
];

/** Tailwind classes shared by the block builder preview and the blog preview. */
export const WIDTH_CLASS: Record<ContentWidth, string> = {
  NARROW: "max-w-xl",
  STANDARD: "max-w-3xl",
  WIDE: "max-w-5xl",
};

export const SPACING_CLASS: Record<SectionSpacing, string> = {
  COMPACT: "gap-4",
  COMFORTABLE: "gap-6",
  SPACIOUS: "gap-10",
};

export const ALIGN_CLASS: Record<Alignment, string> = {
  LEFT: "text-left",
  CENTER: "text-center",
  RIGHT: "text-right",
};

export const IMAGE_SIZE_CLASS: Record<ImageSize, string> = {
  SMALL: "w-2/5",
  MEDIUM: "w-3/5",
  LARGE: "w-4/5",
  FULL: "w-full",
};
