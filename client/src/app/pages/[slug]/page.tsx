import { notFound } from "next/navigation";
import EnquiryForm from "@/components/forms/EnquiryForm";
import PageHero from "@/components/ui/PageHero";
import PublishedPageSections from "@/components/ui/PublishedPageSections";
import { getPublishedPage } from "@/lib/public-content";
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
      <PublishedPageSections sections={page.sections} />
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
