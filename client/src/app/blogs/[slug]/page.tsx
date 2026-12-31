import { notFound } from "next/navigation";
import { BlogCard } from "@/components/BlogExplorer";
import PublishedBlogBlocks from "@/components/PublishedBlogBlocks";
import { fmtDate } from "@/lib/format";
import MediaBox from "@/components/ui/MediaBox";
import PageHero from "@/components/ui/PageHero";
import ShareButtons from "@/components/ui/ShareButtons";
import CTASection from "@/components/ui/CTASection";
import SectionHeading from "@/components/ui/SectionHeading";
import { BLOG_POSTS, getPost, type BlogPost } from "@/lib/content";
import { SITE } from "@/lib/data";
import { pageMeta } from "@/lib/seo";
import { getPublishedBlog, listPublishedBlogs, toPublicBlogPost } from "@/lib/public-content";
import { cloudinaryPublicImageUrl } from "@/lib/cloudinary-images";

export const dynamic = "force-dynamic";

async function findPost(slug: string): Promise<BlogPost | undefined> {
  const published = await getPublishedBlog(slug);
  return published ? toPublicBlogPost(published) : getPost(slug);
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [p, published] = await Promise.all([findPost(slug), getPublishedBlog(slug)]);
  if (!p) return {};
  const title = published?.seo.metaTitle || p.title;
  const description = published?.seo.metaDescription || p.excerpt;
  const path = published?.seo.canonicalUrl || `/blogs/${p.slug}`;
  const metadata = pageMeta(title, description, path, { noindex: published?.seo.noIndex ?? p.sample });
  return {
    ...metadata,
    alternates: { canonical: path },
    openGraph: {
      title: published?.seo.ogTitle || title,
      description: published?.seo.ogDescription || description,
      url: path,
      siteName: SITE.name,
      type: "article",
      images: published?.seo.ogImage
        ? [cloudinaryPublicImageUrl(published.seo.ogImage)]
        : p.image
          ? [cloudinaryPublicImageUrl(p.image)]
          : undefined,
    },
    robots: published ? {
      index: !published.seo.noIndex,
      follow: !published.seo.noFollow,
    } : p.sample ? { index: false, follow: true } : undefined,
  };
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await findPost(slug);
  if (!post) notFound();
  const published = await listPublishedBlogs();
  const posts = published?.map(toPublicBlogPost) ?? BLOG_POSTS;
  const related = posts.filter((p) => p.slug !== post.slug).sort((a) => (a.category === post.category ? -1 : 1)).slice(0, 3);

  return (
    <>
      <PageHero compact title={post.title} subtitle={`${fmtDate(post.date)} · ${post.category}${post.author ? ` · ${post.author}` : ""}`} crumbs={[{ label: "Blogs", href: "/blogs" }, { label: post.title }]} />
      <section className="section">
        <div className="container-x max-w-3xl">
          {post.sample && <p className="mb-4 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">Sample article: replace with your own content in <code>src/lib/content.ts</code>.</p>}
          <MediaBox src={post.image} alt={post.title} icon="📝" label={post.category} className="h-56 rounded-2xl sm:h-72" />
          <article className="mt-8 space-y-4 text-slate-700">
            {post.blocks?.length ? <PublishedBlogBlocks blocks={post.blocks} /> : null}
            {!post.blocks?.length && post.body.map((line, i) =>
              line.startsWith("## ") ? <h2 key={i} className="pt-4 text-2xl font-bold text-ink">{line.slice(3)}</h2> : <p key={i} className="leading-relaxed">{line}</p>,
            )}
          </article>
          <div className="mt-8 border-t border-slate-200 pt-6"><ShareButtons url={`${SITE.url}/blogs/${post.slug}`} title={post.title} /></div>
        </div>
      </section>
      {related.length > 0 && (
        <section className="section bg-slate-50">
          <div className="container-x">
            <SectionHeading title="Related articles" />
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{related.map((p) => <BlogCard key={p.slug} post={p} />)}</div>
          </div>
        </section>
      )}
      <CTASection />
    </>
  );
}
