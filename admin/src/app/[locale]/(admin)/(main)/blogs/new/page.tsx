import PageBreadcrumb from "@/components/common/page-breadcrumb";
import BlogForm from "@/components/main/blogs/blog-form";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "New blog post | AirFare Travel Info Admin",
  description: "Create a travel blog post with a template, SEO settings and a preview.",
};

export default function NewBlogPage() {
  return (
    <div>
      <PageBreadcrumb pageTitle="New blog post" />
      <BlogForm />
    </div>
  );
}
