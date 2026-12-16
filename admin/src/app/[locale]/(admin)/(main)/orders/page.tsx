import type { Metadata } from "next";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Booking requests | AirFare Travel Admin",
  description: "Review and update customer travel booking requests.",
};

export default function OrdersPage() {
  redirect("/booking-requests");
}
