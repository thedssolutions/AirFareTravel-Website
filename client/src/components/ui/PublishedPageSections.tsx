import Image from "next/image";
import Link from "next/link";
import { cloudinaryPublicImageUrl } from "@/lib/cloudinary-images";
import type { PublishedManagedPage } from "@/lib/public-content";
import { isSafePublicUrl } from "@/lib/public-url";
import { normalizeParameterLink } from "@/lib/url-query";

type PublishedSection = PublishedManagedPage["sections"][number];

function PageSection({ section }: { section: PublishedSection }) {
  return (
    <section className="section">
      <div className="container-x">
        {section.backgroundImageUrl && (
          <div className="relative mb-8 h-64 overflow-hidden rounded-2xl bg-slate-100 sm:h-80">
            <Image
              src={cloudinaryPublicImageUrl(section.backgroundImageUrl)}
              alt={section.title || "Page banner"}
              fill
              unoptimized
              className="object-cover"
            />
          </div>
        )}
        {section.imageUrl && (
          <div className="relative mb-8 h-64 overflow-hidden rounded-2xl bg-slate-100 sm:h-80">
            <Image
              src={cloudinaryPublicImageUrl(section.imageUrl)}
              alt={section.title || "Page feature"}
              fill
              unoptimized
              className="object-cover"
            />
          </div>
        )}
        {section.title && <h2 className="text-3xl font-bold text-slate-950">{section.title}</h2>}
        {section.subtitle && <p className="mt-3 text-lg text-slate-600">{section.subtitle}</p>}
        {section.description && <p className="mt-4 max-w-3xl leading-7 text-slate-600">{section.description}</p>}

        {section.type === "FAQ" ? (
          <div className="mt-8 space-y-3">
            {section.cards.map((card) => (
              <details key={card.id} className="group card px-5 py-4 open:shadow-md">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold marker:content-none [&::-webkit-details-marker]:hidden">
                  {card.title}
                  <span aria-hidden className="text-xl text-brand transition-transform group-open:rotate-45">+</span>
                </summary>
                {card.description && <p className="mt-3 text-sm leading-relaxed text-slate-600">{card.description}</p>}
              </details>
            ))}
          </div>
        ) : (
          section.cards.length > 0 && (
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {section.cards.map((card) => (
                <article key={card.id} className="card overflow-hidden">
                  {card.imageUrl && (
                    <div className="relative h-48 bg-slate-100">
                      <Image
                        src={cloudinaryPublicImageUrl(card.imageUrl)}
                        alt={card.title}
                        fill
                        unoptimized
                        className="object-cover"
                      />
                    </div>
                  )}
                  <div className="p-5">
                    <h3 className="text-lg font-semibold">{card.title}</h3>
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
          )
        )}

        {section.buttons.filter((button) => isSafePublicUrl(button.url)).length > 0 && (
          <div className="mt-6 flex flex-wrap gap-3">
            {section.buttons.filter((button) => isSafePublicUrl(button.url)).map((button) => (
              <Link key={`${button.label}-${button.url}`} href={normalizeParameterLink(button.url)} className="btn-primary">
                {button.label}
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default function PublishedPageSections({
  sections,
}: {
  sections: PublishedSection[];
}) {
  return sections
    .filter((section) => section.enabled)
    .map((section) => <PageSection key={section.id} section={section} />);
}
