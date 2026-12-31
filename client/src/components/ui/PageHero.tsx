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
  heroVariant = "default",
}: {
  eyebrow?: string;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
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
  heroVariant?: "default" | "flight";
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
  const overlay = heroVariant === "flight"
    ? "bg-transparent"
    : textTone === "light"
      ? "bg-gradient-to-r from-slate-950/35 via-slate-950/15 to-slate-950/5"
      : textPosition === "right"
      ? "bg-gradient-to-l from-white/75 via-white/45 to-white/5"
      : textPosition === "center"
        ? "bg-white/35"
        : "bg-gradient-to-r from-white/75 via-white/45 to-white/5";
  const accentAlignment = textPosition === "center" ? "mx-auto" : textPosition === "right" ? "ml-auto" : "";
  const heroImage = backgroundImage ? cloudinaryPublicImageUrl(backgroundImage) : "";
  const renderText = (overImage: boolean, primaryHeading: boolean) => {
    if (heroVariant === "flight") {
      const FlightTitle = primaryHeading ? "h1" : "div";
      return (
        <div className="reveal relative mx-auto w-full max-w-[680px] text-center sm:max-w-[620px] xl:max-w-[680px]">
          <FlightTitle aria-hidden={primaryHeading ? undefined : true} className="block">
            <div className="relative mx-auto mt-8 w-full -rotate-5">
              <div className="relative z-10 mx-auto flex h-14 w-[88%] items-center justify-center rounded-[999px] border-[2px] border-white/30 bg-[#123d87] px-5 py-2 text-[clamp(1.45rem,3vw,2.55rem)] font-black leading-none tracking-[-0.035em] text-white shadow-[0_7px_0_rgba(8,47,99,.12)] sm:h-16 sm:w-[78%] sm:px-8 xl:h-[68px] xl:w-[52%]">
                <span aria-hidden="true" className="mr-2 sm:mr-3">#</span>
                <span>Flight Tickets</span>
              </div>
              <span aria-hidden="true" className="absolute right-[14%] top-[-1.05rem] h-9 w-2.5 rotate-[35deg] rounded-full bg-amber-400 sm:right-[16%] sm:h-11 sm:w-3 xl:right-[20%]" />
              <span aria-hidden="true" className="absolute right-[9%] top-[-0.05rem] h-7 w-2.5 rotate-[65deg] rounded-full bg-amber-400 sm:right-[12%] xl:right-[17%]" />
              <div className="relative z-20 -mt-2 mr-[6%] ml-auto flex h-16 w-[74%] items-center justify-center rounded-[999px] border-[3px] border-amber-300/70 bg-amber-400 px-7 py-2 text-[clamp(2.15rem,5vw,3.95rem)] font-black leading-none tracking-[-0.055em] text-[#123d87] sm:mr-[10%] sm:h-20 sm:w-[66%] sm:px-10 xl:mr-[20%] xl:h-[76px] xl:w-[48%] xl:px-2">
                Booking
              </div>
            </div>
          </FlightTitle>
          {subtitle && (
            <p className="relative mx-auto mt-1 w-[86%] rounded-[999px] border-4 border-sky-400/90 bg-white/95 px-5 py-4 text-[clamp(0.86rem,1.7vw,1.25rem)] font-black leading-[1.18] text-[#123d87] shadow-[0_8px_0_rgba(14,165,233,.38),0_12px_16px_rgba(8,47,99,.10)] sm:w-[78%] sm:px-8 sm:py-4 xl:w-[72%]">
              {subtitle}
            </p>
          )}
        </div>
      );
    }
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
        {primaryHeading
          ? <h1 className={`mt-2 ${titleSize} font-bold transition duration-300 group-hover:-translate-y-0.5 ${titleStyle}`}>{title}</h1>
          : <div aria-hidden="true" className={`mt-2 ${titleSize} font-bold transition duration-300 group-hover:-translate-y-0.5 ${titleStyle}`}>{title}</div>}
        {subtitle && <p className={`mt-3 ${subtitleSize} ${subtitleStyle}`}>{subtitle}</p>}
        <span aria-hidden="true" className={`mt-4 block h-1 w-12 rounded-full bg-accent transition-all duration-300 group-hover:w-20 ${accentAlignment}`} />
      </div>
    );
  };

  return (
    <section className={`relative ${backgroundImage ? "" : "bg-gradient-to-br from-brand-dark via-brand to-sky-400 text-white xl:-mt-[144px] xl:pt-[144px]"}`}>
      {backgroundImage ? (
        <>
          <div className="relative isolate flex min-h-[260px] items-center overflow-hidden xl:hidden sm:min-h-[320px]">
            <img
              src={heroImage}
              alt="Airfare Travel service banner"
              className="absolute inset-0 size-full object-cover"
              style={{ objectPosition: backgroundPosition }}
            />
            <div aria-hidden="true" className={`absolute inset-0 ${overlay}`} />
            <div className="container-x relative z-10 py-8 sm:py-10">{renderText(true, true)}</div>
          </div>
          <div
            className={`relative hidden isolate overflow-hidden bg-cover bg-center xl:-mt-[144px] xl:flex ${heroVariant === "flight" ? "min-h-[390px] pt-[112px] items-center" : `min-h-[320px] pt-[144px] ${verticalAlignment}`}`}
            style={{ backgroundImage: `url("${heroImage}")`, backgroundPosition }}
          >
            <div aria-hidden="true" className={`absolute inset-0 ${overlay}`} />
            <div className="container-x relative z-10 py-8 sm:py-10">{renderText(true, false)}</div>
          </div>
        </>
      ) : (
        <div className={`container-x ${compact ? "py-10 sm:py-14" : "py-12 sm:py-20"}`}>
          {renderText(false, true)}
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
