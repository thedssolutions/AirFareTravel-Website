"use client";

import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BLOG_CATEGORY_OPTIONS } from "@/lib/domain/labels";
import { labelFor } from "@/lib/options";
import { BLOG_SORT_OPTIONS, EMPTY_BLOG_FILTERS, type BlogFilterState } from "./types";

interface BlogFiltersProps {
  value: BlogFilterState;
  onChange: (next: BlogFilterState) => void;
}

const STATUS_OPTIONS = [
  { value: "ALL", label: "All statuses" },
  { value: "PUBLISHED", label: "Published" },
  { value: "DRAFT", label: "Draft" },
];

const VISIBILITY_OPTIONS = [
  { value: "ALL", label: "All visibility" },
  { value: "VISIBLE", label: "Visible" },
  { value: "HIDDEN", label: "Hidden" },
];

export default function BlogFilters({ value, onChange }: BlogFiltersProps) {
  const update = (patch: Partial<BlogFilterState>) => onChange({ ...value, ...patch });
  const sortValue = `${value.sortBy}:${value.sortDir}`;

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-6">
      <Field className="xl:col-span-2">
        <FieldLabel>Search</FieldLabel>
        <Input placeholder="Search title, slug, tags" value={value.search} onChange={(event) => update({ search: event.target.value })} />
      </Field>
      <Field>
        <FieldLabel>Category</FieldLabel>
        <Select value={value.category} onValueChange={(next) => update({ category: (next ?? "ALL") as BlogFilterState["category"] })}>
          <SelectTrigger>
            <SelectValue>{value.category === "ALL" ? "All categories" : labelFor(BLOG_CATEGORY_OPTIONS, value.category)}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All categories</SelectItem>
            {BLOG_CATEGORY_OPTIONS.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>
      <Field>
        <FieldLabel>Status</FieldLabel>
        <Select value={value.status} onValueChange={(next) => update({ status: (next ?? "ALL") as BlogFilterState["status"] })}>
          <SelectTrigger>
            <SelectValue>{labelFor(STATUS_OPTIONS, value.status, "All statuses")}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            {STATUS_OPTIONS.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>
      <Field>
        <FieldLabel>Visibility</FieldLabel>
        <Select value={value.visibility} onValueChange={(next) => update({ visibility: (next ?? "ALL") as BlogFilterState["visibility"] })}>
          <SelectTrigger>
            <SelectValue>{labelFor(VISIBILITY_OPTIONS, value.visibility, "All visibility")}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            {VISIBILITY_OPTIONS.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>
      <Field>
        <FieldLabel>Sort by</FieldLabel>
        <Select
          value={sortValue}
          onValueChange={(next) => {
            const option = BLOG_SORT_OPTIONS.find((item) => item.value === next);
            if (option) update({ sortBy: option.sortBy, sortDir: option.sortDir });
          }}
        >
          <SelectTrigger>
            <SelectValue>{labelFor(BLOG_SORT_OPTIONS, sortValue, "Recently updated")}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            {BLOG_SORT_OPTIONS.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>
      <div className="md:col-span-2 xl:col-span-6">
        <Button variant="ghost" size="sm" onClick={() => onChange(EMPTY_BLOG_FILTERS)}>
          Clear filters
        </Button>
      </div>
    </div>
  );
}
