import type { Metadata, Viewport } from "next";
import "./globals.css";
// import Header from "@/components/Header";
import SiteHeader  from "@/components/SiteHeader";
import SiteTopBar from "@/components/SiteTopBar";
import Footer from "@/components/Footer";
import FloatingContact from "@/components/FloatingContact";
import { AuthProvider } from "@/components/AuthProvider";
import { FOOTER, SITE } from "@/lib/data";
import { getPublishedContent, type PublishedFooter, type PublishedHeader } from "@/lib/public-content";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getPublishedContent<{
    siteTitleSuffix: string;
    defaultDescription: string;
    defaultOgImageUrl: string;
  }>("seo");
  const defaultDescription = seo?.defaultDescription ||
    "Book affordable domestic and international flights with Airfare Travel. Explore flight deals, get personalized booking assistance, and contact our travel experts for support.";
  return {
    title: {
      default: "Book Cheap International Flights | Airfare Travel",
      template: `%s | ${seo?.siteTitleSuffix || SITE.name}`,
    },
    description: defaultDescription,
    metadataBase: new URL(SITE.url),
    icons: {
      icon: SITE.popupLogo,
      shortcut: SITE.popupLogo,
      apple: SITE.popupLogo,
    },
    openGraph: {
      siteName: SITE.name,
      type: "website",
      description: defaultDescription,
      images: seo?.defaultOgImageUrl ? [seo.defaultOgImageUrl] : undefined,
    },
  };
}

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "TravelAgency",
  name: SITE.name,
  url: SITE.url,
  logo: SITE.logo,
  email: SITE.email,
  telephone: SITE.phoneIntl,
  address: { "@type": "PostalAddress", streetAddress: FOOTER.branch.address },
  sameAs: FOOTER.social.map((s) => s.href),
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [header, footer] = await Promise.all([
    getPublishedContent<PublishedHeader>("header"),
    getPublishedContent<PublishedFooter>("footer"),
  ]);

  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body className="font-sans antialiased">
        <AuthProvider>
          <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-white focus:px-3 focus:py-2">Skip to content</a>
          {/* <Header /> */}
          <SiteTopBar />
          <SiteHeader settings={header} />
          <main id="main">
            {children}
          </main>
          <Footer settings={footer} />
          <FloatingContact />
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        </AuthProvider>
      </body>
    </html>
  );
}
