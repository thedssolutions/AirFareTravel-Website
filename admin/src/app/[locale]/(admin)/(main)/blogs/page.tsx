import PageBreadcrumb from "@/components/common/page-breadcrumb";
import BlogList from "@/components/main/blogs/blog-list";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Blog Management | AirFare Travel Info Admin",
  description: "Create, edit, hide and publish travel blog posts.",
};

export default function BlogsPage() {
  return (
    <div>
      <PageBreadcrumb pageTitle="Blog Management" />
      <BlogList />
    </div>
  );
}
