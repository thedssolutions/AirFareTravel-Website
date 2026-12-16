import PageBreadcrumb from "@/components/common/page-breadcrumb";
import BlogPreview from "@/components/main/blogs/blog-preview";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Blog preview | AirFare Travel Info Admin",
  description: "Preview a blog post at desktop, tablet and mobile widths.",
};

export default async function BlogPreviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <div>
      <PageBreadcrumb pageTitle="Blog preview" />
      <BlogPreview blogId={id} />
    </div>
  );
}
