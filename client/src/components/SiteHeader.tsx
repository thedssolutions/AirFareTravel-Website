
"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import {
  Hotel,
  Luggage,
  Menu,
  Plane,
  Stamp,
  Info,
  X,
  ChevronDown,
  Bus, Ship, CarFront, Coins, GraduationCap, Globe2, Package, BriefcaseBusiness, Building2, BookOpen, PhoneCall,
} from "lucide-react";

import { useAuth } from "@/components/AuthProvider";
import { NAV, SERVICES, CURRENCIES, SITE } from "@/lib/data";
import type { PublishedHeader } from "@/lib/public-content";
import { isSafePublicUrl } from "@/lib/public-url";
import LoginModal from "./LoginModal";

const MORE = [
  { label: "About Us", href: "/about-us" },
  { label: "Blogs", href: "/blogs" },
  { label: "Contact Us", href: "/contactus" },
  ...SERVICES.map((s) => ({ label: s.label, href: s.href })),
];

const ICONS: Record<string, typeof Plane> = {
  Flights: Plane,
  Hotels: Hotel,
  Holidays: Luggage,
  Visa: Stamp,
  About: Info,
  "About Us": Info,
  Blogs: BookOpen,
  "Contact Us": PhoneCall,
  Bus, Cruise: Ship, Cabs: CarFront, Forex: Coins,
  Academy: GraduationCap, "Study Abroad": Globe2, Umrah: Stamp, Passport: Stamp,
  Charters: Plane, Cargo: Package, MICE: Building2, Corporate: BriefcaseBusiness,
};

const STYLE = {
  text: "text-ink",
  textHover: "hover:text-brand",
  textActive: "text-brand",
  solid: "bg-brand text-white hover:bg-brand-dark",
  ring: "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
};

const BUTTON_BASE =
  "inline-flex items-center justify-center rounded-lg px-6 py-3 text-xs font-bold uppercase tracking-wide transition-all";

export default function SiteHeader({ settings }: { settings?: PublishedHeader | null }) {
  const pathname = usePathname();
  const panelId = useId();

  const [open, setOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [currencyOpen, setCurrencyOpen] = useState(false);
  const [currency, setCurrency] = useState(CURRENCIES[0]);
  const [loginOpen, setLoginOpen] = useState(false);
  const { user, isLoading } = useAuth();
  const hasShownGuestLogin = useRef(false);
  const navItems = settings?.navItems?.filter((item) => item.enabled && isSafePublicUrl(item.url)).map((item) => ({ label: item.label, href: item.url })) ?? NAV;
  const moreItems = settings
    ? settings.navItems?.flatMap((item) => (item.children ?? []).filter((child) => child.enabled && isSafePublicUrl(child.url)).map((child) => ({ label: child.label, href: child.url }))) ?? []
    : MORE;
  const cta = settings?.ctaButton?.enabled && isSafePublicUrl(settings.ctaButton.url)
    ? { label: settings.ctaButton.label, href: settings.ctaButton.url }
    : { label: "Contact Us", href: "/contactus" };

  // const moreRef = useRef<HTMLDivElement>(null);
  const moreRef = useRef<HTMLLIElement>(null);
  const moreCloseTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const currencyRef = useRef<HTMLDivElement>(null);

  // Close menus after navigation
  useEffect(() => {
    setOpen(false);
    setMoreOpen(false);
    setCurrencyOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (user) {
      hasShownGuestLogin.current = false;
      return;
    }
    if (isLoading || pathname.startsWith("/my-account") || hasShownGuestLogin.current) return;

    hasShownGuestLogin.current = true;
    setLoginOpen(true);
  }, [isLoading, pathname, user]);

  // Escape, outside click and desktop resize
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");

    const onChange = (e: MediaQueryListEvent) => {
      if (e.matches) setOpen(false);
    };

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        setMoreOpen(false);
        setCurrencyOpen(false);
      }
    };

    const onDoc = (e: MouseEvent) => {
      const target = e.target as Node;

      if (!moreRef.current?.contains(target)) {
        setMoreOpen(false);
      }

      if (!currencyRef.current?.contains(target)) {
        setCurrencyOpen(false);
      }
    };

    mq.addEventListener("change", onChange);
    window.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onDoc);

    return () => {
      if (moreCloseTimer.current) clearTimeout(moreCloseTimer.current);
      mq.removeEventListener("change", onChange);
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onDoc);
    };
  }, []);

  const openMore = () => {
    if (moreCloseTimer.current) clearTimeout(moreCloseTimer.current);
    moreCloseTimer.current = null;
    setMoreOpen(true);
  };

  const scheduleMoreClose = () => {
    if (moreCloseTimer.current) clearTimeout(moreCloseTimer.current);
    moreCloseTimer.current = setTimeout(() => setMoreOpen(false), 140);
  };

  const isActive = (href: string) =>
    href === "/"
      ? pathname === "/"
      : pathname === href || pathname.startsWith(href + "/");

  const linkClass = (href: string) =>
    [
      "flex items-center gap-2 rounded-md text-base font-medium transition-colors",
      STYLE.ring,
      isActive(href)
        ? STYLE.textActive
        : `${STYLE.text} ${STYLE.textHover}`,
    ].join(" ");

  if (settings?.visible === false) return null;

  return (
    <>
    {settings?.announcementBar?.enabled && (
      <div className="bg-brand px-4 py-2 text-center text-sm text-white">
        {settings.announcementBar.text}{" "}
        {settings.announcementBar.linkLabel && isSafePublicUrl(settings.announcementBar.linkUrl) && (
          <Link className="font-semibold underline" href={settings.announcementBar.linkUrl}>{settings.announcementBar.linkLabel}</Link>
        )}
      </div>
    )}
    <header className={`${settings?.stickyHeader === false ? "" : "sticky top-0"} z-50 px-4 pt-4 sm:px-6 lg:px-10`}>
      <div className="mx-auto w-full max-w-7xl rounded-xl border border-white/80 bg-white/80 py-3 pl-6 pr-3 shadow-md shadow-black/5 backdrop-blur-2xl backdrop-saturate-200">

        <div className="flex items-center justify-between gap-3">

          {/* Logo */}
          <Link href="/" aria-label={`${SITE.name} home`} className="shrink-0">
            <Image
              src={settings?.logoUrl || SITE.logo}
              alt={settings?.logoAlt || SITE.name}
              width={150}
              height={48}
              priority
              unoptimized
              className="h-10 w-auto sm:h-12"
            />
          </Link>

          {/* Desktop Navigation */}
          <nav aria-label="Main" className="ml-4 hidden lg:block">
            <ul className="flex items-center gap-6">
              {navItems.map((item) => {
                const Icon = ICONS[item.label];

                return (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      aria-current={
                        isActive(item.href) ? "page" : undefined
                      }
                      className={linkClass(item.href)}
                    >
                      {Icon && (
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      )}
                      {item.label}
                    </Link>
                  </li>
                );
              })}

              {/* More Dropdown */}
              <li className="relative" ref={moreRef} onMouseEnter={openMore} onMouseLeave={scheduleMoreClose}>
                <button
                  type="button"
                  onClick={openMore}
                  onFocus={openMore}
                  aria-expanded={moreOpen}
                  aria-haspopup="menu"
                  className={`flex items-center gap-2 rounded-md text-base font-medium ${STYLE.text} ${STYLE.textHover} ${STYLE.ring}`}
                >
                  More
                  <ChevronDown
                    className={`h-4 w-4 transition-transform ${
                      moreOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {moreOpen && (
                  <div className="absolute left-1/2 top-full z-50 w-72 -translate-x-1/2 pt-3 animate-[fade-up_.16s_ease-out]">
                  <ul role="menu" className="grid grid-cols-2 gap-2 rounded-xl border border-slate-200 bg-white p-3 shadow-xl">
                    {moreItems.map((item) => (
                      <li key={item.label}>
                        {(() => { const Icon = ICONS[item.label]; return (
                        <Link
                          role="menuitem"
                          href={item.href}
                          onClick={() => setMoreOpen(false)}
                          className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-ink transition-colors hover:bg-slate-50 hover:text-brand"
                        >
                          {Icon && <Icon className="h-4 w-4 text-brand" aria-hidden="true" />}
                          {item.label}
                        </Link>
                        ); })()}
                      </li>
                    ))}
                  </ul>
                  </div>
                )}
              </li>
            </ul>
          </nav>

          {/* Right Side Actions */}
          <div className="ml-auto hidden items-center gap-3 lg:flex">

            {/* Currency Dropdown */}
            <div className="relative" ref={currencyRef}>
              <button
                type="button"
                onClick={() => setCurrencyOpen((v) => !v)}
                aria-expanded={currencyOpen}
                aria-haspopup="listbox"
                aria-label={`Currency: ${currency.code}`}
                className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm text-ink transition hover:bg-slate-50"
              >
                <img
                  src={currency.flag}
                  alt=""
                  className="h-4 w-6 rounded-sm object-cover"
                />
                {currency.code}
                <ChevronDown className="h-4 w-4" />
              </button>

              {currencyOpen && (
                <ul
                  role="listbox"
                  className="absolute right-0 top-full z-50 mt-2 w-32 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-lg"
                >
                  {CURRENCIES.map((c) => (
                    <li
                      key={c.code}
                      role="option"
                      aria-selected={c.code === currency.code}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setCurrency(c);
                          setCurrencyOpen(false);
                        }}
                        className="flex w-full items-center gap-2 px-3 py-2 text-sm text-ink hover:bg-slate-50"
                      >
                        <img
                          src={c.flag}
                          alt=""
                          className="h-4 w-6 rounded-sm object-cover"
                        />
                        {c.code}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Contact */}
            <Link
              href={cta.href}
              className={`${BUTTON_BASE} ${STYLE.text} hover:bg-slate-100 ${STYLE.ring}`}
            >
              {cta.label}
            </Link>

            {/* Login */}
            <button
              type="button"
              onClick={() => setLoginOpen(true)}
              className={`${BUTTON_BASE} ${STYLE.solid} shadow-md shadow-black/10 hover:shadow-lg ${STYLE.ring}`}
            >
              {user ? user.name : "Login"}
            </button>
          </div>

          {/* Mobile Toggle */}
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

        {/* Mobile Menu - Original Header 2 Animation */}
        <div
          id={panelId}
          className={`grid transition-[grid-template-rows,visibility] duration-300 ease-out lg:hidden ${
            open
              ? "visible grid-rows-[1fr]"
              : "invisible grid-rows-[0fr]"
          }`}
        >
          <div className="overflow-hidden">
            <div className="mt-3 border-t border-slate-200 px-2 pt-4">

              {/* Mobile Navigation */}
              <ul className="flex flex-col gap-4">
                {navItems.map((item) => {
                  const Icon = ICONS[item.label];

                  return (
                    <li key={item.label}>
                      <Link
                        href={item.href}
                        aria-current={
                          isActive(item.href) ? "page" : undefined
                        }
                        className={linkClass(item.href)}
                      >
                        {Icon && (
                          <Icon className="h-5 w-5" aria-hidden="true" />
                        )}
                        {item.label}
                      </Link>
                    </li>
                  );
                })}

                {/* Additional Links */}
                {moreItems.slice(0, 3).map((item) => (
                  <li key={item.label}>
                    {(() => { const Icon = ICONS[item.label]; return (
                    <Link
                      href={item.href}
                      className={linkClass(item.href)}
                    >
                      {Icon && <Icon className="h-5 w-5" aria-hidden="true" />}
                      {item.label}
                    </Link>
                    ); })()}
                  </li>
                ))}
              </ul>

              {/* More Services */}
              <p className="mb-2 mt-6 border-t border-slate-200 pt-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                More Services
              </p>

              <div className="grid grid-cols-2 gap-3">
                {SERVICES.map((s) => (
                  <Link
                    key={s.label}
                    href={s.href}
                    className="flex items-center gap-2 text-sm text-ink transition-colors hover:text-brand"
                  >
                    {(() => { const Icon = ICONS[s.label]; return Icon ? <Icon className="h-4 w-4" aria-hidden="true" /> : null; })()}
                    {s.label}
                  </Link>
                ))}
              </div>

              {/* Mobile Currency */}
              <div className="mt-5 border-t border-slate-200 pt-4">
                <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                  Select Currency
                </p>

                <div className="flex flex-wrap gap-2">
                  {CURRENCIES.map((c) => (
                    <button
                      key={c.code}
                      type="button"
                      onClick={() => setCurrency(c)}
                      className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm ${
                        currency.code === c.code
                          ? "border-brand text-brand"
                          : "border-slate-200 text-ink"
                      }`}
                    >
                      <img
                        src={c.flag}
                        alt=""
                        className="h-4 w-6 rounded-sm object-cover"
                      />
                      {c.code}
                    </button>
                  ))}
                </div>
              </div>

              {/* Mobile Buttons */}
              <div className="mb-4 mt-6 flex flex-col gap-3">

                <a
                  href={settings?.phone ? `tel:${settings.phone}` : SITE.phoneIntlHref}
                  className={`${BUTTON_BASE} ${STYLE.solid} w-full`}
                >
                  Call {settings?.phone || SITE.phoneIntl}
                </a>

                <Link
                  href={cta.href}
                  className={`${BUTTON_BASE} ${STYLE.text} w-full hover:bg-slate-100`}
                >
                  {cta.label}
                </Link>

                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    setLoginOpen(true);
                  }}
                  className={`${BUTTON_BASE} ${STYLE.solid} w-full`}
                >
                  {user ? user.name : "Login / Register"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Existing Login Modal */}
      <LoginModal
        open={loginOpen}
        onClose={() => setLoginOpen(false)}
      />
    </header>
    </>
  );
}
