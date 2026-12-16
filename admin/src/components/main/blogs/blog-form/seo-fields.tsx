"use client";

import { Controller, type UseFormReturn } from "react-hook-form";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { META_DESCRIPTION_RANGE, META_TITLE_RANGE, type SeoAnalysis } from "@/lib/blog/seo";
import SeoPreview from "./seo-preview";
import type { BlogFormValues } from "./schema";

interface SeoFieldsProps {
  form: UseFormReturn<BlogFormValues>;
  analysis: SeoAnalysis;
  title: string;
  slug: string;
  metaTitle: string;
  metaDescription: string;
}

function counterClass(length: number, min: number, max: number): string {
  if (length === 0) return "text-gray-500 dark:text-gray-400";
  return length >= min && length <= max ? "text-green-600 dark:text-green-400" : "text-amber-600 dark:text-amber-400";
}

export default function SeoFields({ form, analysis, title, slug, metaTitle, metaDescription }: SeoFieldsProps) {
  const { register, control, formState: { errors } } = form;
  const shownTitle = metaTitle.trim() || title;

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
      <div className="flex flex-col gap-5">
        <Field>
          <FieldLabel>Meta title</FieldLabel>
          <Input {...register("metaTitle")} />
          <FieldDescription>
            <span className={counterClass(shownTitle.length, META_TITLE_RANGE.min, META_TITLE_RANGE.max)}>
              {analysis.metaTitleLength} characters (aim for {META_TITLE_RANGE.min}–{META_TITLE_RANGE.max})
            </span>
          </FieldDescription>
          <FieldError errors={[errors.metaTitle]} />
        </Field>

        <Field>
          <FieldLabel>Meta description</FieldLabel>
          <Textarea rows={3} {...register("metaDescription")} />
          <FieldDescription>
            <span className={counterClass(metaDescription.length, META_DESCRIPTION_RANGE.min, META_DESCRIPTION_RANGE.max)}>
              {analysis.metaDescriptionLength} characters (aim for {META_DESCRIPTION_RANGE.min}–{META_DESCRIPTION_RANGE.max})
            </span>
          </FieldDescription>
          <FieldError errors={[errors.metaDescription]} />
        </Field>

        <Field>
          <FieldLabel>Focus keyword</FieldLabel>
          <Input placeholder="e.g. goa beaches" {...register("focusKeyword")} />
          <FieldError errors={[errors.focusKeyword]} />
        </Field>

        <Field>
          <FieldLabel>Canonical URL</FieldLabel>
          <Input placeholder="Leave empty to use this post's URL" {...register("canonicalUrl")} />
          <FieldError errors={[errors.canonicalUrl]} />
        </Field>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Controller
            control={control}
            name="noIndex"
            render={({ field }) => (
              <Field>
                <FieldLabel>Hide from search (noindex)</FieldLabel>
                <Switch className="self-start" checked={field.value} onCheckedChange={(checked) => field.onChange(Boolean(checked))} />
              </Field>
            )}
          />
          <Controller
            control={control}
            name="noFollow"
            render={({ field }) => (
              <Field>
                <FieldLabel>Do not follow links (nofollow)</FieldLabel>
                <Switch className="self-start" checked={field.value} onCheckedChange={(checked) => field.onChange(Boolean(checked))} />
              </Field>
            )}
          />
        </div>

        <Field>
          <FieldLabel>Open Graph title</FieldLabel>
          <Input placeholder="Defaults to the meta title" {...register("ogTitle")} />
          <FieldError errors={[errors.ogTitle]} />
        </Field>
        <Field>
          <FieldLabel>Open Graph description</FieldLabel>
          <Textarea rows={2} placeholder="Defaults to the meta description" {...register("ogDescription")} />
          <FieldError errors={[errors.ogDescription]} />
        </Field>
        <Field>
          <FieldLabel>Open Graph image</FieldLabel>
          <Input placeholder="Defaults to the featured image" {...register("ogImage")} />
          <FieldError errors={[errors.ogImage]} />
        </Field>
      </div>

      <div className="flex flex-col gap-5">
        <SeoPreview title={shownTitle} slug={slug} description={metaDescription || form.getValues("excerpt")} />

        <div className="rounded-xl border border-gray-200 p-4 dark:border-gray-800">
          <div className="mb-2 flex items-center justify-between">
            <p className="text-sm font-medium text-gray-800 dark:text-white/90">SEO score</p>
            <p className="text-sm font-semibold text-gray-800 dark:text-white/90">{analysis.score}/100</p>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
            <div
              className="h-full rounded-full bg-brand-500 transition-all"
              style={{ width: `${analysis.score}%` }}
              role="progressbar"
              aria-valuenow={analysis.score}
              aria-valuemin={0}
              aria-valuemax={100}
            />
          </div>
          <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
            {analysis.wordCount} words in the body. This check runs in the browser and is not a search ranking.
          </p>
          <ul className="mt-4 flex flex-col gap-2">
            {analysis.checks.map((check) => (
              <li key={check.id} className="flex items-start gap-2 text-sm">
                <span
                  aria-label={check.passed ? "Passed" : "Needs attention"}
                  className={`mt-0.5 inline-flex size-4 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white ${
                    check.passed ? "bg-green-500" : "bg-amber-500"
                  }`}
                >
                  {check.passed ? "✓" : "!"}
                </span>
                <span>
                  <span className="text-gray-800 dark:text-white/90">{check.label}</span>
                  {!check.passed && <span className="block text-xs text-gray-500 dark:text-gray-400">{check.hint}</span>}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
