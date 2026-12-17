import PageBreadcrumb from "@/components/common/page-breadcrumb";
import AdminPayments from "@/components/main/travel/admin-payments";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Payments | AirFare Travel Admin",
  description: "Review payment transactions across configured gateways.",
};

export default function PaymentsPage() {
  return (
    <div>
      <PageBreadcrumb pageTitle="Payments" />
      <AdminPayments />
    </div>
  );
}
