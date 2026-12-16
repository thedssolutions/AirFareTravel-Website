import PasswordResetPanel from "@/components/PasswordResetPanel";
import PageHero from "@/components/ui/PageHero";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta("Reset Password", "Choose a new password for your Airfare Travel account.", "/my-account/reset-password", { noindex: true });

export default function ResetPasswordPage() {
  return (
    <>
      <PageHero compact title="Choose a new password" crumbs={[{ label: "My Account", href: "/my-account" }, { label: "Reset Password" }]} />
      <section className="section">
        <div className="container-x"><PasswordResetPanel /></div>
      </section>
    </>
  );
}
