"use client";

import ReorderList from "@/components/main/shared/reorder-list";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { createLocalId } from "@/lib/ids";
import type { TravelPageExtras } from "@/lib/domain/types";
import ImageUploadField from "../../shared/image-upload-field";

interface TravelExtrasEditorProps {
  extras: TravelPageExtras;
  onChange: (extras: TravelPageExtras) => void;
  /** "destinations" for flights, "routes" for buses. */
  featuredLabel: string;
}

/** Flight and bus specific content: search form visibility, offers, featured items and providers. */
export default function TravelExtrasEditor({ extras, onChange, featuredLabel }: TravelExtrasEditorProps) {
  const patch = (changes: Partial<TravelPageExtras>) => onChange({ ...extras, ...changes });

  return (
    <div className="space-y-6">
      <label className="flex items-center gap-3 text-sm text-gray-700 dark:text-gray-300">
        <Switch className="self-start" checked={extras.searchFormVisible} onCheckedChange={(checked) => patch({ searchFormVisible: Boolean(checked) })} />
        Show the search form on this page
      </label>

      <Field>
        <FieldLabel>{featuredLabel} (one per line)</FieldLabel>
        <Textarea
          rows={4}
          value={extras.featuredItems.join("\n")}
          onChange={(e) => patch({ featuredItems: e.target.value.split("\n").map((v) => v.trim()).filter(Boolean) })}
        />
      </Field>

      <div className="space-y-3">
        <FieldLabel>Promotional offers</FieldLabel>
        <ReorderList
          items={extras.promotionalOffers}
          onChange={(promotionalOffers) => patch({ promotionalOffers })}
          renderItem={(offer) => (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <Input aria-label="Offer title" value={offer.title} placeholder="Offer title" onChange={(e) => patch({ promotionalOffers: extras.promotionalOffers.map((o) => (o.id === offer.id ? { ...o, title: e.target.value } : o)) })} />
              <Input aria-label="Offer link" value={offer.linkUrl} placeholder="/page or https://…" onChange={(e) => patch({ promotionalOffers: extras.promotionalOffers.map((o) => (o.id === offer.id ? { ...o, linkUrl: e.target.value } : o)) })} />
              <Textarea aria-label="Offer text" rows={2} className="md:col-span-2" value={offer.description} placeholder="Offer text" onChange={(e) => patch({ promotionalOffers: extras.promotionalOffers.map((o) => (o.id === offer.id ? { ...o, description: e.target.value } : o)) })} />
              <div className="md:col-span-2">
                <ImageUploadField
                  label="Offer image"
                  value={offer.imageUrl}
                  onChange={(imageUrl) => patch({ promotionalOffers: extras.promotionalOffers.map((o) => (o.id === offer.id ? { ...o, imageUrl } : o)) })}
                />
              </div>
              <div className="flex items-center justify-between md:col-span-2">
                <label className="flex items-center gap-2 text-sm">
                  <Switch className="self-start" checked={offer.enabled} onCheckedChange={(checked) => patch({ promotionalOffers: extras.promotionalOffers.map((o) => (o.id === offer.id ? { ...o, enabled: Boolean(checked) } : o)) })} />
                  Visible
                </label>
                <Button variant="ghost" size="sm" className="text-red-500" onClick={() => patch({ promotionalOffers: extras.promotionalOffers.filter((o) => o.id !== offer.id) })}>
                  Remove offer
                </Button>
              </div>
            </div>
          )}
        />
        <Button variant="outline" size="sm" onClick={() => patch({ promotionalOffers: [...extras.promotionalOffers, { id: createLocalId(), title: "", description: "", imageUrl: "", linkUrl: "", enabled: true }] })}>
          Add offer
        </Button>
      </div>

      <div className="space-y-3">
        <FieldLabel>Airlines and bus operators</FieldLabel>
        <ReorderList
          items={extras.providers}
          onChange={(providers) => patch({ providers })}
          renderItem={(provider) => (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <Input aria-label="Provider name" value={provider.name} placeholder="Name" onChange={(e) => patch({ providers: extras.providers.map((p) => (p.id === provider.id ? { ...p, name: e.target.value } : p)) })} />
              <ImageUploadField
                label="Provider logo"
                value={provider.logoUrl}
                onChange={(logoUrl) => patch({ providers: extras.providers.map((p) => (p.id === provider.id ? { ...p, logoUrl } : p)) })}
              />
              <Textarea aria-label="Provider description" rows={2} className="md:col-span-2" value={provider.description} placeholder="Description" onChange={(e) => patch({ providers: extras.providers.map((p) => (p.id === provider.id ? { ...p, description: e.target.value } : p)) })} />
              <div className="md:col-span-2">
                <Button variant="ghost" size="sm" className="text-red-500" onClick={() => patch({ providers: extras.providers.filter((p) => p.id !== provider.id) })}>
                  Remove
                </Button>
              </div>
            </div>
          )}
        />
        <Button variant="outline" size="sm" onClick={() => patch({ providers: [...extras.providers, { id: createLocalId(), name: "", logoUrl: "", description: "" }] })}>
          Add provider
        </Button>
      </div>
    </div>
  );
}
