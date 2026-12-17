import type { ReactNode } from "react";

type SectionShellProps = {
  id: string;
  title: string;
  subtitle?: string;
  /** the tab buttons, shown to the right of the heading on desktop */
  tabs?: ReactNode;
  muted?: boolean;
  children: ReactNode;
};

/** Section wrapper: heading + subtitle on the left, tabs on the right. */
export function SectionShell({ id, title, subtitle, tabs, muted = false, children }: SectionShellProps) {
  return (
    <section aria-labelledby={id} className={`py-12 sm:py-16 ${muted ? "bg-slate-50" : "bg-white"}`}>
      <div className="section-shell-container mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-10">
        <div className="section-shell-header mb-8">
          <div className="section-shell-copy min-w-0">
            <h2 id={id} className="text-2xl font-bold text-ink sm:text-3xl">
              {title}
            </h2>
            {subtitle && <p className="mt-2 max-w-xl text-slate-600">{subtitle}</p>}
          </div>
          {tabs && <div className="section-shell-tabs min-w-0">{tabs}</div>}
        </div>
        {children}
      </div>
    </section>
  );
}
