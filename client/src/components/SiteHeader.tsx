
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
  Heart, CreditCard, UserRound,
} from "lucide-react";

import { useAuth } from "@/components/AuthProvider";
import { NAV, SERVICES, CURRENCIES, SITE } from "@/lib/data";
import type { PublishedHeader } from "@/lib/public-content";
import { isSafePublicUrl } from "@/lib/public-url";
import { getUserInitials } from "@/lib/user-profile";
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
const CTA_BUTTON_CLASS =
  "group inline-flex min-h-10 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-brand px-4 py-2 text-sm font-semibold text-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:bg-brand-dark hover:shadow-md active:translate-y-0 active:scale-[0.98]";

const ACCOUNT_MENU_ITEMS = [
  {
    label: "My Profile",
    description: "Manage your profile and account details",
    href: "/my-account",
    icon: UserRound,
  },
  {
    label: "Wishlist",
    description: "Save your favourite travel options",
    href: "/my-account/wishlist",
    icon: Heart,
  },
  {
    label: "My Trips",
    description: "View your bookings and travel plans",
    href: "/my-account/trips",
    icon: Luggage,
  },
  {
    label: "Make a payment",
    description: "Complete any pending payments",
    href: "/my-account/payments",
    icon: CreditCard,
  },
];

export default function SiteHeader({ settings }: { settings?: PublishedHeader | null }) {
  const pathname = usePathname();
  const panelId = useId();

  const [open, setOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [currencyOpen, setCurrencyOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [currency, setCurrency] = useState(CURRENCIES[0]);
  const [loginOpen, setLoginOpen] = useState(false);
  const { user, isLoading, error: authError } = useAuth();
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
  const profileMenuRef = useRef<HTMLDivElement>(null);

  // Close menus after navigation
  useEffect(() => {
    setOpen(false);
    setMoreOpen(false);
    setCurrencyOpen(false);
    setProfileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!user) setProfileMenuOpen(false);
  }, [user]);

  useEffect(() => {
    if (user) {
      hasShownGuestLogin.current = false;
      return;
    }
    if (isLoading || authError || hasShownGuestLogin.current) return;

    hasShownGuestLogin.current = true;
    setLoginOpen(true);
  }, [authError, isLoading, pathname, user]);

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
        setProfileMenuOpen(false);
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

      if (!profileMenuRef.current?.contains(target)) {
        setProfileMenuOpen(false);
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
      <div className="mx-auto w-full max-w-7xl rounded-xl border border-white bg-white py-3 pl-6 pr-3 shadow-md shadow-black/5">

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
              aria-current={isActive(cta.href) ? "page" : undefined}
              className={`${CTA_BUTTON_CLASS} ${STYLE.ring}`}
            >
              <PhoneCall className="size-4 transition-transform duration-200 group-hover:rotate-[-8deg]" aria-hidden="true" />
              <span>{cta.label}</span>
            </Link>

            {user ? (
              <div
                ref={profileMenuRef}
                className="relative"
                onMouseEnter={() => setProfileMenuOpen(true)}
                onMouseLeave={() => setProfileMenuOpen(false)}
              >
                <button
                  type="button"
                  onClick={() => setProfileMenuOpen(true)}
                  onFocus={() => setProfileMenuOpen(true)}
                  aria-label={`Account menu for ${user.name}`}
                  aria-haspopup="menu"
                  aria-expanded={profileMenuOpen}
                  className={`flex items-center gap-2 rounded-full p-1 pr-2 transition hover:bg-slate-100 ${STYLE.ring}`}
                >
                  <span className="flex size-10 items-center justify-center overflow-hidden rounded-full bg-emerald-500 text-sm font-bold text-white">
                    {user.avatarUrl ? (
                      <Image
                        src={user.avatarUrl}
                        alt=""
                        width={40}
                        height={40}
                        unoptimized
                        className="size-full object-cover"
                      />
                    ) : (
                      getUserInitials(user.name)
                    )}
                  </span>
                  <ChevronDown className={`size-4 text-slate-600 transition-transform ${profileMenuOpen ? "rotate-180" : ""}`} />
                </button>

                {profileMenuOpen && (
                  <div className="absolute right-0 top-full z-[70] w-[340px] pt-2">
                    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
                      <div className="border-b border-slate-100 bg-slate-50 px-4 py-3">
                        <p className="text-xs font-medium text-brand">You are viewing your personal profile</p>
                        <p className="mt-1 font-semibold text-slate-900">{user.name}</p>
                        <p className="text-xs text-slate-500">{user.email}</p>
                      </div>
                      <ul role="menu" className="space-y-1 p-2">
                        {ACCOUNT_MENU_ITEMS.map(({ label, description, href, icon: Icon }) => (
                          <li key={label} role="none">
                            {href ? (
                              <Link
                                href={href}
                                role="menuitem"
                                onClick={() => setProfileMenuOpen(false)}
                                className="flex items-start gap-3 rounded-lg px-3 py-3 text-slate-800 transition hover:bg-slate-50 hover:text-brand"
                              >
                                <Icon className="mt-0.5 size-5 shrink-0 text-slate-400" aria-hidden="true" />
                                <span>
                                  <span className="block font-semibold">{label}</span>
                                  <span className="block text-xs leading-5 text-slate-500">{description}</span>
                                </span>
                              </Link>
                            ) : (
                              <div
                                role="menuitem"
                                aria-disabled="true"
                                title="Coming soon"
                                className="flex cursor-not-allowed items-start gap-3 rounded-lg px-3 py-3 text-slate-500"
                              >
                                <Icon className="mt-0.5 size-5 shrink-0 text-slate-300" aria-hidden="true" />
                                <span className="min-w-0 flex-1">
                                  <span className="block font-semibold">{label}</span>
                                  <span className="block text-xs leading-5 text-slate-400">{description}</span>
                                </span>
                                <span className="mt-1 shrink-0 text-[10px] font-medium uppercase tracking-wide text-slate-400">Coming soon</span>
                              </div>
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setLoginOpen(true)}
                className={`${BUTTON_BASE} ${STYLE.solid} shadow-md shadow-black/10 hover:shadow-lg ${STYLE.ring}`}
              >
                Login
              </button>
            )}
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
                  onClick={() => setOpen(false)}
                  className={`${CTA_BUTTON_CLASS} ${STYLE.ring} w-full`}
                >
                  <PhoneCall className="size-4" aria-hidden="true" />
                  <span>{cta.label}</span>
                </Link>

                {user ? (
                  <Link
                    href="/my-account"
                    onClick={() => setOpen(false)}
                    className={`${BUTTON_BASE} ${STYLE.solid} w-full`}
                  >
                    {user.avatarUrl ? (
                      <Image src={user.avatarUrl} alt="" width={28} height={28} unoptimized className="size-7 rounded-full object-cover" />
                    ) : (
                      <span className="flex size-7 items-center justify-center rounded-full bg-white/20 text-xs font-bold">
                        {getUserInitials(user.name)}
                      </span>
                    )}
                    My Profile
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      setLoginOpen(true);
                    }}
                    className={`${BUTTON_BASE} ${STYLE.solid} w-full`}
                  >
                    Login / Register
                  </button>
                )}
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
