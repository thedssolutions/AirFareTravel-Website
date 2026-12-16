import PageBreadcrumb from "@/components/common/page-breadcrumb";
import MediaLibrary from "@/components/main/media";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Media library | AirFare Travel Info Admin",
  description: "Media library for the AirFare Travel Info website.",
};

export default function MediaPage() {
  return (
    <div>
      <PageBreadcrumb pageTitle="Media library" />
      <MediaLibrary />
    </div>
  );
}
