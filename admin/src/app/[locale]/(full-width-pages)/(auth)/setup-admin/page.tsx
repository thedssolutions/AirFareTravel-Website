import SetupAdminForm from "@/components/others/auth/setup-admin-form";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Set up admin | AirFare Travel",
  description: "Create the first AirFare Travel admin account.",
};

export default function SetupAdminPage() {
  return <SetupAdminForm />;
}
