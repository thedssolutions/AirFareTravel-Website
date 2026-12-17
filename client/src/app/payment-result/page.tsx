import GuestPaymentResult from "@/components/GuestPaymentResult";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta("Payment status", "Check the status of your guest payment.", "/payment-result", { noindex: true });

export default function PaymentResultPage() {
  return <GuestPaymentResult />;
}
