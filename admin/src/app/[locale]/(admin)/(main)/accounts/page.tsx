import PageBreadcrumb from "@/components/common/page-breadcrumb";
import CustomerAccounts from "@/components/main/operations/customer-accounts";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Customer accounts | AirFare Travel Admin",
  description: "View registered customers and their travel request history.",
};

export default function CustomerAccountsPage() {
  return (
    <div>
      <PageBreadcrumb pageTitle="Customer accounts" />
      <CustomerAccounts />
    </div>
  );
}
