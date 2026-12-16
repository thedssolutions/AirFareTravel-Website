import type { Metadata } from "next";
import PageBreadcrumb from "@/components/common/page-breadcrumb";
import TravelCatalogImportExport from "@/components/main/inventory/import-export/travel-catalog-import-export";

export const metadata: Metadata = {
  title: "Travel catalog import and export | AirFare Travel Admin",
  description: "Import or export customer-facing travel offers as CSV.",
};

export default function ImportExportPage() {
  return (
    <div>
      <PageBreadcrumb pageTitle="Travel catalog import and export" />
      <TravelCatalogImportExport />
    </div>
  );
}
