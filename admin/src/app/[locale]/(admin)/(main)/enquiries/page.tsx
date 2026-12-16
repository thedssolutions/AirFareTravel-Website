import PageBreadcrumb from "@/components/common/page-breadcrumb";
import EnquiryInbox from "@/components/main/operations/enquiry-inbox";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Enquiries | AirFare Travel Admin",
  description: "Manage customer contact and travel enquiries.",
};

export default function EnquiriesPage() {
  return (
    <div>
      <PageBreadcrumb pageTitle="Enquiries" />
      <EnquiryInbox />
    </div>
  );
}
