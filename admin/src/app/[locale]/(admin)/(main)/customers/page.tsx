import type { Metadata } from "next";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Customer accounts | AirFare Travel Admin",
  description: "View registered customers and their travel request history.",
};

export default function CustomersPage() {
  redirect("/accounts");
}
