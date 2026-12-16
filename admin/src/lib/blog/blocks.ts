import { createLocalId } from "@/lib/ids";
import type { BlockType, BlogBlock } from "@/lib/domain/blog";

/** Creates a block with sensible defaults. Image paths point at bundled demo images. */
export function createBlock(type: BlockType): BlogBlock {
  const id = createLocalId();
  switch (type) {
    case "HEADING":
      return { id, type, level: 2, text: "New heading", align: "LEFT" };
    case "PARAGRAPH":
      return { id, type, text: "Write your paragraph here." };
    case "IMAGE":
      return { id, type, src: "/images/grid-image/image-01.png", alt: "", caption: "", align: "CENTER", size: "LARGE" };
    case "GALLERY":
      return {
        id,
        type,
        images: [
          { src: "/images/grid-image/image-02.png", alt: "" },
          { src: "/images/grid-image/image-03.png", alt: "" },
        ],
        columns: 2,
      };
    case "QUOTE":
      return { id, type, text: "Add a memorable line from your trip.", author: "" };
    case "BULLET_LIST":
      return { id, type, items: ["First point", "Second point"] };
    case "NUMBERED_LIST":
      return { id, type, items: ["First step", "Second step"] };
    case "VIDEO":
      return { id, type, url: "", caption: "Video placeholder. Paste an embed link later." };
    case "CTA":
      return { id, type, label: "Explore packages", url: "/" };
    case "INFO_BOX":
      return { id, type, title: "Good to know", text: "Add useful information for readers.", tone: "INFO" };
    case "DIVIDER":
      return { id, type };
    case "SPACER":
      return { id, type, height: "MEDIUM" };
  }
}

/** Copies a block with a fresh id so duplicated blocks can be edited independently. */
export function cloneBlock(block: BlogBlock): BlogBlock {
  const copy = structuredClone(block);
  return { ...copy, id: createLocalId() };
}

/** Plain text of one block, used by the SEO checks and word count. */
export function blockPlainText(block: BlogBlock): string {
  switch (block.type) {
    case "HEADING":
    case "PARAGRAPH":
      return block.text;
    case "QUOTE":
      return `${block.text} ${block.author}`;
    case "BULLET_LIST":
    case "NUMBERED_LIST":
      return block.items.join(" ");
    case "IMAGE":
      return `${block.alt} ${block.caption}`;
    case "INFO_BOX":
      return `${block.title} ${block.text}`;
    case "CTA":
      return block.label;
    case "VIDEO":
      return block.caption;
    default:
      return "";
  }
}
