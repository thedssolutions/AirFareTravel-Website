import PageBreadcrumb from "@/components/common/page-breadcrumb";
import HomepageCms from "@/components/main/cms/homepage";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Homepage sections | AirFare Travel Info Admin",
  description: "Homepage section management for the AirFare Travel Info website.",
};

export default function HomepagePage() {
  return (
    <div>
      <PageBreadcrumb pageTitle="Homepage sections" />
      <HomepageCms />
    </div>
  );
}
