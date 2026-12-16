import PageBreadcrumb from "@/components/common/page-breadcrumb";
import HeaderCms from "@/components/main/cms/header";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Header | AirFare Travel Info Admin",
  description: "Header management for the AirFare Travel Info website.",
};

export default function HeaderPage() {
  return (
    <div>
      <PageBreadcrumb pageTitle="Header" />
      <HeaderCms />
    </div>
  );
}
