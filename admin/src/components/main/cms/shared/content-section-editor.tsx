"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { createLocalId } from "@/lib/ids";
import type { ContentButton, ContentCard, ContentSection } from "@/lib/domain/types";
import ImageUploadField from "./image-upload-field";

interface ContentSectionEditorProps {
  section: ContentSection;
  onChange: (section: ContentSection) => void;
  /** Show the card list (for sections such as popular destinations or testimonials). */
  showCards?: boolean;
  /** Show the button list. */
  showButtons?: boolean;
  onSaveCardImage?: (sectionId: string, cardId: string, imageUrl: string) => Promise<void>;
}

/** Generic editor for any content block: headings, text, images, buttons and repeated cards. */
export default function ContentSectionEditor({
  section,
  onChange,
  showCards = true,
  showButtons = true,
  onSaveCardImage,
}: ContentSectionEditorProps) {
  const [savingCardId, setSavingCardId] = useState<string | null>(null);
  const [cardSaveMessage, setCardSaveMessage] = useState<{ cardId: string; text: string; error: boolean } | null>(null);
  const patch = (changes: Partial<ContentSection>) => onChange({ ...section, ...changes });

  const updateButton = (index: number, changes: Partial<ContentButton>) =>
    patch({ buttons: section.buttons.map((button, i) => (i === index ? { ...button, ...changes } : button)) });

  const updateCard = (id: string, changes: Partial<ContentCard>) =>
    patch({ cards: section.cards.map((card) => (card.id === id ? { ...card, ...changes } : card)) });

  const saveCardImage = async (card: ContentCard) => {
    if (!onSaveCardImage || !card.imageUrl) return;
    setSavingCardId(card.id);
    setCardSaveMessage(null);
    try {
      await onSaveCardImage(section.id, card.id, card.imageUrl);
      setCardSaveMessage({ cardId: card.id, text: "Card image saved.", error: false });
    } catch (error) {
      setCardSaveMessage({
        cardId: card.id,
        text: error instanceof Error ? error.message : "Could not save this card image.",
        error: true,
      });
    } finally {
      setSavingCardId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <FieldLabel>Visible on the website</FieldLabel>
        <Switch className="self-start" checked={section.enabled} onCheckedChange={(checked) => patch({ enabled: Boolean(checked) })} />
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Field>
          <FieldLabel>Heading</FieldLabel>
          <Input value={section.title} onChange={(e) => patch({ title: e.target.value })} />
        </Field>
        <Field>
          <FieldLabel>Subheading</FieldLabel>
          <Input value={section.subtitle} onChange={(e) => patch({ subtitle: e.target.value })} />
        </Field>
      </div>

      <Field>
        <FieldLabel>Description</FieldLabel>
        <Textarea rows={3} value={section.description} onChange={(e) => patch({ description: e.target.value })} />
      </Field>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <ImageUploadField
          label="Section image"
          value={section.imageUrl}
          onChange={(imageUrl) => patch({ imageUrl })}
        />
        <ImageUploadField
          label="Section background image"
          value={section.backgroundImageUrl}
          onChange={(backgroundImageUrl) => patch({ backgroundImageUrl })}
        />
      </div>

      {showButtons && (
        <div className="space-y-3">
          <FieldLabel>Buttons</FieldLabel>
          {section.buttons.map((button, index) => (
            <div key={index} className="grid grid-cols-1 items-end gap-3 md:grid-cols-[1fr_1.5fr_auto]">
              <Input aria-label="Button label" value={button.label} placeholder="Button text" onChange={(e) => updateButton(index, { label: e.target.value })} />
              <Input aria-label="Button link" value={button.url} placeholder="/page or https://…" onChange={(e) => updateButton(index, { url: e.target.value })} />
              <Button variant="ghost" size="sm" className="text-red-500" onClick={() => patch({ buttons: section.buttons.filter((_, i) => i !== index) })}>
                Remove
              </Button>
            </div>
          ))}
          <Button variant="outline" size="sm" onClick={() => patch({ buttons: [...section.buttons, { label: "", url: "" }] })}>
            Add button
          </Button>
        </div>
      )}

      {showCards && (
        <div className="space-y-3">
          <FieldLabel>Cards</FieldLabel>
          {section.cards.map((card) => (
            <div key={card.id} className="grid grid-cols-1 gap-3 rounded-xl border border-gray-200 p-4 md:grid-cols-2 dark:border-gray-800">
              <Input aria-label="Card title" value={card.title} placeholder="Card title" onChange={(e) => updateCard(card.id, { title: e.target.value })} />
              <Input aria-label="Card link" value={card.linkUrl} placeholder="/page or https://…" onChange={(e) => updateCard(card.id, { linkUrl: e.target.value })} />
              <Textarea aria-label="Card text" rows={2} className="md:col-span-2" value={card.description} placeholder="Card text" onChange={(e) => updateCard(card.id, { description: e.target.value })} />
              <div className="md:col-span-2">
                <ImageUploadField
                  label="Card image"
                  value={card.imageUrl}
                  onChange={(imageUrl) => {
                    updateCard(card.id, { imageUrl });
                    setCardSaveMessage(null);
                  }}
                />
                {onSaveCardImage && (
                  <div className="mt-3 space-y-2">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={!card.imageUrl || savingCardId !== null}
                      onClick={() => void saveCardImage(card)}
                    >
                      {savingCardId === card.id ? "Saving image…" : "Save card image"}
                    </Button>
                    {cardSaveMessage?.cardId === card.id && (
                      <p role={cardSaveMessage.error ? "alert" : "status"} className={`text-xs ${cardSaveMessage.error ? "text-red-600" : "text-green-600"}`}>
                        {cardSaveMessage.text}
                      </p>
                    )}
                  </div>
                )}
              </div>
              <div className="md:col-span-2">
                <Button variant="ghost" size="sm" className="text-red-500" onClick={() => patch({ cards: section.cards.filter((c) => c.id !== card.id) })}>
                  Remove card
                </Button>
              </div>
            </div>
          ))}
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              patch({ cards: [...section.cards, { id: createLocalId(), title: "", description: "", imageUrl: "", linkUrl: "" }] })
            }
          >
            Add card
          </Button>
        </div>
      )}
    </div>
  );
}
