import PageBreadcrumb from "@/components/common/page-breadcrumb";
import FooterCms from "@/components/main/cms/footer";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Footer | AirFare Travel Info Admin",
  description: "Footer management for the AirFare Travel Info website.",
};

export default function FooterPage() {
  return (
    <div>
      <PageBreadcrumb pageTitle="Footer" />
      <FooterCms />
    </div>
  );
}
