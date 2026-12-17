
"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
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
  ChevronRight,
  Bus, Ship, CarFront, Coins, GraduationCap, Globe2, Package, BriefcaseBusiness, Building2, BookOpen, PhoneCall,
  Heart, CreditCard, UserRound, BadgePercent, ArrowRight, Share2,
  MessageCircle, Search,
} from "lucide-react";

import { useAuth } from "@/components/AuthProvider";
import { NAV, SERVICES, CURRENCIES, FOOTER, SITE } from "@/lib/data";
import { whatsappLink } from "@/lib/config";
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

const COUNTRY_CODES = [
  "AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW XK",
].flatMap((codes) => codes.split(" "));

const COUNTRY_CURRENCY: Record<string, string> = {
  AD: "EUR", AE: "AED", AR: "ARS", AT: "EUR", AU: "AUD", BA: "BAM", BE: "EUR",
  BG: "BGN", BH: "BHD", BR: "BRL", BY: "BYN", CA: "CAD", CH: "CHF", CL: "CLP",
  CN: "CNY", CO: "COP", CY: "EUR", CZ: "CZK", DE: "EUR", DK: "DKK", EE: "EUR",
  EG: "EGP", ES: "EUR", FI: "EUR", FR: "EUR", GB: "GBP", GR: "EUR", HK: "HKD",
  HR: "EUR", HU: "HUF", ID: "IDR", IE: "EUR", IL: "ILS", IN: "INR", IS: "ISK",
  IT: "EUR", JP: "JPY", KR: "KRW", KW: "KWD", LK: "LKR", MX: "MXN", MY: "MYR",
  NG: "NGN", NL: "EUR", NO: "NOK", NP: "NPR", NZ: "NZD", OM: "OMR", PE: "PEN",
  PH: "PHP", PK: "PKR", PL: "PLN", PT: "EUR", QA: "QAR", RO: "RON", RU: "RUB",
  SA: "SAR", SE: "SEK", SG: "SGD", TH: "THB", TR: "TRY", TW: "TWD", UA: "UAH",
  US: "USD", VN: "VND", ZA: "ZAR",
};

function countryFlag(code: string) {
  return String.fromCodePoint(...Array.from(code, (letter) => 127397 + letter.charCodeAt(0)));
}

function flagImageUrl(code: string) {
  return `https://flagcdn.com/w40/${code.toLowerCase()}.png`;
}

function Flag({ code, emoji, className = "size-6" }: { code?: string; emoji: string; className?: string }) {
  return (
    <span className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden ${className}`} aria-hidden="true">
      <span>{emoji}</span>
      {code && (
        <img
          src={flagImageUrl(code)}
          alt=""
          className="absolute inset-0 size-full object-contain"
          onError={(event) => { event.currentTarget.style.display = "none"; }}
        />
      )}
    </span>
  );
}

const regionNames = new Intl.DisplayNames(["en"], { type: "region" });
const COUNTRY_OPTIONS = COUNTRY_CODES.map((code) => ({
  code,
  name: regionNames.of(code) ?? code,
  flagEmoji: countryFlag(code),
  currencyCode: COUNTRY_CURRENCY[code],
})).sort((first, second) => first.name.localeCompare(second.name));

const currencyFlags = Object.fromEntries(CURRENCIES.map((item) => [item.code, item.flag]));
const CURRENCY_FLAG_COUNTRIES: Record<string, string> = {
  ANG: "CW",
  EUR: "EU",
  XAF: "CM",
  XCD: "AG",
  XOF: "CI",
  XPF: "PF",
};
const supportedCurrencyCodes = typeof Intl.supportedValuesOf === "function"
  ? Intl.supportedValuesOf("currency")
  : CURRENCIES.map((item) => item.code);
const CURRENCY_OPTIONS = Array.from(new Set([...CURRENCIES.map((item) => item.code), ...supportedCurrencyCodes]))
  .sort()
  .map((code) => {
    const region = CURRENCY_FLAG_COUNTRIES[code] ?? (COUNTRY_CODES.includes(code.slice(0, 2)) ? code.slice(0, 2) : undefined);
    return {
      code,
      flag: currencyFlags[code] ?? (region ? flagImageUrl(region) : undefined),
      flagEmoji: region ? countryFlag(region) : "🌐",
      flagRegion: region,
    };
  });

function SocialIcon({ label }: { label: string }) {
  const normalizedLabel = label.toLowerCase();
  if (normalizedLabel.includes("facebook")) {
    return <span className="flex size-9 items-center justify-center rounded-full bg-[#1877f2] text-2xl font-bold text-white" aria-hidden="true">f</span>;
  }
  if (normalizedLabel.includes("instagram")) {
    return (
      <span className="flex size-9 items-center justify-center rounded-full bg-gradient-to-br from-purple-600 via-pink-500 to-orange-400" aria-hidden="true">
        <svg viewBox="0 0 24 24" className="size-6 fill-none stroke-white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="1" className="fill-white stroke-none" />
        </svg>
      </span>
    );
  }
  if (normalizedLabel.includes("linkedin")) {
    return <span className="flex size-9 items-center justify-center rounded-full bg-[#0a66c2] text-sm font-bold text-white" aria-hidden="true">in</span>;
  }
  if (normalizedLabel.includes("whatsapp")) {
    return (
      <span className="relative flex size-9 items-center justify-center rounded-full bg-[#25d366] text-white" aria-hidden="true">
        <MessageCircle className="size-5" />
        <PhoneCall className="absolute size-3" />
      </span>
    );
  }
  return <Share2 className="size-6 text-brand" aria-hidden="true" />;
}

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
  const router = useRouter();
  const panelId = useId();

  const [open, setOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [currencyOpen, setCurrencyOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [mobileCountryOpen, setMobileCountryOpen] = useState(false);
  const [mobileCurrencyOpen, setMobileCurrencyOpen] = useState(false);
  const [countrySearch, setCountrySearch] = useState("");
  const [currencySearch, setCurrencySearch] = useState("");
  const [currency, setCurrency] = useState<{ code: string; flag?: string; flagEmoji?: string; flagRegion?: string }>({
    ...CURRENCIES[0],
    flagEmoji: CURRENCY_OPTIONS.find((item) => item.code === CURRENCIES[0].code)?.flagEmoji,
    flagRegion: CURRENCY_OPTIONS.find((item) => item.code === CURRENCIES[0].code)?.flagRegion,
  });
  const [countryCode, setCountryCode] = useState("IN");
  const [loginOpen, setLoginOpen] = useState(false);
  const { user, isLoading, error: authError } = useAuth();
  const selectedCountry = COUNTRY_OPTIONS.find((country) => country.code === countryCode) ?? COUNTRY_OPTIONS[0];
  const filteredCountries = COUNTRY_OPTIONS.filter((country) => country.name.toLowerCase().includes(countrySearch.trim().toLowerCase()));
  const filteredCurrencies = CURRENCY_OPTIONS.filter((item) => item.code.toLowerCase().includes(currencySearch.trim().toLowerCase()));
  const waLink = whatsappLink()
    ?? `https://wa.me/${SITE.phoneDomestic.replace(/\D/g, "")}?text=${encodeURIComponent("Hello Airfare Travel, I would like help with a travel enquiry.")}`;
  const hasShownGuestLogin = useRef(false);
  const pendingTripsRedirect = useRef(false);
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
    setMobileCountryOpen(false);
    setMobileCurrencyOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  useEffect(() => {
    if (!user) setProfileMenuOpen(false);
  }, [user]);

  useEffect(() => {
    if (!user || !pendingTripsRedirect.current) return;
    pendingTripsRedirect.current = false;
    setLoginOpen(false);
    router.push("/my-account/trips");
  }, [router, user]);

  useEffect(() => {
    if (user) {
      hasShownGuestLogin.current = false;
      return;
    }
    if (pathname.startsWith("/my-account")) {
      hasShownGuestLogin.current = true;
      setLoginOpen(false);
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
        setMobileCountryOpen(false);
        setMobileCurrencyOpen(false);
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

  const closeMobileMenu = () => {
    setOpen(false);
    setMobileCountryOpen(false);
    setMobileCurrencyOpen(false);
  };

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
      <div className="mx-auto w-full max-w-7xl rounded-xl border border-white bg-white py-2 pl-3 pr-3 shadow-md shadow-black/5 sm:py-3 sm:pl-6 sm:pr-3">

        <div className="flex items-center justify-between gap-2 sm:gap-3">

          {/* Mobile Toggle */}
          <button
            type="button"
            onClick={() => open ? closeMobileMenu() : setOpen(true)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls={panelId}
            className={`mr-1 inline-flex size-9 shrink-0 items-center justify-center rounded-lg transition-colors hover:bg-slate-100 lg:hidden ${STYLE.text} ${STYLE.ring}`}
          >
            {open ? (
              <X className="h-6 w-6" aria-hidden="true" />
            ) : (
              <Menu className="h-6 w-6" aria-hidden="true" />
            )}
          </button>

          {/* Logo */}
          <Link href="/" aria-label={`${SITE.name} home`} className="shrink-0">
            <Image
              src={settings?.logoUrl || SITE.logo}
              alt={settings?.logoAlt || SITE.name}
              width={150}
              height={48}
              priority
              unoptimized
              className="h-8 w-auto sm:h-12"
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
                {currency.flag ? (
                  <img
                    src={currency.flag}
                    alt=""
                    className="h-4 w-6 rounded-sm object-cover"
                  />
                ) : <span aria-hidden="true">{currency.flagEmoji}</span>}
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
                          const option = CURRENCY_OPTIONS.find((item) => item.code === c.code);
                          setCurrency({ ...c, flagEmoji: option?.flagEmoji, flagRegion: option?.flagRegion });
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

          <div className="ml-auto flex shrink-0 items-center gap-1.5 lg:hidden">
            <Link
              href={cta.href}
              aria-current={isActive(cta.href) ? "page" : undefined}
              className={`inline-flex min-h-9 items-center gap-1.5 rounded-full border border-blue-100 bg-blue-50 px-2 text-[10px] font-bold text-brand shadow-sm transition hover:bg-blue-100 ${STYLE.ring}`}
            >
              <PhoneCall className="size-3.5" aria-hidden="true" />
              <span className="max-[360px]:hidden">Contact Us</span>
            </Link>
            {user ? (
              <Link
                href="/my-account"
                aria-label="My account"
                className="flex size-9 items-center justify-center overflow-hidden rounded-full bg-emerald-500 text-xs font-bold text-white shadow-sm"
              >
                {user.avatarUrl ? (
                  <Image src={user.avatarUrl} alt="" width={36} height={36} unoptimized className="size-full object-cover" />
                ) : getUserInitials(user.name)}
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => setLoginOpen(true)}
                className={`inline-flex min-h-9 items-center gap-1 rounded-full bg-brand px-2.5 text-[10px] font-bold text-white shadow-sm transition hover:bg-brand-dark ${STYLE.ring}`}
              >
                <UserRound className="size-3.5" aria-hidden="true" />
                Login
              </button>
            )}
          </div>
        </div>

        {/* Mobile sidebar */}
        <div
          id={panelId}
          aria-hidden={!open}
          className={`fixed inset-0 z-[80] lg:hidden ${open ? "visible" : "invisible"}`}
        >
          <button
            type="button"
            aria-label="Close menu backdrop"
            tabIndex={open ? 0 : -1}
            onClick={closeMobileMenu}
            className={`absolute inset-0 bg-slate-950/45 transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0"}`}
          />
          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Account and travel menu"
            className={`absolute inset-y-0 left-0 flex w-[min(82vw,430px)] max-w-full flex-col bg-white shadow-2xl transition-transform duration-300 ease-out ${open ? "translate-x-0" : "-translate-x-full"}`}
          >
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <Link href="/" onClick={closeMobileMenu} aria-label={`${SITE.name} home`} className="shrink-0">
                <Image
                  src={settings?.logoUrl || SITE.logo}
                  alt={settings?.logoAlt || SITE.name}
                  width={150}
                  height={48}
                  unoptimized
                  className="h-8 w-auto"
                />
              </Link>
              <button
                type="button"
                onClick={closeMobileMenu}
                aria-label="Close menu"
                className="flex size-10 items-center justify-center rounded-full text-slate-600 transition hover:bg-slate-100"
              >
                <X className="size-6" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 pb-8 pt-4">
              {user ? (
                <Link
                  href="/my-account"
                  onClick={closeMobileMenu}
                  className="flex items-center gap-3 rounded-2xl border border-blue-100 bg-blue-50 p-4 transition hover:bg-blue-100"
                >
                  <span className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-brand text-sm font-bold text-white">
                    {user.avatarUrl ? (
                      <Image src={user.avatarUrl} alt="" width={48} height={48} unoptimized className="size-full object-cover" />
                    ) : getUserInitials(user.name)}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-bold text-brand">{user.name}</span>
                    <span className="mt-1 block truncate text-sm text-slate-600">{user.email}</span>
                  </span>
                  <ChevronRight className="size-5 shrink-0 text-brand" aria-hidden="true" />
                </Link>
              ) : isLoading ? (
                <div role="status" className="rounded-2xl border border-slate-200 p-4 text-sm text-slate-500">
                  Checking your account…
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    closeMobileMenu();
                    setLoginOpen(true);
                  }}
                  className="flex w-full items-center justify-between gap-3 rounded-2xl border border-blue-100 bg-blue-100 p-4 text-left transition hover:bg-blue-200"
                >
                  <span>
                    <span className="block text-lg font-bold text-brand">Login / Sign-up now</span>
                    <span className="mt-1 block text-sm text-slate-600">Login for best deals &amp; offers</span>
                  </span>
                  <ArrowRight className="size-6 shrink-0 text-brand" aria-hidden="true" />
                </button>
              )}

              {user ? (
                <Link
                  href="/my-account/trips"
                  onClick={closeMobileMenu}
                  className="flex items-center gap-4 rounded-2xl border border-slate-200 p-4 transition hover:border-blue-200 hover:bg-blue-50"
                >
                  <Luggage className="size-7 shrink-0 text-slate-500" aria-hidden="true" />
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold text-slate-900">View / Manage Trips</span>
                    <span className="mt-1 block text-sm text-slate-500">View, modify your trips</span>
                  </span>
                  <ChevronRight className="size-5 shrink-0 text-brand" aria-hidden="true" />
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    closeMobileMenu();
                    pendingTripsRedirect.current = true;
                    setLoginOpen(true);
                  }}
                  className="flex w-full items-center gap-4 rounded-2xl border border-slate-200 p-4 text-left transition hover:border-blue-200 hover:bg-blue-50"
                >
                  <Luggage className="size-7 shrink-0 text-slate-500" aria-hidden="true" />
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold text-slate-900">View / Manage Trips</span>
                    <span className="mt-1 block text-sm text-slate-500">View, modify your trips</span>
                  </span>
                  <ChevronRight className="size-5 shrink-0 text-brand" aria-hidden="true" />
                </button>
              )}

              <div>
                <button
                  type="button"
                  aria-expanded={mobileCountryOpen}
                  onClick={() => {
                    setMobileCountryOpen((value) => {
                      if (!value) setCountrySearch("");
                      return !value;
                    });
                    setMobileCurrencyOpen(false);
                  }}
                  className="flex w-full items-center gap-4 rounded-2xl border border-slate-200 p-4 text-left transition hover:border-blue-200 hover:bg-blue-50"
                >
                  <Flag code={selectedCountry.code} emoji={selectedCountry.flagEmoji} className="size-7" />
                  <span className="min-w-0 flex-1">
                    <span className="font-semibold text-slate-900">Country</span>
                    <span className="ml-2 text-slate-600">{selectedCountry.name}</span>
                  </span>
                  <ChevronRight className={`size-5 shrink-0 text-brand transition-transform ${mobileCountryOpen ? "rotate-90" : ""}`} aria-hidden="true" />
                </button>
                {mobileCountryOpen && (
                  <div className="mt-2 overflow-hidden rounded-xl border border-slate-200 bg-white">
                    <label className="relative block border-b border-slate-200">
                      <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                      <input
                        type="search"
                        value={countrySearch}
                        onChange={(event) => setCountrySearch(event.target.value)}
                        placeholder="Search countries"
                        aria-label="Search countries"
                        className="h-11 w-full bg-transparent pl-9 pr-3 text-sm outline-none placeholder:text-slate-400"
                      />
                    </label>
                    <div className="max-h-56 overflow-y-auto p-1">
                      {filteredCountries.length ? filteredCountries.map((country) => (
                        <button
                          key={country.code}
                          type="button"
                          onClick={() => {
                            setCountryCode(country.code);
                            const nextCurrency = CURRENCY_OPTIONS.find((item) => item.code === country.currencyCode);
                            if (nextCurrency) setCurrency(nextCurrency);
                            setMobileCountryOpen(false);
                          }}
                          className={`flex min-h-10 w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm ${selectedCountry.code === country.code ? "bg-blue-50 font-semibold text-brand" : "text-slate-700 hover:bg-slate-50"}`}
                        >
                          <Flag code={country.code} emoji={country.flagEmoji} className="size-6" />
                          <span className="flex-1 truncate">{country.name}</span>
                          {selectedCountry.code === country.code && <span className="text-xs">Selected</span>}
                        </button>
                      )) : (
                        <p className="px-3 py-4 text-center text-sm text-slate-500">No countries found</p>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div>
                <button
                  type="button"
                  aria-expanded={mobileCurrencyOpen}
                  onClick={() => {
                    setMobileCurrencyOpen((value) => {
                      if (!value) setCurrencySearch("");
                      return !value;
                    });
                    setMobileCountryOpen(false);
                  }}
                  className="flex w-full items-center gap-4 rounded-2xl border border-slate-200 p-4 text-left transition hover:border-blue-200 hover:bg-blue-50"
                >
                  <Flag code={currency.flagRegion} emoji={currency.flagEmoji ?? "🌐"} className="size-6" />
                  <span className="min-w-0 flex-1">
                    <span className="font-semibold text-slate-900">Currency</span>
                    <span className="ml-2 text-slate-600">{currency.code}</span>
                  </span>
                  <ChevronRight className={`size-5 shrink-0 text-brand transition-transform ${mobileCurrencyOpen ? "rotate-90" : ""}`} aria-hidden="true" />
                </button>
                {mobileCurrencyOpen && (
                  <div className="mt-2 overflow-hidden rounded-xl border border-slate-200 bg-white">
                    <label className="relative block border-b border-slate-200">
                      <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                      <input
                        type="search"
                        value={currencySearch}
                        onChange={(event) => setCurrencySearch(event.target.value)}
                        placeholder="Search currency"
                        aria-label="Search currency"
                        className="h-11 w-full bg-transparent pl-9 pr-3 text-sm outline-none placeholder:text-slate-400"
                      />
                    </label>
                    <div className="max-h-56 overflow-y-auto p-1">
                      {filteredCurrencies.length ? filteredCurrencies.map((item) => (
                        <button
                          key={item.code}
                          type="button"
                          onClick={() => {
                            setCurrency(item);
                            const matchingCountry = COUNTRY_OPTIONS.find((country) => country.currencyCode === item.code);
                            if (matchingCountry) setCountryCode(matchingCountry.code);
                            setMobileCurrencyOpen(false);
                          }}
                          className={`flex min-h-10 w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm ${currency.code === item.code ? "bg-blue-50 font-semibold text-brand" : "text-slate-700 hover:bg-slate-50"}`}
                        >
                          <Flag code={item.flagRegion} emoji={item.flagEmoji} className="size-6" />
                          {item.code}
                        </button>
                      )) : (
                        <p className="px-3 py-4 text-center text-sm text-slate-500">No currencies found</p>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <Link
                href="/holidays"
                onClick={closeMobileMenu}
                className="flex items-center gap-4 rounded-2xl border border-slate-200 p-4 transition hover:border-blue-200 hover:bg-blue-50"
              >
                <BadgePercent className="size-7 shrink-0 text-slate-500" aria-hidden="true" />
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold text-slate-900">Offers</span>
                  <span className="mt-1 block text-sm text-slate-500">Explore holiday deals</span>
                </span>
                <ChevronRight className="size-5 shrink-0 text-brand" aria-hidden="true" />
              </Link>

              <section className="rounded-2xl border border-slate-200 p-4" aria-label="Social media">
                <h2 className="mb-2 font-semibold text-slate-900">Show us your love &amp; follow</h2>
                <ul className="space-y-2">
                  {FOOTER.social.filter((item) => isSafePublicUrl(item.href)).map((item) => (
                    <li key={item.label}>
                      <a
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={closeMobileMenu}
                        aria-label={`Follow Airfare Travel on ${item.label}`}
                        className="flex min-h-14 w-full items-center gap-3 rounded-xl border border-slate-200 px-3 text-sm text-slate-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-brand"
                      >
                        <SocialIcon label={item.label} />
                        <span className="truncate">{item.label}</span>
                      </a>
                    </li>
                  ))}
                  {waLink && (
                    <li>
                      <a
                        href={waLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={closeMobileMenu}
                        aria-label="Chat with Airfare Travel on WhatsApp"
                        className="flex min-h-14 w-full items-center gap-3 rounded-xl border border-slate-200 px-3 text-sm text-slate-700 transition hover:border-green-200 hover:bg-green-50 hover:text-green-700"
                      >
                        <SocialIcon label="WhatsApp" />
                        <span>WhatsApp</span>
                      </a>
                    </li>
                  )}
                </ul>
              </section>
            </div>
          </aside>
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
