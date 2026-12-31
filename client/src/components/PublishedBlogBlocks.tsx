import Image from "next/image";
import Link from "next/link";
import { isSafePublicUrl } from "@/lib/public-url";
import { cloudinaryPublicImageUrl } from "@/lib/cloudinary-images";
import { normalizeParameterLink } from "@/lib/url-query";

type BlogBlock = Record<string, unknown> & { id?: string; type?: string };

function text(block: BlogBlock, key: string): string {
  return typeof block[key] === "string" ? block[key] as string : "";
}

function stringItems(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];
}

export default function PublishedBlogBlocks({ blocks }: { blocks: BlogBlock[] }) {
  return (
    <div className="space-y-5">
      {blocks.map((block, index) => {
        const key = block.id || `${block.type ?? "block"}-${index}`;
        if (block.type === "HEADING") {
          const Heading = block.level === 3 ? "h3" : "h2";
          return <Heading key={key} className="pt-4 text-2xl font-bold text-ink">{text(block, "text")}</Heading>;
        }
        if (block.type === "PARAGRAPH") return <p key={key} className="leading-relaxed text-slate-700">{text(block, "text")}</p>;
        if (block.type === "IMAGE") {
          const src = text(block, "src");
          return src ? (
            <figure key={key} className="space-y-2">
              <div className="relative mx-auto h-64 w-full max-w-3xl overflow-hidden rounded-xl bg-slate-100">
                <Image src={cloudinaryPublicImageUrl(src)} alt={text(block, "alt")} fill unoptimized className="object-cover" />
              </div>
              {text(block, "caption") && <figcaption className="text-center text-sm text-slate-500">{text(block, "caption")}</figcaption>}
            </figure>
          ) : null;
        }
        if (block.type === "GALLERY") {
          const images = Array.isArray(block.images)
            ? block.images.filter((image): image is { src: string; alt?: string } =>
                typeof image === "object" && image !== null && "src" in image && typeof image.src === "string",
              )
            : [];
          return (
            <div key={key} className="grid gap-3 sm:grid-cols-2">
              {images.map((image, imageIndex) => (
                <div key={`${key}-${imageIndex}`} className="relative h-52 overflow-hidden rounded-xl bg-slate-100">
                  <Image src={cloudinaryPublicImageUrl(image.src)} alt={image.alt ?? ""} fill unoptimized className="object-cover" />
                </div>
              ))}
            </div>
          );
        }
        if (block.type === "QUOTE") {
          return <blockquote key={key} className="border-s-4 border-brand bg-slate-50 p-5 text-lg italic text-slate-700">
            {text(block, "text")}
            {text(block, "author") && <footer className="mt-2 text-sm not-italic text-slate-500">{text(block, "author")}</footer>}
          </blockquote>;
        }
        if (block.type === "BULLET_LIST" || block.type === "NUMBERED_LIST") {
          const List = block.type === "NUMBERED_LIST" ? "ol" : "ul";
          return <List key={key} className={block.type === "NUMBERED_LIST" ? "list-inside list-decimal space-y-2" : "list-inside list-disc space-y-2"}>
            {stringItems(block.items).map((item, itemIndex) => <li key={`${key}-${itemIndex}`}>{item}</li>)}
          </List>;
        }
        if (block.type === "INFO_BOX") {
          return <aside key={key} className="rounded-xl border border-sky-200 bg-sky-50 p-5 text-sky-950">
            {text(block, "title") && <h3 className="font-semibold">{text(block, "title")}</h3>}
            <p className="mt-1">{text(block, "text")}</p>
          </aside>;
        }
        if (block.type === "CTA" && isSafePublicUrl(text(block, "url"))) {
          return <div key={key}><Link href={normalizeParameterLink(text(block, "url"))} className="btn-primary">{text(block, "label") || "Learn more"}</Link></div>;
        }
        if (block.type === "VIDEO" && /^https?:\/\//i.test(text(block, "url"))) {
          return <p key={key}><a href={text(block, "url")} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand underline">{text(block, "caption") || "Watch video"}</a></p>;
        }
        if (block.type === "DIVIDER") return <hr key={key} className="border-slate-200" />;
        if (block.type === "SPACER") return <div key={key} aria-hidden="true" className={block.height === "LARGE" ? "h-12" : block.height === "MEDIUM" ? "h-8" : "h-4"} />;
        return null;
      })}
    </div>
  );
}
