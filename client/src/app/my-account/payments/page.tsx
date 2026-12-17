import PaymentsPage from "@/components/account/PaymentsPage";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta("Make a payment", "Check payment availability for your Airfare Travel booking.", "/my-account/payments", { noindex: true });

export default function MyAccountPaymentsPage() {
  return <PaymentsPage />;
}
