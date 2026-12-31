import BlogExplorer from "@/components/BlogExplorer";
import PageHero from "@/components/ui/PageHero";
import { BLOG_POSTS } from "@/lib/content";
import { listPublishedBlogs, toPublicBlogPost } from "@/lib/public-content";
import { pageMetaForPath } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  return pageMetaForPath("Travel Blog", "Travel tips, destination guides and visa advice from Airfare Travel.", "/blogs");
}

export default async function BlogsPage() {
  const published = await listPublishedBlogs();
  const posts = published?.length ? published.map(toPublicBlogPost) : BLOG_POSTS;
  return (
    <>
      <PageHero eyebrow="Blog" title="Travel tips and guides" subtitle="Practical advice for planning your next trip." crumbs={[{ label: "Blogs" }]} />
      <section className="section"><div className="container-x"><BlogExplorer posts={posts} /></div></section>
    </>
  );
}
