"use client";

/**
 * Accessible tabs shared by the home sections and the hero form.
 * - SectionTabs: the tab buttons (arrow keys, Home/End, roving tabindex)
 * - TabPanel:    the panel; fades/slides in when the tab changes
 * - useTabs:     tiny state hook
 * Colours: brand / ink tokens + slate neutrals only.
 */

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

export type TabDef = { id: string; label: string; icon?: LucideIcon };

export function useTabs(initial: string) {
  const [value, setValue] = useState(initial);
  const [interacted, setInteracted] = useState(false);
  const onChange = (id: string) => {
    setInteracted(true);
    setValue(id);
  };
  return { value, onChange, interacted };
}

export const tabButtonId = (base: string, id: string) => `${base}-tab-${id}`;
export const tabPanelId = (base: string, id: string) => `${base}-panel-${id}`;

const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";
const NO_SCROLLBAR = "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden";

const VARIANTS = {
  pill: {
    list: `flex max-w-full gap-2 overflow-x-auto p-1 ${NO_SCROLLBAR}`,
    tab: `inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full border px-5 py-2 text-sm font-semibold transition-colors ${FOCUS}`,
    on: "border-brand bg-brand text-white",
    off: "border-slate-300 bg-white text-ink hover:border-brand hover:text-brand",
  },
  underline: {
    list: `flex max-w-full gap-1 overflow-x-auto border-b border-slate-200 ${NO_SCROLLBAR}`,
    tab: `-mb-px inline-flex shrink-0 items-center gap-2 whitespace-nowrap border-b-2 px-5 py-3 text-sm font-bold transition-colors ${FOCUS}`,
    on: "border-brand text-brand",
    off: "border-transparent text-slate-600 hover:text-ink",
  },
};

type SectionTabsProps = {
  tabs: TabDef[];
  value: string;
  onChange: (id: string) => void;
  /** unique prefix (use useId()) that links tabs to their panels */
  idBase: string;
  label: string;
  variant?: keyof typeof VARIANTS;
  className?: string;
  wrapOnMobile?: boolean;
};

export function SectionTabs({
  tabs,
  value,
  onChange,
  idBase,
  label,
  variant = "pill",
  className = "",
  wrapOnMobile = false,
}: SectionTabsProps) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const v = VARIANTS[variant];
  const listClassName = wrapOnMobile
    ? `flex max-w-full flex-wrap gap-2 overflow-visible p-1 ${NO_SCROLLBAR} sm:flex-nowrap sm:overflow-x-auto`
    : v.list;
  const tabClassName = wrapOnMobile
    ? `inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full border px-3 py-2 text-xs font-semibold transition-colors ${FOCUS} sm:px-5 sm:text-sm`
    : v.tab;

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const i = tabs.findIndex((t) => t.id === value);
    let next = i;
    if (e.key === "ArrowRight") next = (i + 1) % tabs.length;
    else if (e.key === "ArrowLeft") next = (i - 1 + tabs.length) % tabs.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = tabs.length - 1;
    else return;
    e.preventDefault();
    onChange(tabs[next].id);
    refs.current[next]?.focus();
  };

  return (
    <div role="tablist" aria-label={label} onKeyDown={onKeyDown} className={`${listClassName} ${className}`}>
      {tabs.map((t, i) => {
        const selected = t.id === value;
        const Icon = t.icon;
        return (
          <button
            key={t.id}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={tabButtonId(idBase, t.id)}
            aria-selected={selected}
            aria-controls={tabPanelId(idBase, t.id)}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(t.id)}
            className={`${tabClassName} ${selected ? v.on : v.off}`}
          >
            {Icon && <Icon className="h-4 w-4" aria-hidden="true" />}
            {t.label}
          </button>
        );
      })}
    </div>
  );
}

type TabPanelProps = {
  idBase: string;
  tabId: string;
  /** animate on mount – pass true once the visitor has switched tabs */
  animate?: boolean;
  className?: string;
  children: ReactNode;
};

/** Give it `key={tabId}` so it remounts (and animates) when the tab changes. */
export function TabPanel({ idBase, tabId, animate = false, className = "", children }: TabPanelProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!animate || !el || typeof el.animate !== "function") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    el.animate(
      [
        { opacity: 0, transform: "translateY(10px)" },
        { opacity: 1, transform: "translateY(0)" },
      ],
      { duration: 350, easing: "ease-out" },
    );
    // runs once per mount on purpose
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      ref={ref}
      role="tabpanel"
      id={tabPanelId(idBase, tabId)}
      aria-labelledby={tabButtonId(idBase, tabId)}
      className={className}
    >
      {children}
    </div>
  );
}
