import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronDown, Mail, MapPin, PhoneCall, Share2, type LucideIcon } from "lucide-react";
import { FOOTER, NAV, SITE } from "@/lib/data";
import { whatsappLink } from "@/lib/config";
import type { PublishedFooter } from "@/lib/public-content";
import { isSafePublicUrl } from "@/lib/public-url";
import { normalizeParameterLink } from "@/lib/url-query";
import { cloudinaryPublicImageUrl } from "@/lib/cloudinary-images";
import TravelOffersFooterLink from "@/components/TravelOffersFooterLink";

type Address = typeof FOOTER.registered;

function isVisibleFooterLink(url: string): boolean {
  const path = url.trim()
    .split(/[?#]/, 1)[0]
    .replace(/^https?:\/\/[^/]+/i, "")
    .replace(/\/+$/, "")
    .toLowerCase();
  return isSafePublicUrl(url) && path !== "/cancellation-and-refunds";
}

function ContactDetail({ href, icon: Icon, children }: { href: string; icon: LucideIcon; children: ReactNode }) {
  return (
    <a href={href} className="flex items-start gap-2 break-all transition-colors hover:text-sky-300">
      <Icon className="mt-1 size-4 shrink-0 text-sky-300" aria-hidden="true" />
      <span>{children}</span>
    </a>
  );
}

function SocialPlatformIcon({ label }: { label: string }) {
  const platform = label.toLowerCase();

  if (platform === "facebook") {
    return (
      <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden="true">
        <path d="M13.6 21v-8h2.7l.4-3.1h-3.1V8c0-.9.3-1.5 1.6-1.5h1.7V3.7c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2h-2.8V13h2.8v8h3.4Z" />
      </svg>
    );
  }

  if (platform === "instagram") {
    return (
      <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.8" r="1" fill="currentColor" stroke="none" />
      </svg>
    );
  }

  if (platform === "linkedin") {
    return (
      <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden="true">
        <circle cx="5" cy="5" r="2" />
        <path d="M3.3 9h3.4v12H3.3zM9 9h3.3v1.6a4.1 4.1 0 0 1 3.5-1.9c3.2 0 3.9 2.1 3.9 4.9V21h-3.4v-6.6c0-1.6 0-3-1.9-3s-2.2 1.4-2.2 2.9V21H9z" />
      </svg>
    );
  }

  return <Share2 className="size-5" aria-hidden="true" />;
}

function AddressBlock({ block }: { block: Address }) {
  return (
    <div>
      <h2 className="mb-4 text-base font-semibold text-white">{block.title}</h2>
      <ul className="space-y-2.5 text-sm leading-6 text-slate-300">
        <li className="flex items-start gap-2">
          <MapPin className="mt-1 size-4 shrink-0 text-sky-300" aria-hidden="true" />
          <span>{block.address}</span>
        </li>
        {block.phones.map((p) => (
          <li key={p.href}>
            <ContactDetail href={p.href} icon={PhoneCall}>{p.label}</ContactDetail>
          </li>
        ))}
        <li>
          <ContactDetail href={`mailto:${block.email}`} icon={Mail}>{block.email}</ContactDetail>
        </li>
      </ul>
    </div>
  );
}

function LinkList({ title, links }: { title: string; links: { label: string; href: string }[] }) {
  return (
    <div>
      <h2 className="mb-4 text-base font-semibold text-white">{title}</h2>
      <ul className="space-y-2.5 text-sm text-slate-300">
        {links.map((l) => (
          <li key={l.label}>
            <Link href={l.href} className="transition-colors hover:text-sky-300">{l.label}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function MobileFooterAccordion({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details className="group border-b border-white/10 last:border-b-0">
      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 py-3 font-semibold text-white [&::-webkit-details-marker]:hidden">
        {title}
        <ChevronDown className="size-5 shrink-0 text-slate-400 transition-transform group-open:rotate-180" aria-hidden="true" />
      </summary>
      <div className="pb-4 text-sm text-slate-300">{children}</div>
    </details>
  );
}

function MobileContactActions({ phone, email }: { phone: string; email: string }) {
  const phoneTel = `tel:+${phone.replace(/\D/g, "")}`;
  const waLink = whatsappLink()
    ?? `https://wa.me/${SITE.phoneDomestic.replace(/\D/g, "")}?text=${encodeURIComponent("Hello Airfare Travel, I would like help with a travel enquiry.")}`;

  return (
    <div className="mt-5 grid grid-cols-3 gap-2">
      <a href={phoneTel} className="flex min-h-16 flex-col items-center justify-center gap-1 rounded-xl border border-white/10 bg-white/5 px-2 text-center text-xs font-medium text-white transition hover:bg-white/10">
        <PhoneCall className="size-5 text-sky-300" aria-hidden="true" />
        Call us
      </a>
      <a href={`mailto:${email}`} className="flex min-h-16 flex-col items-center justify-center gap-1 rounded-xl border border-white/10 bg-white/5 px-2 text-center text-xs font-medium text-white transition hover:bg-white/10">
        <Mail className="size-5 text-sky-300" aria-hidden="true" />
        Email
      </a>
      <a href={waLink} target="_blank" rel="noopener noreferrer" className="flex min-h-16 flex-col items-center justify-center gap-1 rounded-xl border border-white/10 bg-white/5 px-2 text-center text-xs font-medium text-white transition hover:bg-white/10">
        <Share2 className="size-5 text-green-400" aria-hidden="true" />
        WhatsApp
      </a>
    </div>
  );
}

function MobileSocialLinks({ links }: { links: { label: string; url: string }[] }) {
  return (
    <div className="mt-5">
      <h2 className="mb-3 text-sm font-semibold text-white">Follow us</h2>
      <div className="flex flex-wrap gap-2">
        {links.map((link) => (
          <a
            key={link.label}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Follow Airfare Travel on ${link.label}`}
            className="flex size-11 items-center justify-center rounded-full border border-white/15 bg-white/5 text-sm font-bold text-white transition hover:bg-white/15"
          >
            <SocialPlatformIcon label={link.label} />
          </a>
        ))}
      </div>
    </div>
  );
}

export default function Footer({ settings }: { settings?: PublishedFooter | null }) {
  if (settings) {
    return (
      <footer className="bg-slate-900 pt-12 text-slate-300 sm:pt-14">
        <div className="mx-auto hidden max-w-7xl grid-cols-4 gap-10 px-4 lg:grid lg:px-8 xl:px-10">
          <div>
            {settings.logoUrl && (
              <Image src={cloudinaryPublicImageUrl(settings.logoUrl)} alt="Airfare Travel" width={200} height={60} unoptimized className="mb-4 h-auto max-h-14 w-auto rounded bg-white p-2" />
            )}
            {settings.description && <p className="text-sm leading-relaxed">{settings.description}</p>}
            {settings.address && <p className="mt-4 flex items-start gap-2 text-sm"><MapPin className="mt-1 size-4 shrink-0 text-sky-300" aria-hidden="true" /><span>{settings.address}</span></p>}
            {settings.phone && <div className="mt-2 text-sm"><ContactDetail href={`tel:+${settings.phone.replace(/\D/g, "")}`} icon={PhoneCall}>{settings.phone}</ContactDetail></div>}
            {settings.email && <div className="mt-2 text-sm"><ContactDetail href={`mailto:${settings.email}`} icon={Mail}>{settings.email}</ContactDetail></div>}
            <TravelOffersFooterLink />
          </div>
          {(settings.columns ?? []).filter((column) => column.enabled).map((column) => (
            <div key={column.id}>
              <h2 className="mb-3 font-semibold text-white">{column.title}</h2>
              <ul className="space-y-2 text-sm">
                {column.links.filter((link) => link.enabled && isVisibleFooterLink(link.url)).map((link) => (
                  <li key={link.id}><Link href={normalizeParameterLink(link.url)} className="hover:text-white">{link.label}</Link></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mx-auto mt-10 hidden max-w-7xl flex-wrap justify-between gap-4 border-t border-slate-800 px-4 py-6 text-sm lg:flex lg:px-8 xl:px-10">
          <span>{settings.copyrightText}</span>
          <div className="flex flex-wrap gap-4">
            {(settings.socialLinks ?? []).filter((link) => link.enabled && isSafePublicUrl(link.url)).map((link) => (
              <a key={link.id} href={link.url} target="_blank" rel="noopener noreferrer" aria-label={`Follow Airfare Travel on ${link.label}`} title={link.label} className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-2 transition hover:bg-white/10 hover:text-white">
                <SocialPlatformIcon label={link.label} />
                <span>{link.label}</span>
              </a>
            ))}
          </div>
        </div>
        <div className="mx-auto max-w-7xl px-4 pb-5 pt-8 lg:hidden">
          {settings.logoUrl && (
            <Image src={cloudinaryPublicImageUrl(settings.logoUrl)} alt="Airfare Travel" width={200} height={60} unoptimized className="h-12 w-auto rounded bg-white p-2" />
          )}
          {settings.description && <p className="mt-4 text-sm leading-relaxed text-slate-300">{settings.description}</p>}
          <MobileContactActions phone={settings.phone || SITE.phoneDomestic} email={settings.email || SITE.email} />
          <TravelOffersFooterLink />
          {settings.address && (
            <MobileFooterAccordion title="Our address">
              <p className="flex items-start gap-2 leading-relaxed">
                <MapPin className="mt-0.5 size-4 shrink-0 text-sky-300" aria-hidden="true" />
                {settings.address}
              </p>
            </MobileFooterAccordion>
          )}
          <div className="mt-5 border-y border-white/10">
            {(settings.columns ?? []).filter((column) => column.enabled).map((column) => (
              <MobileFooterAccordion key={column.id} title={column.title}>
                <ul className="space-y-3">
                  {column.links.filter((link) => link.enabled && isVisibleFooterLink(link.url)).map((link) => (
                    <li key={link.id}><Link href={normalizeParameterLink(link.url)} className="block py-1 hover:text-white">{link.label}</Link></li>
                  ))}
                </ul>
              </MobileFooterAccordion>
            ))}
          </div>
          <MobileSocialLinks links={(settings.socialLinks ?? []).filter((link) => link.enabled && isSafePublicUrl(link.url)).map((link) => ({ label: link.label, url: link.url }))} />
          <p className="mt-6 border-t border-white/10 pt-4 text-center text-xs text-slate-400">{settings.copyrightText}</p>
        </div>
      </footer>
    );
  }

  return (
    <footer className="bg-slate-900 pt-12 text-slate-300 sm:pt-14">
      <div className="mx-auto hidden max-w-7xl gap-x-8 gap-y-10 px-4 lg:grid lg:grid-cols-3 lg:px-8 xl:grid-cols-[1.35fr_1.35fr_.85fr_.85fr_1fr] xl:px-10">
        <AddressBlock block={FOOTER.registered} />
        <AddressBlock block={FOOTER.branch} />
        <LinkList title="Explore" links={FOOTER.explore} />
        <LinkList title="Company" links={FOOTER.company} />
        <LinkList title="Help Center" links={FOOTER.help} />
      </div>

      <div className="mx-auto mt-10 hidden max-w-7xl px-4 lg:block lg:px-8 xl:px-10">
        <div className="flex flex-col justify-between gap-3 border-y border-slate-800 py-5 xl:flex-row xl:items-center">
          <p className="max-w-4xl text-sm leading-relaxed text-slate-400">
            Airfare Travel helps you with flights, hotels, visas, holidays, cruises, buses and cabs. Contact our team for
            personalised assistance with your travel plans.
          </p>
          <TravelOffersFooterLink />
        </div>
        <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm">
          {NAV.map((n) => (
            <li key={n.label}><Link href={n.href} className="transition-colors hover:text-sky-300">{n.label}</Link></li>
          ))}
        </ul>
      </div>

      <div className="mx-auto mt-8 hidden max-w-7xl flex-col items-center justify-between gap-6 border-t border-slate-800 px-4 py-8 lg:flex lg:flex-row lg:px-8 xl:px-10">
        <Image src={SITE.footerLogo} alt="Airfare Travel" width={200} height={47} className="h-auto w-48 rounded bg-white p-2" />
        <figure className="flex flex-col items-center gap-2">
          <Image src={cloudinaryPublicImageUrl("/iata.webp")} alt="IATA" width={120} height={72} className="h-14 w-20 rounded-md border border-slate-200 bg-white p-2 object-contain" />
          <figcaption className="whitespace-nowrap text-sm font-semibold tracking-wide text-white">IATA Code - 14042092</figcaption>
        </figure>
        <div className="flex flex-wrap justify-center gap-4 text-sm">
          {FOOTER.social.map((s) => (
            <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={`Follow Airfare Travel on ${s.label}`} title={s.label} className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-2 transition hover:bg-white/10 hover:text-white">
              <SocialPlatformIcon label={s.label} />
              {s.label}
            </a>
          ))}
        </div>
      </div>

      <div className="hidden border-t border-slate-800 py-4 text-center text-xs text-slate-400 lg:block">
        Copyright © {new Date().getFullYear()} AIR FARE TRAVEL
      </div>

      <div className="mx-auto max-w-7xl px-4 pb-5 pt-8 lg:hidden">
        <div className="flex items-center justify-between gap-4">
          <Image src={SITE.footerLogo} alt="Airfare Travel" width={200} height={47} className="h-auto w-36 rounded bg-white p-2" />
          <figure className="flex flex-col items-center gap-1.5">
            <Image src={cloudinaryPublicImageUrl("/iata.webp")} alt="IATA" width={96} height={60} className="h-12 w-16 rounded-md border border-slate-200 bg-white p-2 object-contain" />
            <figcaption className="whitespace-nowrap text-xs font-semibold tracking-wide text-white">IATA Code - 14042092</figcaption>
          </figure>
        </div>
        <p className="mt-4 text-sm leading-relaxed text-slate-400">
          Flights, hotels, visas and holiday support for your next journey. Our team is here to help you plan with confidence.
        </p>
        <MobileContactActions phone={SITE.phoneDomestic} email={SITE.email} />
        <TravelOffersFooterLink />
        <div className="mt-5 border-y border-white/10">
          <MobileFooterAccordion title={FOOTER.registered.title}>
            <p className="flex items-start gap-2 leading-relaxed"><MapPin className="mt-0.5 size-4 shrink-0 text-sky-300" aria-hidden="true" />{FOOTER.registered.address}</p>
            <ul className="mt-3 space-y-3">
              {FOOTER.registered.phones.map((phone) => <li key={phone.href}><ContactDetail href={phone.href} icon={PhoneCall}>{phone.label}</ContactDetail></li>)}
              <li><ContactDetail href={`mailto:${FOOTER.registered.email}`} icon={Mail}>{FOOTER.registered.email}</ContactDetail></li>
            </ul>
          </MobileFooterAccordion>
          <MobileFooterAccordion title={FOOTER.branch.title}>
            <p className="flex items-start gap-2 leading-relaxed"><MapPin className="mt-0.5 size-4 shrink-0 text-sky-300" aria-hidden="true" />{FOOTER.branch.address}</p>
            <ul className="mt-3 space-y-3">
              {FOOTER.branch.phones.map((phone) => <li key={phone.href}><ContactDetail href={phone.href} icon={PhoneCall}>{phone.label}</ContactDetail></li>)}
              <li><ContactDetail href={`mailto:${FOOTER.branch.email}`} icon={Mail}>{FOOTER.branch.email}</ContactDetail></li>
            </ul>
          </MobileFooterAccordion>
          <MobileFooterAccordion title="Explore">
            <ul className="space-y-3">{FOOTER.explore.map((link) => <li key={link.label}><Link href={link.href} className="block py-1 hover:text-white">{link.label}</Link></li>)}</ul>
          </MobileFooterAccordion>
          <MobileFooterAccordion title="Company">
            <ul className="space-y-3">{FOOTER.company.map((link) => <li key={link.label}><Link href={link.href} className="block py-1 hover:text-white">{link.label}</Link></li>)}</ul>
          </MobileFooterAccordion>
          <MobileFooterAccordion title="Help Center">
            <ul className="space-y-3">{FOOTER.help.map((link) => <li key={link.label}><Link href={link.href} className="block py-1 hover:text-white">{link.label}</Link></li>)}</ul>
          </MobileFooterAccordion>
          <MobileFooterAccordion title="Travel services">
            <ul className="space-y-3">{NAV.map((link) => <li key={link.label}><Link href={link.href} className="block py-1 hover:text-white">{link.label}</Link></li>)}</ul>
          </MobileFooterAccordion>
        </div>
        <MobileSocialLinks links={FOOTER.social.map((link) => ({ label: link.label, url: link.href }))} />
        <p className="mt-6 border-t border-white/10 pt-4 text-center text-xs text-slate-400">
          Copyright © {new Date().getFullYear()} AIR FARE TRAVEL
        </p>
      </div>
    </footer>
  );
}
