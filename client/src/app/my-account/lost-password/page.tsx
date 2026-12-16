import AccountPanel from "@/components/AccountPanel";
import PageHero from "@/components/ui/PageHero";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta("Lost Password", "Reset your Airfare Travel account password.", "/my-account/lost-password", { noindex: true });

export default function LostPasswordPage() {
  return (
    <>
      <PageHero compact title="Lost your password?" crumbs={[{ label: "My Account", href: "/my-account" }, { label: "Lost Password" }]} />
      <section className="section"><div className="container-x"><AccountPanel initial="reset" /></div></section>
    </>
  );
}
