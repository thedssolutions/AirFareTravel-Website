"use client";

import { Controller, type UseFormReturn } from "react-hook-form";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { BLOG_CATEGORY_OPTIONS, BLOG_STATUS_OPTIONS, BLOG_VISIBILITY_OPTIONS } from "@/lib/domain/labels";
import { labelFor } from "@/lib/options";
import type { BlogFormValues } from "./schema";

interface GeneralFieldsProps {
  form: UseFormReturn<BlogFormValues>;
  onTitleEdited: (title: string) => void;
  onSlugEdited: () => void;
}

export default function GeneralFields({ form, onTitleEdited, onSlugEdited }: GeneralFieldsProps) {
  const { register, control, formState: { errors }, watch } = form;
  const excerptLength = (watch("excerpt") ?? "").length;

  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
      <Field className="md:col-span-2">
        <FieldLabel>Title</FieldLabel>
        <Input
          placeholder="A clear, specific title"
          {...register("title", { onChange: (event) => onTitleEdited(event.target.value) })}
        />
        <FieldError errors={[errors.title]} />
      </Field>

      <Field>
        <FieldLabel>URL slug</FieldLabel>
        <Input {...register("slug", { onChange: onSlugEdited })} />
        <FieldDescription>Generated from the title until you edit it.</FieldDescription>
        <FieldError errors={[errors.slug]} />
      </Field>

      <Field>
        <FieldLabel>Author</FieldLabel>
        <Input {...register("authorName")} />
        <FieldError errors={[errors.authorName]} />
      </Field>

      <Field>
        <FieldLabel>Category</FieldLabel>
        <Controller
          control={control}
          name="category"
          render={({ field }) => (
            <Select value={field.value} onValueChange={(next) => field.onChange(next)}>
              <SelectTrigger>
                <SelectValue>{labelFor(BLOG_CATEGORY_OPTIONS, field.value)}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                {BLOG_CATEGORY_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
      </Field>

      <Field>
        <FieldLabel>Tags</FieldLabel>
        <Input placeholder="goa, beaches, weekend trips" {...register("tagsText")} />
        <FieldDescription>Separate tags with commas.</FieldDescription>
      </Field>

      <Field className="md:col-span-2">
        <FieldLabel>Excerpt</FieldLabel>
        <Textarea rows={3} {...register("excerpt")} />
        <FieldDescription>{excerptLength}/300 characters. Shown on the listing card.</FieldDescription>
        <FieldError errors={[errors.excerpt]} />
      </Field>

      <Field>
        <FieldLabel>Status</FieldLabel>
        <Controller
          control={control}
          name="status"
          render={({ field }) => (
            <Select value={field.value} onValueChange={(next) => field.onChange(next)}>
              <SelectTrigger>
                <SelectValue>{labelFor(BLOG_STATUS_OPTIONS, field.value)}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                {BLOG_STATUS_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
        <FieldDescription>Published posts need a featured image and body content.</FieldDescription>
      </Field>

      <Field>
        <FieldLabel>Visibility</FieldLabel>
        <Controller
          control={control}
          name="visibility"
          render={({ field }) => (
            <Select value={field.value} onValueChange={(next) => field.onChange(next)}>
              <SelectTrigger>
                <SelectValue>{labelFor(BLOG_VISIBILITY_OPTIONS, field.value)}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                {BLOG_VISIBILITY_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
        <FieldDescription>Hidden posts stay in the admin but are not shown on the site.</FieldDescription>
      </Field>

      <Field>
        <FieldLabel>Publish date</FieldLabel>
        <Input type="date" {...register("publishDate")} />
        <FieldError errors={[errors.publishDate]} />
      </Field>

      <div className="flex flex-col gap-4">
        <Controller
          control={control}
          name="isFeatured"
          render={({ field }) => (
            <Field>
              <FieldLabel>Featured post</FieldLabel>
              <Switch className="self-start" checked={field.value} onCheckedChange={(checked) => field.onChange(Boolean(checked))} />
            </Field>
          )}
        />
        <Controller
          control={control}
          name="commentsEnabled"
          render={({ field }) => (
            <Field>
              <FieldLabel>Allow comments</FieldLabel>
              <Switch className="self-start" checked={field.value} onCheckedChange={(checked) => field.onChange(Boolean(checked))} />
            </Field>
          )}
        />
      </div>
    </div>
  );
}
