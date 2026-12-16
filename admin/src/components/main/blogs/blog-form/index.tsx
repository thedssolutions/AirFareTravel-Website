"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import EmptyState from "@/components/main/shared/empty-state";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button, buttonVariants } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Link, useRouter } from "@/i18n/navigation";
import { analyzeBlogSeo } from "@/lib/blog/seo";
import { slugify, uniqueSlug } from "@/lib/blog/slug";
import { createBlog, getBlog, listAllBlogs, updateBlog } from "@/services/admin/blogs";
import ContentFields from "./content-fields";
import GeneralFields from "./general-fields";
import SeoFields from "./seo-fields";
import { BLOG_FORM_DEFAULTS, blogFormSchema, toBlogInput, toFormValues, type BlogFormValues } from "./schema";

interface BlogFormProps {
  /** undefined = create a new post */
  blogId?: string;
}

export default function BlogForm({ blogId }: BlogFormProps) {
  const router = useRouter();
  const isEdit = blogId !== undefined;
  const form = useForm<BlogFormValues>({
    resolver: zodResolver(blogFormSchema),
    defaultValues: BLOG_FORM_DEFAULTS,
    mode: "onTouched",
  });
  const { control, handleSubmit, setValue, reset, formState } = form;
  const { errors, submitCount, isSubmitting } = formState;

  const [loadState, setLoadState] = useState<"loading" | "ready" | "missing">(isEdit ? "loading" : "ready");
  const [takenSlugs, setTakenSlugs] = useState<string[]>([]);
  const [submitError, setSubmitError] = useState<string | null>(null);
  /** Once the author edits the slug, the title no longer overwrites it. */
  const slugEdited = useRef(isEdit);

  useEffect(() => {
    let cancelled = false;
    listAllBlogs()
      .then((all) => {
        if (!cancelled) setTakenSlugs(all.filter((blog) => blog.id !== blogId).map((blog) => blog.slug));
      })
      .catch(() => undefined);
    if (blogId) {
      getBlog(blogId)
        .then((blog) => {
          if (cancelled) return;
          if (!blog) {
            setLoadState("missing");
            return;
          }
          reset(toFormValues(blog));
          setLoadState("ready");
        })
        .catch(() => {
          if (!cancelled) setLoadState("missing");
        });
    }
    return () => {
      cancelled = true;
    };
  }, [blogId, reset]);

  const watched = useWatch({ control }) as BlogFormValues;
  const analysis = useMemo(() => analyzeBlogSeo(toBlogInput(watched)), [watched]);

  const onTitleEdited = (title: string) => {
    if (slugEdited.current) return;
    setValue("slug", uniqueSlug(slugify(title), takenSlugs), { shouldValidate: false });
  };

  const onValid = async (values: BlogFormValues) => {
    setSubmitError(null);
    try {
      const input = toBlogInput(values);
      if (blogId) await updateBlog(blogId, input);
      else await createBlog(input);
      router.push("/blogs");
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "Could not save the post.");
    }
  };

  if (loadState === "loading") return <EmptyState title="Loading post…" />;
  if (loadState === "missing") {
    return (
      <div>
        <EmptyState title="Post not found" description="It may have been deleted or is no longer available." />
        <div className="flex justify-center">
          <Link href="/blogs" className={buttonVariants({ variant: "outline", size: "sm" })}>
            Back to posts
          </Link>
        </div>
      </div>
    );
  }

  const hasErrors = Object.keys(errors).length > 0;

  return (
    <form onSubmit={handleSubmit(onValid)} noValidate className="flex flex-col gap-6">
      {submitError && (
        <Alert variant="destructive">
          <AlertDescription>{submitError}</AlertDescription>
        </Alert>
      )}
      {submitCount > 0 && hasErrors && (
        <Alert variant="destructive">
          <AlertDescription>Some fields need attention. Check each tab for the highlighted messages.</AlertDescription>
        </Alert>
      )}

      <Tabs defaultValue="general">
        <TabsList>
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="content">Content</TabsTrigger>
          <TabsTrigger value="seo">SEO</TabsTrigger>
        </TabsList>
        <div className="mt-4 rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/3">
          <TabsContent value="general">
            <GeneralFields form={form} onTitleEdited={onTitleEdited} onSlugEdited={() => (slugEdited.current = true)} />
          </TabsContent>
          <TabsContent value="content">
            <ContentFields form={form} />
          </TabsContent>
          <TabsContent value="seo">
            <SeoFields
              form={form}
              analysis={analysis}
              title={watched.title ?? ""}
              slug={watched.slug ?? ""}
              metaTitle={watched.metaTitle ?? ""}
              metaDescription={watched.metaDescription ?? ""}
            />
          </TabsContent>
        </div>
      </Tabs>

      <div className="flex flex-wrap items-center justify-end gap-3">
        <Link href="/blogs" className={buttonVariants({ variant: "outline" })}>
          Cancel
        </Link>
        {isEdit && (
          <Link href={`/blogs/${blogId}/preview`} className={buttonVariants({ variant: "outline" })}>
            Preview
          </Link>
        )}
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Saving…" : isEdit ? "Save changes" : "Create post"}
        </Button>
      </div>
    </form>
  );
}
