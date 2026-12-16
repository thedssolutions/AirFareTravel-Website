import Image from "next/image";
import { ALIGN_CLASS, IMAGE_SIZE_CLASS, SPACING_CLASS, WIDTH_CLASS } from "@/lib/blog/layout-options";
import type { Alignment } from "@/lib/domain/blog";
import { BLOG_CATEGORY_OPTIONS, INFO_TONE_OPTIONS } from "@/lib/domain/labels";
import type { Blog, BlogBlock, BlogCategory, InfoTone } from "@/lib/domain/blog";
import { formatDay } from "@/lib/format";
import { labelFor } from "@/lib/options";

/** Renders a post in its template. Images use unoptimized so any URL works in the demo. */

function paragraphsOf(content: string): string[] {
  return content.split(/\n\s*\n/).map((part) => part.trim()).filter(Boolean);
}

function Photo({ src, alt, className = "" }: { src: string; alt: string; className?: string }) {
  if (!src) {
    return <div className={`flex items-center justify-center bg-gray-100 text-sm text-gray-400 dark:bg-gray-800 ${className}`}>No image</div>;
  }
  return <Image src={src} alt={alt} fill unoptimized sizes="100vw" className={`object-cover ${className}`} />;
}

const TONE_CLASS: Record<InfoTone, string> = {
  INFO: "border-sky-300 bg-sky-50 text-sky-900",
  TIP: "border-green-300 bg-green-50 text-green-900",
  WARNING: "border-amber-300 bg-amber-50 text-amber-900",
};

function BlockView({ block, align }: { block: BlogBlock; align: Alignment }) {
  switch (block.type) {
    case "HEADING": {
      const Tag = block.level === 2 ? "h2" : "h3";
      const size = block.level === 2 ? "text-2xl" : "text-xl";
      return <Tag className={`${size} font-semibold text-gray-900 ${ALIGN_CLASS[block.align]}`}>{block.text}</Tag>;
    }
    case "PARAGRAPH":
      return <p className={`leading-7 text-gray-700 ${ALIGN_CLASS[align]}`}>{block.text}</p>;
    case "IMAGE":
      return (
        <figure className={`mx-auto ${IMAGE_SIZE_CLASS[block.size]}`}>
          <div className="relative aspect-video overflow-hidden rounded-xl">
            <Photo src={block.src} alt={block.alt} />
          </div>
          {block.caption && <figcaption className={`mt-2 text-sm text-gray-500 ${ALIGN_CLASS[block.align]}`}>{block.caption}</figcaption>}
        </figure>
      );
    case "GALLERY":
      return (
        <div className={`grid gap-3 ${block.columns === 3 ? "grid-cols-3" : "grid-cols-2"}`}>
          {block.images.map((image, index) => (
            <div key={`${image.src}-${index}`} className="relative aspect-square overflow-hidden rounded-lg">
              <Photo src={image.src} alt={image.alt} />
            </div>
          ))}
        </div>
      );
    case "QUOTE":
      return (
        <blockquote className="border-l-4 border-brand-500 pl-4 text-lg italic text-gray-700">
          <p>{block.text}</p>
          {block.author && <footer className="mt-2 text-sm not-italic text-gray-500">— {block.author}</footer>}
        </blockquote>
      );
    case "BULLET_LIST":
      return (
        <ul className="list-disc space-y-1 pl-6 text-gray-700">
          {block.items.filter(Boolean).map((item, index) => (
            <li key={`${item}-${index}`}>{item}</li>
          ))}
        </ul>
      );
    case "NUMBERED_LIST":
      return (
        <ol className="list-decimal space-y-1 pl-6 text-gray-700">
          {block.items.filter(Boolean).map((item, index) => (
            <li key={`${item}-${index}`}>{item}</li>
          ))}
        </ol>
      );
    case "VIDEO":
      return (
        <div className="flex aspect-video items-center justify-center rounded-xl border border-dashed border-gray-300 bg-gray-50 text-sm text-gray-500">
          Video placeholder{block.url ? `: ${block.url}` : ""}
          {block.caption && <span className="block w-full text-center text-xs">{block.caption}</span>}
        </div>
      );
    case "CTA":
      return (
        <div className={ALIGN_CLASS[align]}>
          <span className="inline-flex items-center rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white">{block.label}</span>
        </div>
      );
    case "INFO_BOX":
      return (
        <div className={`rounded-xl border p-4 ${TONE_CLASS[block.tone]}`}>
          <p className="font-semibold">{block.title}</p>
          <p className="mt-1 text-sm">{block.text}</p>
          <span className="sr-only">{labelFor(INFO_TONE_OPTIONS, block.tone)}</span>
        </div>
      );
    case "DIVIDER":
      return <hr className="border-gray-200" />;
    case "SPACER":
      return <div className={block.height === "LARGE" ? "h-16" : block.height === "SMALL" ? "h-4" : "h-8"} />;
  }
}

function Meta({ blog }: { blog: Blog }) {
  return (
    <p className="text-sm text-gray-500">
      By {blog.authorName} · {formatDay(blog.publishDate)}
    </p>
  );
}

function CategoryLabel({ category }: { category: BlogCategory }) {
  return <p className="text-xs font-semibold uppercase tracking-wide text-brand-600">{labelFor(BLOG_CATEGORY_OPTIONS, category)}</p>;
}

export default function RenderBlog({ blog }: { blog: Blog }) {
  const paragraphs = paragraphsOf(blog.content);

  switch (blog.template) {
    case "MAGAZINE":
      return (
        <article>
          <div className="relative h-72 overflow-hidden bg-gray-900">
            <Photo src={blog.featuredImage} alt={blog.title} className="opacity-70" />
            <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/80 to-transparent p-8 text-white">
              <CategoryLabel category={blog.category} />
              <h1 className="mt-2 text-3xl font-bold">{blog.title}</h1>
            </div>
          </div>
          <div className="mx-auto max-w-2xl px-6 py-10">
            <Meta blog={blog} />
            <div className="mt-6 flex flex-col gap-4 text-gray-700">
              {paragraphs.map((text, index) => (
                <p
                  key={index}
                  className={`leading-7 ${index === 0 ? "first-letter:float-left first-letter:mr-2 first-letter:text-5xl first-letter:font-bold first-letter:text-brand-600" : ""}`}
                >
                  {text}
                </p>
              ))}
            </div>
          </div>
        </article>
      );
    case "MODERN_TRAVEL":
      return (
        <article>
          <div className="bg-gradient-to-r from-brand-500 to-brand-700 px-6 py-10 text-white">
            <div className="mx-auto max-w-3xl">
              <span className="inline-block rounded-full bg-white/20 px-3 py-1 text-xs font-medium">
                {labelFor(BLOG_CATEGORY_OPTIONS, blog.category)}
              </span>
              <h1 className="mt-4 text-3xl font-bold">{blog.title}</h1>
              <p className="mt-2 text-sm text-white/80">By {blog.authorName} · {formatDay(blog.publishDate)}</p>
            </div>
          </div>
          <div className="mx-auto max-w-3xl px-6 py-8">
            <div className="relative aspect-video overflow-hidden rounded-2xl">
              <Photo src={blog.featuredImage} alt={blog.title} />
            </div>
            <div className="mt-6 rounded-xl border border-brand-200 bg-brand-50 p-4 text-sm text-brand-900">{blog.excerpt}</div>
            <div className="mt-6 flex flex-col gap-4 text-gray-700">
              {paragraphs.map((text, index) => (
                <p key={index} className="leading-7">
                  {text}
                </p>
              ))}
            </div>
          </div>
        </article>
      );
    case "MINIMAL":
      return (
        <article className="mx-auto max-w-xl px-6 py-12">
          <h1 className="text-2xl font-semibold text-gray-900">{blog.title}</h1>
          <div className="mt-2"><Meta blog={blog} /></div>
          <div className="mt-8 flex flex-col gap-4 text-[15px] leading-7 text-gray-700">
            {paragraphs.map((text, index) => (
              <p key={index}>{text}</p>
            ))}
          </div>
        </article>
      );
    case "CUSTOM":
      return (
        <article className={`mx-auto px-6 py-10 ${WIDTH_CLASS[blog.layout.contentWidth]}`}>
          <CategoryLabel category={blog.category} />
          <h1 className={`mt-2 text-3xl font-bold text-gray-900 ${ALIGN_CLASS[blog.layout.headingAlign]}`}>{blog.title}</h1>
          <div className="mt-2"><Meta blog={blog} /></div>
          <div className={`mt-8 flex flex-col ${SPACING_CLASS[blog.layout.sectionSpacing]}`}>
            {blog.blocks.map((block) => (
              <BlockView key={block.id} block={block} align={blog.layout.headingAlign} />
            ))}
          </div>
        </article>
      );
    case "CLASSIC":
    default:
      return (
        <article className="mx-auto max-w-3xl px-6 py-10">
          <CategoryLabel category={blog.category} />
          <h1 className="mt-2 text-3xl font-bold text-gray-900">{blog.title}</h1>
          <div className="mt-2"><Meta blog={blog} /></div>
          <div className="relative mt-6 aspect-video overflow-hidden rounded-xl">
            <Photo src={blog.featuredImage} alt={blog.title} />
          </div>
          <div className="mt-6 flex flex-col gap-4 text-gray-700">
            {paragraphs.map((text, index) => (
              <p key={index} className="leading-7">
                {text}
              </p>
            ))}
          </div>
        </article>
      );
  }
}
