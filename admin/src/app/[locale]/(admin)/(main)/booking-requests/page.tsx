import PageBreadcrumb from "@/components/common/page-breadcrumb";
import TravelBookingRequests from "@/components/main/travel/travel-booking-requests";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Booking requests | AirFare Travel Admin",
  description: "Review and update customer travel booking requests.",
};

export default function BookingRequestsPage() {
  return (
    <div>
      <PageBreadcrumb pageTitle="Booking requests" />
      <TravelBookingRequests />
    </div>
  );
}
