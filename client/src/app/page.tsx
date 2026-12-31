import Hero from "@/components/Hero";
import ServiceTiles from "@/components/ServiceTiles";
import WhyChooseUs from "@/components/WhyChooseUs";
import Intro from "@/components/Intro";
import PopularTours from "@/components/PopularTours";
import HomeDestinations from "@/components/HomeDestinations";
import HowItWorks from "@/components/HowItWorks";
import About from "@/components/About";
import FAQSection from "@/components/ui/FAQSection";
import CTASection from "@/components/ui/CTASection";
import { HOME_FAQS } from "@/lib/content";
// import PaperPlaneAnimation from "@/components/PaperPlaneAnimation";
// import { SiteHeader } from "@/components/SiteHeader_2";

import {HeroBanner} from "@/components/HeroBanner";
import { PopularDestinations } from "@/components/PopularDestinations";
import { TrendingRoutes } from "@/components/TrendingRoutes";
import { TravelStories } from "@/components/TravelStories";
import ServiceQuickLinks from "@/components/ServiceQuickLinks";
import PublishedHomepage from "@/components/PublishedHomepage";
import HomepageContentLayout from "@/components/HomepageContentLayout";
import FlightLandingContent from "@/components/FlightLandingContent";
import {
  BusLandingContent,
  CabLandingContent,
  CruiseLandingContent,
  HolidayLandingContent,
  HotelLandingContent,
  VisaLandingContent,
} from "@/components/ServiceLandingContent";
import { getPublishedContent, getPublishedPage, listPublishedBlogs, toPublicBlogPost, type PublishedAdsSettings } from "@/lib/public-content";
import { pageMetaForPath } from "@/lib/seo";

export async function generateMetadata() {
  return pageMetaForPath(
  "Book Cheap International Flights",
  "Book affordable domestic and international flights with Airfare Travel. Explore flight deals, get personalized booking assistance, and contact our travel experts for support.",
  "/",
  );
}

type HomepageSection = {
  id: string;
  order: number;
  type: string;
  title: string;
  subtitle: string;
  description: string;
  imageUrl: string;
  backgroundImageUrl: string;
  buttons: Array<{ label: string; url: string }>;
  cards: Array<{ id: string; title: string; description: string; imageUrl: string; linkUrl: string }>;
  enabled: boolean;
};

export const dynamic = "force-dynamic";

export default async function Home() {
  const [publishedBlogs, homepage, ads, flightPage, hotelPage, busPage] = await Promise.all([
    listPublishedBlogs(),
    getPublishedContent<{ sections: HomepageSection[] }>("homepage"),
    getPublishedContent<PublishedAdsSettings>("ads"),
    getPublishedPage("flight-tickets-booking"),
    getPublishedPage("cheap-hotel-deals"),
    getPublishedPage("online-bus-ticket-booking"),
  ]);
  const stories = publishedBlogs?.map(toPublicBlogPost);
  const storyTabs = stories?.length
    ? [{
        id: "published",
        label: "Latest stories",
        items: stories.slice(0, 8).map((story) => ({
          slug: story.slug,
          title: story.title,
          excerpt: story.excerpt,
          category: story.category,
          image: story.image ?? "/blog-flight-tips-clouds.jpg",
          href: `/blogs/${story.slug}`,
        })),
      }]
    : undefined;
  const mobileServiceContent = {
    flights: <FlightLandingContent page={flightPage} />,
    hotels: <HotelLandingContent page={hotelPage} />,
    holidays: <HolidayLandingContent />,
    bus: <BusLandingContent page={busPage} />,
    cruise: <CruiseLandingContent />,
    cabs: <CabLandingContent />,
    visa: <VisaLandingContent />,
  };
  return (
    <>
      {/* <PaperPlaneAnimation /> */}
      {homepage?.sections?.length ? (
        <PublishedHomepage sections={homepage.sections} ads={ads} />
      ) : (
      <main>
      {/* <SiteHeader /> */}
      <HeroBanner mobileServiceContent={mobileServiceContent} />
      <HomepageContentLayout ads={ads}>
        <ServiceQuickLinks />
        <PopularDestinations />
        <ServiceTiles />
        <TrendingRoutes />
        <TravelStories tabs={storyTabs} />
        <WhyChooseUs />
        <PopularTours />
        <HomeDestinations />
        <Intro />
        <About />
        <FAQSection faqs={HOME_FAQS} tint />
        <CTASection />
      </HomepageContentLayout>
      </main>
      )}
   
    </>
  );
}
