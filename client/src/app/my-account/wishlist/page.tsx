import WishlistPage from "@/components/account/WishlistPage";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta("Wishlist", "Review and manage your saved travel ideas.", "/my-account/wishlist", { noindex: true });

export default function MyAccountWishlistPage() {
  return <WishlistPage />;
}
