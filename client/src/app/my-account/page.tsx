import AccountPanel from "@/components/AccountPanel";
import PageHero from "@/components/ui/PageHero";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta("My Account", "Sign in or register for your Airfare Travel account.", "/my-account", { noindex: true });

export default function MyAccountPage() {
  return (
    <>
      <PageHero compact title="My Account" crumbs={[{ label: "My Account" }]} />
      <section className="section">
        <div className="container-x">
          <AccountPanel />
        </div>
      </section>
    </>
  );
}
