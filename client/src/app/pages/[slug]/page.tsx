import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import EnquiryForm from "@/components/forms/EnquiryForm";
import PageHero from "@/components/ui/PageHero";
import { cloudinaryPublicImageUrl } from "@/lib/cloudinary-images";
import { getPublishedPage, type PublishedManagedPage } from "@/lib/public-content";
import { isSafePublicUrl } from "@/lib/public-url";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = await getPublishedPage(slug);
  if (!page) return {};
  return pageMeta(
    page.seoTitle || page.title,
    page.seoDescription || page.description,
    `/pages/${page.slug}`,
  );
}

function PageSection({ section }: { section: PublishedManagedPage["sections"][number] }) {
  return (
    <section className="section">
      <div className="container-x">
        {section.backgroundImageUrl && (
          <div className="relative mb-8 h-64 overflow-hidden rounded-2xl bg-slate-100 sm:h-80">
            <Image src={cloudinaryPublicImageUrl(section.backgroundImageUrl)} alt={section.title || "Page banner"} fill unoptimized className="object-cover" />
          </div>
        )}
        {section.imageUrl && (
          <div className="relative mb-8 h-64 overflow-hidden rounded-2xl bg-slate-100 sm:h-80">
            <Image src={cloudinaryPublicImageUrl(section.imageUrl)} alt={section.title || "Page feature"} fill unoptimized className="object-cover" />
          </div>
        )}
        {section.title && (
          section.type === "HERO_BANNER"
            ? <h1 className="text-3xl font-bold text-slate-950">{section.title}</h1>
            : <h2 className="text-3xl font-bold text-slate-950">{section.title}</h2>
        )}
        {section.subtitle && <p className="mt-3 text-lg text-slate-600">{section.subtitle}</p>}
        {section.description && <p className="mt-4 max-w-3xl leading-7 text-slate-600">{section.description}</p>}
        {section.buttons.length > 0 && (
          <div className="mt-6 flex flex-wrap gap-3">
            {section.buttons.filter((button) => isSafePublicUrl(button.url)).map((button) => (
              <Link key={`${button.label}-${button.url}`} href={button.url} className="btn-primary">{button.label}</Link>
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
                  <h2 className="text-lg font-semibold">{card.title}</h2>
                  {card.description && <p className="mt-2 text-sm text-slate-600">{card.description}</p>}
                  {card.linkUrl && isSafePublicUrl(card.linkUrl) && (
                    <Link href={card.linkUrl} className="mt-4 inline-block text-sm font-semibold text-brand">Learn more →</Link>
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

export default async function ManagedPageRoute({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = await getPublishedPage(slug);
  if (!page) notFound();

  return (
    <>
      <PageHero
        compact
        eyebrow={page.key.replace("page:", "")}
        title={page.bannerTitle || page.title}
        subtitle={page.bannerSubtitle || page.description}
        backgroundImage={page.bannerImageUrl || undefined}
      />
      {page.bodyHtml && (
        <section className="section">
          <div className="container-x prose max-w-4xl" dangerouslySetInnerHTML={{ __html: page.bodyHtml }} />
        </section>
      )}
      {page.sections.filter((section) => section.enabled).map((section) => (
        <PageSection key={section.id} section={section} />
      ))}
      {page.key === "page:contact-us" && (
        <section className="section">
          <div className="container-x max-w-2xl">
            <EnquiryForm
              type="contact-enquiry"
              subject="Contact page enquiry"
              submitLabel="Send message"
              fields={[
                { name: "name", label: "Name", required: true, full: true },
                { name: "phone", label: "Phone", type: "tel", required: true, full: true },
                { name: "email", label: "Email", type: "email", full: true },
                { name: "message", label: "Message", type: "textarea", required: true, full: true },
              ]}
            />
          </div>
        </section>
      )}
    </>
  );
}
