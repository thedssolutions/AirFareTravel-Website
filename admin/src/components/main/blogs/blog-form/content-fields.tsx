"use client";

import Image from "next/image";
import { useState } from "react";
import { Controller, type UseFormReturn } from "react-hook-form";
import BlockBuilder from "@/components/main/blogs/block-builder";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ALIGNMENT_OPTIONS, SECTION_SPACING_OPTIONS, WIDTH_OPTIONS } from "@/lib/blog/layout-options";
import { BLOG_TEMPLATE_OPTIONS } from "@/lib/domain/labels";
import { BLOG_TEMPLATE_DESCRIPTIONS } from "@/lib/blog/templates";
import { labelFor } from "@/lib/options";
import type { BlogFormValues } from "./schema";

const SAMPLE_IMAGES = [
  "/images/grid-image/image-01.png",
  "/images/grid-image/image-02.png",
  "/images/carousel/carousel-01.png",
  "/images/cards/card-01.png",
];

interface ContentFieldsProps {
  form: UseFormReturn<BlogFormValues>;
}

export default function ContentFields({ form }: ContentFieldsProps) {
  const { register, control, setValue, watch, formState: { errors } } = form;
  const template = watch("template");
  const featuredImage = watch("featuredImage");
  const [uploadNote, setUploadNote] = useState<string | null>(null);

  const onUpload = (file: File | undefined) => {
    if (!file) return;
    setValue("featuredImage", URL.createObjectURL(file), { shouldValidate: true });
    setUploadNote(`Preview only: "${file.name}" is not uploaded. Connect a media store to keep it.`);
  };

  return (
    <div className="flex flex-col gap-6">
      <Field>
        <FieldLabel>Template</FieldLabel>
        <Controller
          control={control}
          name="template"
          render={({ field }) => (
            <Select value={field.value} onValueChange={(next) => field.onChange(next)}>
              <SelectTrigger>
                <SelectValue>{labelFor(BLOG_TEMPLATE_OPTIONS, field.value)}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                {BLOG_TEMPLATE_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
        <FieldDescription>{BLOG_TEMPLATE_DESCRIPTIONS[template]}</FieldDescription>
      </Field>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <Field className="md:col-span-2">
          <FieldLabel>Featured image URL</FieldLabel>
          <Input placeholder="/images/… or https://…" {...register("featuredImage")} />
          <FieldError errors={[errors.featuredImage]} />
          <div className="mt-3 flex flex-wrap items-center gap-3">
            {SAMPLE_IMAGES.map((src) => (
              <button
                key={src}
                type="button"
                onClick={() => setValue("featuredImage", src, { shouldValidate: true })}
                className={`relative h-14 w-20 overflow-hidden rounded-lg border-2 ${featuredImage === src ? "border-brand-500" : "border-transparent"}`}
                aria-label={`Use sample image ${src.split("/").pop()}`}
              >
                <Image src={src} alt="" fill sizes="80px" className="object-cover" />
              </button>
            ))}
          </div>
          <div className="mt-3">
            <input
              type="file"
              accept="image/*"
              aria-label="Choose a featured image to preview"
              onChange={(event) => onUpload(event.target.files?.[0])}
              className="text-sm text-gray-600 file:mr-3 file:rounded-lg file:border-0 file:bg-gray-100 file:px-3 file:py-2 dark:text-gray-400 dark:file:bg-gray-800"
            />
            {uploadNote && <FieldDescription>{uploadNote}</FieldDescription>}
          </div>
        </Field>

        <Field className="md:col-span-2">
          <FieldLabel>Gallery image URLs</FieldLabel>
          <Textarea rows={3} placeholder={"One URL per line"} {...register("galleryText")} />
          <FieldDescription>Gallery images are stored as URLs in the demo. Uploads are preview only.</FieldDescription>
        </Field>
      </div>

      {template === "CUSTOM" ? (
        <div className="flex flex-col gap-6">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            <Field>
              <FieldLabel>Content width</FieldLabel>
              <Controller
                control={control}
                name="contentWidth"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={(next) => field.onChange(next)}>
                    <SelectTrigger>
                      <SelectValue>{labelFor(WIDTH_OPTIONS, field.value)}</SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {WIDTH_OPTIONS.map((option) => (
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
              <FieldLabel>Heading alignment</FieldLabel>
              <Controller
                control={control}
                name="headingAlign"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={(next) => field.onChange(next)}>
                    <SelectTrigger>
                      <SelectValue>{labelFor(ALIGNMENT_OPTIONS, field.value)}</SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {ALIGNMENT_OPTIONS.map((option) => (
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
              <FieldLabel>Section spacing</FieldLabel>
              <Controller
                control={control}
                name="sectionSpacing"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={(next) => field.onChange(next)}>
                    <SelectTrigger>
                      <SelectValue>{labelFor(SECTION_SPACING_OPTIONS, field.value)}</SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {SECTION_SPACING_OPTIONS.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </Field>
          </div>
          <Controller
            control={control}
            name="blocks"
            render={({ field }) => <BlockBuilder value={field.value} onChange={field.onChange} />}
          />
          <FieldError errors={[errors.blocks]} />
        </div>
      ) : (
        <Field>
          <FieldLabel>Body content</FieldLabel>
          <Textarea rows={14} placeholder="Write the article. Separate paragraphs with a blank line." {...register("content")} />
          <FieldDescription>Plain text for this template. Use the Custom Builder for rich layouts.</FieldDescription>
          <FieldError errors={[errors.content]} />
        </Field>
      )}
    </div>
  );
}
