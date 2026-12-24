"use client";

/**
 * SiteHeader
 * Floating, blurred, rounded header bar (logo left, icon nav in the middle,
 * text + solid buttons on the right, animated collapse menu on mobile).
 *
 * - Pure Tailwind + lucide-react. No UI library needed.
 * - Colours come ONLY from your existing tokens: brand, brand-dark, ink
 *   (plus white / slate neutrals). Nothing new is defined here.
 *   If a token is named differently in your project, change it in the
 *   STYLE block below – it is the only place colours are referenced.
 * - NAV_ITEMS / CTA hrefs are placeholders: point them at your real routes.
 */

import { useEffect, useId, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Hotel,
  Luggage,
  Menu,
  Plane,
  Stamp,
  Info,
  X,
  type LucideIcon,
} from "lucide-react";

type NavItem = { name: string; href: string; icon: LucideIcon };

const BRAND_NAME = "AirFare Travel Info";

const NAV_ITEMS: NavItem[] = [
  { name: "Flights", href: "/flight-tickets-booking", icon: Plane },
  { name: "Hotels", href: "/cheap-hotel-deals", icon: Hotel },
  { name: "Holidays", href: "/cheap-holiday-deals", icon: Luggage },
  { name: "Visa", href: "/visa-assistance-services", icon: Stamp },
  { name: "About", href: "/about", icon: Info },
];

const SECONDARY_CTA = { label: "Contact", href: "/contact" };
const PRIMARY_CTA = { label: "Get a Quote", href: "/get-a-quote" };

/* ---- the only place colour tokens are used ---- */
const STYLE = {
  text: "text-ink",
  textHover: "hover:text-brand",
  textActive: "text-brand",
  solid: "bg-brand text-white hover:bg-brand-dark",
  ring: "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
};

const BUTTON_BASE =
  "inline-flex items-center justify-center rounded-lg px-6 py-3 text-xs font-bold uppercase tracking-wide transition-all";

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const panelId = useId();

  // close the mobile menu after navigating
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // close on Escape and when the viewport grows to desktop width
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const onChange = (e: MediaQueryListEvent) => {
      if (e.matches) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    mq.addEventListener("change", onChange);
    window.addEventListener("keydown", onKey);
    return () => {
      mq.removeEventListener("change", onChange);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  const linkClass = (href: string) =>
    [
      "flex items-center gap-2 rounded-md text-base font-medium transition-colors",
      STYLE.ring,
      isActive(href) ? STYLE.textActive : `${STYLE.text} ${STYLE.textHover}`,
    ].join(" ");

  return (
    <header className="sticky top-0 z-50 px-4 pt-4 sm:px-6 lg:px-10">
      <div className="mx-auto w-full max-w-7xl rounded-xl border border-white/80 bg-white/80 py-3 pl-6 pr-3 shadow-md shadow-black/5 backdrop-blur-2xl backdrop-saturate-200">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className={`rounded-md text-lg font-bold ${STYLE.text} ${STYLE.ring}`}
          >
            {BRAND_NAME}
          </Link>

          <nav aria-label="Main" className="ml-10 hidden lg:block">
            <ul className="flex items-center gap-8">
              {NAV_ITEMS.map(({ name, href, icon: Icon }) => (
                <li key={name}>
                  <Link
                    href={href}
                    aria-current={isActive(href) ? "page" : undefined}
                    className={linkClass(href)}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                    {name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="hidden items-center gap-4 lg:flex">
            <Link
              href={SECONDARY_CTA.href}
              className={`${BUTTON_BASE} ${STYLE.text} hover:bg-slate-100 ${STYLE.ring}`}
            >
              {SECONDARY_CTA.label}
            </Link>
            <Link
              href={PRIMARY_CTA.href}
              className={`${BUTTON_BASE} ${STYLE.solid} shadow-md shadow-black/10 hover:shadow-lg ${STYLE.ring}`}
            >
              {PRIMARY_CTA.label}
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setOpen((cur) => !cur)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls={panelId}
            className={`ml-auto inline-flex h-10 w-10 items-center justify-center rounded-lg transition-colors hover:bg-slate-100 lg:hidden ${STYLE.text} ${STYLE.ring}`}
          >
            {open ? (
              <X className="h-6 w-6" aria-hidden="true" />
            ) : (
              <Menu className="h-6 w-6" aria-hidden="true" />
            )}
          </button>
        </div>

        {/* mobile panel: height animates 0 -> auto via grid rows */}
        <div
          id={panelId}
          className={`grid transition-[grid-template-rows,visibility] duration-300 ease-out lg:hidden ${
            open ? "visible grid-rows-[1fr]" : "invisible grid-rows-[0fr]"
          }`}
        >
          <div className="overflow-hidden">
            <div className="mt-3 border-t border-slate-200 px-2 pt-4">
              <ul className="flex flex-col gap-4">
                {NAV_ITEMS.map(({ name, href, icon: Icon }) => (
                  <li key={name}>
                    <Link
                      href={href}
                      aria-current={isActive(href) ? "page" : undefined}
                      className={linkClass(href)}
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                      {name}
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="mb-4 mt-6 flex items-center gap-4">
                <Link
                  href={SECONDARY_CTA.href}
                  className={`${BUTTON_BASE} ${STYLE.text} hover:bg-slate-100 ${STYLE.ring}`}
                >
                  {SECONDARY_CTA.label}
                </Link>
                <Link
                  href={PRIMARY_CTA.href}
                  className={`${BUTTON_BASE} ${STYLE.solid} shadow-md shadow-black/10 hover:shadow-lg ${STYLE.ring}`}
                >
                  {PRIMARY_CTA.label}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

export default SiteHeader;
