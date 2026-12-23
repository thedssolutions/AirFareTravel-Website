import { cloudinaryPublicImageUrl } from "@/lib/cloudinary-images";

type TextPosition = "left" | "center" | "right";
type TextTone = "dark" | "light";
type VerticalTextPosition = "top" | "center" | "bottom";
type ContentWidth = "regular" | "medium" | "narrow";

export default function PageHero({
  eyebrow,
  title,
  subtitle,
  children,
  compact = false,
  backgroundImage,
  backgroundPosition = "center",
  textPosition = "left",
  verticalTextPosition = "center",
  contentWidth = "regular",
  singleLineTitle = false,
  textTone = "dark",
}: {
  eyebrow?: string;
  title: React.ReactNode;
  subtitle?: string;
  crumbs?: { label: string; href?: string }[];
  children?: React.ReactNode;
  compact?: boolean;
  backgroundImage?: string;
  backgroundPosition?: string;
  textPosition?: TextPosition;
  verticalTextPosition?: VerticalTextPosition;
  contentWidth?: ContentWidth;
  singleLineTitle?: boolean;
  textTone?: TextTone;
}) {
  const alignment = {
    left: "mr-auto text-left",
    center: "mx-auto text-center",
    right: "ml-auto text-right",
  }[textPosition];
  const verticalAlignment = {
    top: "items-start",
    center: "items-center",
    bottom: "items-end",
  }[verticalTextPosition];
  const contentWidthClass = contentWidth === "narrow" ? "max-w-[18rem]" : contentWidth === "medium" ? "max-w-[32rem]" : "max-w-3xl";
  const titleSize = singleLineTitle
    ? "whitespace-nowrap text-xl sm:text-2xl lg:text-3xl"
    : contentWidth === "narrow"
      ? "text-2xl sm:text-3xl lg:text-4xl"
      : "text-3xl sm:text-4xl lg:text-5xl";
  const subtitleSize = contentWidth === "narrow" ? "text-sm sm:text-base" : "text-base sm:text-lg";
  const overlay = textTone === "light"
    ? "bg-gradient-to-r from-slate-950/35 via-slate-950/15 to-slate-950/5"
    : textPosition === "right"
      ? "bg-gradient-to-l from-white/75 via-white/45 to-white/5"
      : textPosition === "center"
        ? "bg-white/35"
        : "bg-gradient-to-r from-white/75 via-white/45 to-white/5";
  const accentAlignment = textPosition === "center" ? "mx-auto" : textPosition === "right" ? "ml-auto" : "";
  const heroImage = backgroundImage ? cloudinaryPublicImageUrl(backgroundImage) : "";
  const renderText = (overImage: boolean) => {
    const tone = overImage ? textTone : "dark";
    const eyebrowStyle = backgroundImage
      ? tone === "light"
        ? "border-white/30 bg-slate-950/20 text-white"
        : "border-brand/15 bg-white/70 text-brand"
      : "text-sky-100";
    const titleStyle = backgroundImage
      ? tone === "light"
        ? "text-white group-hover:text-amber-200"
        : "text-slate-950 group-hover:text-brand"
      : "group-hover:text-sky-100";
    const subtitleStyle = backgroundImage && tone === "dark" ? "text-slate-700" : "text-sky-50";

    return (
      <div className={`${contentWidthClass} reveal group ${alignment}`}>
        {eyebrow && (
          <p className={backgroundImage
            ? `mb-2 inline-flex rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] shadow-sm backdrop-blur-sm ${eyebrowStyle}`
            : `text-xs font-semibold uppercase tracking-[0.18em] ${eyebrowStyle}`}
          >
            {eyebrow}
          </p>
        )}
        <h1 className={`mt-2 ${titleSize} font-bold transition duration-300 group-hover:-translate-y-0.5 ${titleStyle}`}>
          {title}
        </h1>
        {subtitle && <p className={`mt-3 ${subtitleSize} ${subtitleStyle}`}>{subtitle}</p>}
        <span aria-hidden="true" className={`mt-4 block h-1 w-12 rounded-full bg-accent transition-all duration-300 group-hover:w-20 ${accentAlignment}`} />
      </div>
    );
  };

  return (
    <section className={`relative ${backgroundImage ? "" : "bg-gradient-to-br from-brand-dark via-brand to-sky-400 text-white xl:-mt-[144px] xl:pt-[144px]"}`}>
      {backgroundImage ? (
        <>
          <div className="xl:hidden">
            <img src={heroImage} alt="" className="block h-auto w-full" />
            <div className="bg-white py-6 sm:py-8">
              <div className="container-x">{renderText(false)}</div>
            </div>
          </div>
          <div
            className={`relative hidden min-h-[320px] isolate overflow-hidden bg-cover bg-center xl:-mt-[144px] xl:pt-[144px] xl:flex ${verticalAlignment}`}
            style={{ backgroundImage: `url("${heroImage}")`, backgroundPosition }}
          >
            <div aria-hidden="true" className={`absolute inset-0 ${overlay}`} />
            <div className="container-x relative z-10 py-8 sm:py-10">{renderText(true)}</div>
          </div>
        </>
      ) : (
        <div className={`container-x ${compact ? "py-10 sm:py-14" : "py-12 sm:py-20"}`}>
          {renderText(false)}
        </div>
      )}
      {children && (
        <div className={`container-x ${backgroundImage ? "py-8" : "mt-8"}`}>
          {children}
        </div>
      )}
    </section>
  );
}
