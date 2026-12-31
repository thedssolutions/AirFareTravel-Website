"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CURRENCIES, NAV, SERVICES, SITE } from "@/lib/data";
import LoginModal from "./LoginModal";

const MORE = [
  { label: "About Us", href: "/about-us" },
  { label: "Blogs", href: "/blogs" },
  { label: "Contact Us", href: "/contact-us" },
  ...SERVICES.map((s) => ({ label: s.label, href: s.href })),
];

export default function Header() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [currencyOpen, setCurrencyOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [currency, setCurrency] = useState(CURRENCIES[0]);
  const [loginOpen, setLoginOpen] = useState(false);
  const currencyRef = useRef<HTMLDivElement>(null);
  const moreRef = useRef<HTMLDivElement>(null);

  // close menus on navigation
  useEffect(() => {
    setMenuOpen(false);
    setMoreOpen(false);
    setCurrencyOpen(false);
  }, [pathname]);

  // outside click + Escape
  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      const t = e.target as Node;
      if (!currencyRef.current?.contains(t)) setCurrencyOpen(false);
      if (!moreRef.current?.contains(t)) setMoreOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setCurrencyOpen(false);
        setMoreOpen(false);
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/"));
  const linkCls = (href: string) =>
    `relative py-1 transition-colors hover:text-brand ${isActive(href) ? "text-brand after:absolute after:inset-x-0 after:-bottom-1 after:h-0.5 after:rounded after:bg-brand" : ""}`;

  return (
    <header className="sticky top-0 z-40 bg-white shadow-sm">
      {/* Top bar */}
      <div className="bg-brand-dark text-white text-xs sm:text-sm">
        <div className="container-x flex items-center justify-between gap-3 py-2">
          <div className="flex items-center gap-2">
            <Image src={SITE.iataBadge} alt="IATA" width={28} height={28} className="rounded" />
            <span className="font-medium">IATA Certified Travel Agency</span>
            <span className="hidden sm:inline opacity-80">· Your Trusted Travel Partner</span>
          </div>
          <div className="flex items-center gap-4">
            <a href={SITE.phoneIntlHref} className="hidden sm:inline hover:underline">
              24/7 Customer Support: {SITE.phoneIntl}
            </a>
            <Link href="/cheap-holiday-deals" className="rounded-full bg-accent px-3 py-1 font-semibold text-ink transition hover:brightness-95">
              Explore Packages
            </Link>
          </div>
        </div>
      </div>

      {/* Main nav */}
      <div className="container-x flex items-center justify-between gap-3 py-3">
        <Link href="/" aria-label={`${SITE.name} home`} className="shrink-0">
          <Image src={SITE.logo} alt="Airfare Travel" width={150} height={48} className="h-10 w-auto sm:h-12" priority />
        </Link>

        <nav aria-label="Main" className="hidden lg:flex items-center gap-6 text-sm font-medium">
          {NAV.map((item) => (
            <Link key={item.label} href={item.href} className={linkCls(item.href)} aria-current={isActive(item.href) ? "page" : undefined}>
              {item.label}
            </Link>
          ))}
          <div className="relative" ref={moreRef}>
            <button
              type="button"
              onClick={() => setMoreOpen((v) => !v)}
              aria-expanded={moreOpen}
              aria-haspopup="menu"
              className="flex items-center gap-1 py-1 hover:text-brand"
            >
              More <span aria-hidden className={`text-xs transition-transform ${moreOpen ? "rotate-180" : ""}`}>▾</span>
            </button>
            {moreOpen && (
              <ul role="menu" className="reveal absolute left-1/2 mt-3 grid w-72 -translate-x-1/2 grid-cols-2 gap-x-2 rounded-xl border border-slate-200 bg-white p-2 shadow-xl">
                {MORE.map((m) => (
                  <li key={m.label} role="none">
                    <Link role="menuitem" href={m.href} className="block rounded-lg px-3 py-2 text-sm hover:bg-slate-50 hover:text-brand">{m.label}</Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <div className="relative" ref={currencyRef}>
            <button
              type="button"
              onClick={() => setCurrencyOpen((v) => !v)}
              className="flex items-center gap-2 rounded-full border border-slate-200 px-3 py-1.5 text-sm"
              aria-haspopup="listbox"
              aria-expanded={currencyOpen}
              aria-label={`Currency: ${currency.code}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={currency.flag} alt={`${currency.code} flag`} className="h-4 w-6 rounded-sm object-cover" />
              {currency.code}
            </button>
            {currencyOpen && (
              <ul className="reveal absolute right-0 z-10 mt-2 w-32 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-lg" role="listbox">
                {CURRENCIES.map((c) => (
                  <li key={c.code} role="option" aria-selected={c.code === currency.code}>
                    <button
                      type="button"
                      onClick={() => {
                        setCurrency(c);
                        setCurrencyOpen(false);
                      }}
                      className="flex w-full items-center gap-2 px-3 py-2 text-sm hover:bg-slate-50"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={c.flag} alt={`${c.code} flag`} className="h-4 w-6 rounded-sm object-cover" />
                      {c.code}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <Link href="/contact-us" className="btn-primary hidden md:inline-flex">Contact Us</Link>
          <button type="button" onClick={() => setLoginOpen(true)} className="btn-outline hidden md:inline-flex">Login</button>

          <button
            type="button"
            className="lg:hidden rounded-md border border-slate-200 p-2"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Toggle menu"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
          >
            <span className={`block h-0.5 w-5 bg-ink mb-1 transition ${menuOpen ? "translate-y-1.5 rotate-45" : ""}`} />
            <span className={`block h-0.5 w-5 bg-ink mb-1 transition ${menuOpen ? "opacity-0" : ""}`} />
            <span className={`block h-0.5 w-5 bg-ink transition ${menuOpen ? "-translate-y-1.5 -rotate-45" : ""}`} />
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav id="mobile-nav" aria-label="Mobile" className="lg:hidden max-h-[75vh] overflow-y-auto border-t border-slate-100 bg-white px-4 pb-4">
          {[...NAV, { label: "About Us", href: "/about-us" }, { label: "Blogs", href: "/blogs" }, { label: "Contact Us", href: "/contact-us" }].map((item) => (
            <Link key={item.label} href={item.href} className={`block py-2.5 text-sm font-medium ${isActive(item.href) ? "text-brand" : ""}`} aria-current={isActive(item.href) ? "page" : undefined}>
              {item.label}
            </Link>
          ))}
          <p className="mt-2 border-t border-slate-100 pt-3 text-xs font-semibold uppercase tracking-wider text-slate-500">More services</p>
          <div className="grid grid-cols-2">
            {SERVICES.map((s) => <Link key={s.label} href={s.href} className="py-2 text-sm">{s.label}</Link>)}
          </div>
          <a href={SITE.phoneIntlHref} className="btn-primary mt-3 w-full">Call {SITE.phoneIntl}</a>
          <button type="button" onClick={() => { setMenuOpen(false); setLoginOpen(true); }} className="btn-outline mt-2 w-full">
            Login / Register
          </button>
        </nav>
      )}

      <LoginModal open={loginOpen} onClose={() => setLoginOpen(false)} />
    </header>
  );
}
