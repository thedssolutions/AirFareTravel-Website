import type { Metadata } from "next";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Travel catalog | AirFare Travel Admin",
  description: "Manage pricing on customer-facing travel offers.",
};

export default function PricingPage() {
  redirect("/travel-catalog");
}
