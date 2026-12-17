"use client";

import type { ReactNode } from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import TravelOffersAds from "@/components/TravelOffersAds";
import type { PublishedAdsSettings } from "@/lib/public-content";

export default function HomepageContentLayout({
  ads,
  children,
}: {
  ads: PublishedAdsSettings | null;
  children: ReactNode;
}) {
  const [adsVisible, setAdsVisible] = useState(Boolean(ads?.enabled && ads.items.some((ad) => ad.enabled)));
  const adsRef = useRef<HTMLElement>(null);
  const shouldScrollToAds = useRef(false);

  const openOffers = useCallback(() => {
    if (adsVisible) {
      adsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    shouldScrollToAds.current = true;
    setAdsVisible(true);
  }, [adsVisible]);

  useEffect(() => {
    if (!adsVisible || !shouldScrollToAds.current) return;
    shouldScrollToAds.current = false;
    adsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [adsVisible]);

  useEffect(() => {
    const handleOffersHash = () => {
      if (window.location.hash === "#travel-offers") openOffers();
    };
    const handleOpenOffers = () => openOffers();
    handleOffersHash();
    window.addEventListener("hashchange", handleOffersHash);
    window.addEventListener("open-travel-offers", handleOpenOffers);
    return () => {
      window.removeEventListener("hashchange", handleOffersHash);
      window.removeEventListener("open-travel-offers", handleOpenOffers);
    };
  }, [openOffers]);

  return (
    <>
      <div className={`mx-auto grid w-full max-w-[1440px] grid-cols-1 items-start gap-6 px-4 transition-[grid-template-columns] duration-300 lg:px-6 ${adsVisible ? "lg:grid-cols-[minmax(0,1fr)_310px] lg:pb-20" : "lg:grid-cols-1"}`}>
        {adsVisible && (
          <aside id="travel-offers" ref={adsRef} className="order-first mt-4 h-fit scroll-mt-32 max-h-[calc(100dvh-8rem)] min-w-0 lg:-mt-6 lg:h-[min(calc(100dvh-6rem),600px)] lg:max-h-none lg:sticky lg:top-24 lg:order-last">
            <TravelOffersAds
              settings={ads}
              placement="sidebar"
              onClose={() => {
                setAdsVisible(false);
                window.dispatchEvent(new Event("close-travel-offers"));
              }}
            />
          </aside>
        )}
        <div className={`order-last min-w-0 ${adsVisible ? "lg:order-first" : ""}`}>
          {children}
        </div>
      </div>
    </>
  );
}
