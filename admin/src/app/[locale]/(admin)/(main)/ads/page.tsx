import PageBreadcrumb from "@/components/common/page-breadcrumb";
import AdsManager from "@/components/main/cms/ads";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Homepage ads | AirFare Travel Info Admin",
  description: "Manage promotional ads displayed on the customer homepage.",
};

export default function AdsPage() {
  return (
    <div>
      <PageBreadcrumb pageTitle="Homepage ads" />
      <AdsManager />
    </div>
  );
}
