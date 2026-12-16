import PageBreadcrumb from "@/components/common/page-breadcrumb";
import SeoManagement from "@/components/main/cms/seo";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "SEO Management | AirFare Travel Info Admin",
  description: "SEO management for the AirFare Travel Info website.",
};

export default function SeoPage() {
  return (
    <div>
      <PageBreadcrumb pageTitle="SEO Management" />
      <SeoManagement />
    </div>
  );
}
