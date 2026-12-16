import type { Metadata } from "next";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Travel catalog | AirFare Travel Admin",
  description: "Manage customer-facing travel offers.",
};

export default function ProductsPage() {
  redirect("/travel-catalog");
}
