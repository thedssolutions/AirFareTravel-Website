import PageBreadcrumb from "@/components/common/page-breadcrumb";
import TravelCatalogManager from "@/components/main/travel/travel-catalog-manager";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Travel catalog | AirFare Travel Admin",
  description: "Manage customer-facing travel offers.",
};

export default function TravelCatalogPage() {
  return (
    <div>
      <PageBreadcrumb pageTitle="Travel catalog" />
      <TravelCatalogManager />
    </div>
  );
}
