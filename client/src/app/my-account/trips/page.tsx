import MyTripsPage from "@/components/account/MyTripsPage";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta("My Trips", "Review your Airfare Travel booking requests.", "/my-account/trips", { noindex: true });

export default function MyAccountTripsPage() {
  return <MyTripsPage />;
}
