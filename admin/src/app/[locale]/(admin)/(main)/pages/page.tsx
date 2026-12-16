import PageBreadcrumb from "@/components/common/page-breadcrumb";
import PageList from "@/components/main/cms/pages/page-list";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Website pages | AirFare Travel Info Admin",
  description: "Manage flight, bus, holiday, company and help center pages.",
};

export default function PagesIndex() {
  return (
    <div>
      <PageBreadcrumb pageTitle="Website pages" />
      <PageList />
    </div>
  );
}
