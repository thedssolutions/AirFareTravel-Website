import Image from "next/image";
import Link from "next/link";
import HomepageContentLayout from "@/components/HomepageContentLayout";
import type { PublishedAdsSettings } from "@/lib/public-content";
import { isSafePublicUrl } from "@/lib/public-url";
import { normalizeParameterLink } from "@/lib/url-query";
import { cloudinaryPublicImageUrl } from "@/lib/cloudinary-images";

type HomeSection = {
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

function HomepageSectionContent({ section }: { section: HomeSection }) {
  return (
    <section className="section">
      <div className="container-x">
        {section.backgroundImageUrl && (
          <div className="relative mb-8 h-64 overflow-hidden rounded-2xl bg-slate-100 sm:h-80">
            <Image src={cloudinaryPublicImageUrl(section.backgroundImageUrl)} alt={section.title || "Homepage banner"} fill unoptimized className="object-cover" />
          </div>
        )}
        {section.imageUrl && (
          <div className="relative mb-8 h-64 overflow-hidden rounded-2xl bg-slate-100 sm:h-80">
            <Image src={cloudinaryPublicImageUrl(section.imageUrl)} alt={section.title || "Homepage feature"} fill unoptimized className="object-cover" />
          </div>
        )}
        {section.title && (
          section.type === "HERO_BANNER"
            ? <h1 className="text-3xl font-bold text-ink sm:text-4xl">{section.title}</h1>
            : <h2 className="text-3xl font-bold text-ink sm:text-4xl">{section.title}</h2>
        )}
        {section.subtitle && <p className="mt-3 text-lg text-slate-600">{section.subtitle}</p>}
        {section.description && <p className="mt-4 max-w-3xl leading-relaxed text-slate-600">{section.description}</p>}
        {section.buttons.length > 0 && (
          <div className="mt-6 flex flex-wrap gap-3">
            {section.buttons.filter((button) => isSafePublicUrl(button.url)).map((button) => (
              <Link key={`${button.label}-${button.url}`} href={normalizeParameterLink(button.url)} className="btn-primary">
                {button.label}
              </Link>
            ))}
          </div>
        )}
        {section.cards.length > 0 && (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {section.cards.map((card) => (
              <article key={card.id} className="card overflow-hidden">
                {card.imageUrl && (
                  <div className="relative h-48 bg-slate-100">
                    <Image src={cloudinaryPublicImageUrl(card.imageUrl)} alt={card.title} fill unoptimized className="object-cover" />
                  </div>
                )}
                <div className="p-5">
                  <h2 className="text-lg font-semibold text-ink">{card.title}</h2>
                  {card.description && <p className="mt-2 text-sm text-slate-600">{card.description}</p>}
                  {card.linkUrl && isSafePublicUrl(card.linkUrl) && (
                    <Link href={normalizeParameterLink(card.linkUrl)} className="mt-4 inline-block text-sm font-semibold text-brand">
                      Learn more →
                    </Link>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default function PublishedHomepage({
  sections,
  ads,
}: {
  sections: HomeSection[];
  ads: PublishedAdsSettings | null;
}) {
  const visible = sections.filter((section) => section.enabled).sort((a, b) => a.order - b.order);
  if (visible.length === 0) return null;

  const heroIndex = visible.findIndex((section) => section.type === "HERO_BANNER");
  const aboveSidebar = heroIndex >= 0 ? visible.slice(0, heroIndex + 1) : [];
  const mainSections = heroIndex >= 0 ? visible.slice(heroIndex + 1) : visible;
  return (
    <div>
      {aboveSidebar.map((section) => <HomepageSectionContent key={section.id} section={section} />)}
      <HomepageContentLayout ads={ads}>
        {mainSections.map((section) => <HomepageSectionContent key={section.id} section={section} />)}
      </HomepageContentLayout>
    </div>
  );
}
