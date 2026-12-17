import CustomerProfilePage from "@/components/account/CustomerProfilePage";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta("My Account", "Sign in or register for your Airfare Travel account.", "/my-account", { noindex: true });

export default function MyAccountPage() {
  return <CustomerProfilePage />;
}
