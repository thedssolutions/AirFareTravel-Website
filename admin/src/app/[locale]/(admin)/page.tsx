import OperationsDashboard from "@/components/main/operations/operations-dashboard";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "AirFare Travel Admin",
  description: "Live travel operations and customer request dashboard.",
};

export default function AdminDashboard() {
  return <OperationsDashboard />;
}
