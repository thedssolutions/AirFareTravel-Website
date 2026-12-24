"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { WHY_CHOOSE } from "@/lib/data";
import { cloudinaryPublicImageUrl } from "@/lib/cloudinary-images";

export default function WhyChooseUs() {
  const sliderRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const slider = sliderRef.current;
    if (!slider) return;

    const updateActiveIndex = () => {
      const sliderLeft = slider.getBoundingClientRect().left;
      const nextIndex = Array.from(slider.children).reduce((nearestIndex, child, index, slides) => {
        const distance = Math.abs(child.getBoundingClientRect().left - sliderLeft);
        const nearest = slides[nearestIndex];
        return distance < Math.abs(nearest.getBoundingClientRect().left - sliderLeft) ? index : nearestIndex;
      }, 0);
      setActiveIndex((current) => current === nextIndex ? current : nextIndex);
    };

    slider.addEventListener("scroll", updateActiveIndex, { passive: true });
    return () => slider.removeEventListener("scroll", updateActiveIndex);
  }, []);

  const goToSlide = (index: number) => {
    const slider = sliderRef.current;
    const slide = slider?.children.item(index);
    if (!slider || !(slide instanceof HTMLElement)) return;

    const left = slider.scrollLeft + slide.getBoundingClientRect().left - slider.getBoundingClientRect().left;
    slider.scrollTo({ left, behavior: "smooth" });
    setActiveIndex(index);
  };

  return (
    <section className="py-16">
      <div className="mx-auto max-w-7xl px-4">
        <h2 id="why-choose-heading" className="text-center text-3xl font-bold">Why Choose Us ?</h2>
        <div
          ref={sliderRef}
          role="region"
          aria-labelledby="why-choose-heading"
          aria-roledescription="carousel"
          className="mobile-card-slider mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4"
        >
          {WHY_CHOOSE.map((item, index) => (
            <article
              key={item.title}
              role="group"
              aria-roledescription="slide"
              aria-label={`${index + 1} of ${WHY_CHOOSE.length}`}
              className="group min-h-[18rem] rounded-2xl border border-blue-100 bg-gradient-to-br from-white to-blue-50/70 p-5 text-center shadow-md transition duration-300 max-sm:hover:-translate-y-1 max-sm:hover:shadow-lg max-sm:active:scale-[0.99] sm:min-h-0 sm:border-slate-100 sm:bg-white sm:p-6 sm:shadow-sm"
            >
              <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 transition-transform duration-300 max-sm:group-hover:rotate-3 max-sm:group-hover:scale-105 sm:block sm:h-auto sm:w-auto sm:rounded-none sm:bg-transparent">
                <Image src={cloudinaryPublicImageUrl(item.icon)} alt={`${item.title} feature`} width={80} height={80} className="h-12 w-12 object-contain sm:mx-auto sm:h-20 sm:w-20" />
              </span>
              <h3 className="mt-4 text-lg font-semibold">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.text}</p>
            </article>
          ))}
        </div>
        <div className="mt-5 flex items-center justify-between gap-4 px-1 sm:hidden">
          <button
            type="button"
            aria-label="Previous benefit"
            disabled={activeIndex === 0}
            onClick={() => goToSlide(activeIndex - 1)}
            className="flex size-10 items-center justify-center rounded-full border border-slate-200 bg-white text-ink shadow-sm transition hover:border-brand hover:text-brand disabled:opacity-40"
          >
            <ChevronLeft className="size-5" aria-hidden="true" />
          </button>
          <div className="flex items-center gap-2" role="group" aria-label="Choose a benefit">
            {WHY_CHOOSE.map((item, index) => (
              <button
                key={item.title}
                type="button"
                aria-label={`Show ${item.title}`}
                aria-current={activeIndex === index ? "true" : undefined}
                onClick={() => goToSlide(index)}
                className={`h-2.5 rounded-full transition-all ${activeIndex === index ? "w-6 bg-brand" : "w-2.5 bg-slate-300 hover:bg-slate-400"}`}
              />
            ))}
          </div>
          <button
            type="button"
            aria-label="Next benefit"
            disabled={activeIndex === WHY_CHOOSE.length - 1}
            onClick={() => goToSlide(activeIndex + 1)}
            className="flex size-10 items-center justify-center rounded-full border border-slate-200 bg-white text-ink shadow-sm transition hover:border-brand hover:text-brand disabled:opacity-40"
          >
            <ChevronRight className="size-5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
