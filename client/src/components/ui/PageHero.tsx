import Breadcrumb from "./Breadcrumb";

export default function PageHero({
  eyebrow,
  title,
  subtitle,
  crumbs,
  children,
  compact = false,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  crumbs?: { label: string; href?: string }[];
  children?: React.ReactNode;
  compact?: boolean;
}) {
  return (
    <section className="relative bg-gradient-to-br from-brand-dark via-brand to-sky-400 text-white">
      <div className={`container-x ${compact ? "py-10 sm:py-14" : "py-12 sm:py-20"}`}>
        {crumbs && <div className="mb-4"><Breadcrumb items={crumbs} light /></div>}
        <div className="max-w-3xl reveal">
          {eyebrow && <p className="text-xs font-semibold uppercase tracking-[0.18em] text-sky-100">{eyebrow}</p>}
          <h1 className="mt-2 text-3xl font-bold sm:text-4xl lg:text-5xl">{title}</h1>
          {subtitle && <p className="mt-3 text-base text-sky-50 sm:text-lg">{subtitle}</p>}
        </div>
        {children && <div className="mt-8">{children}</div>}
      </div>
    </section>
  );
}
