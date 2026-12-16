import { createLocalId } from "@/lib/ids";
import type { HomepageSection, HomepageSectionType } from "@/lib/domain/types";

export function createHomepageSection(type: HomepageSectionType, label: string, order: number): HomepageSection {
  return {
    id: createLocalId(),
    type,
    order,
    title: label,
    subtitle: "",
    description: "",
    imageUrl: "",
    backgroundImageUrl: "",
    buttons: [],
    cards: [],
    enabled: true,
  };
}

/** Copies a section with fresh ids for the section and its cards. */
export function duplicateHomepageSection(section: HomepageSection): HomepageSection {
  return {
    ...section,
    id: createLocalId(),
    title: `${section.title} (copy)`,
    buttons: section.buttons.map((button) => ({ ...button })),
    cards: section.cards.map((card) => ({ ...card, id: createLocalId() })),
  };
}

/** Renumbers `order` to match array position so the saved order is always explicit. */
export function withSequentialOrder(sections: HomepageSection[]): HomepageSection[] {
  return sections.map((section, index) => ({ ...section, order: index + 1 }));
}
