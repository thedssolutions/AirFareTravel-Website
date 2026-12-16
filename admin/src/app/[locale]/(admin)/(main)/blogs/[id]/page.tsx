import PageBreadcrumb from "@/components/common/page-breadcrumb";
import BlogForm from "@/components/main/blogs/blog-form";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Edit blog post | AirFare Travel Info Admin",
  description: "Edit a blog post's content, template and SEO settings.",
};

export default async function EditBlogPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <div>
      <PageBreadcrumb pageTitle="Edit blog post" />
      <BlogForm blogId={id} />
    </div>
  );
}
