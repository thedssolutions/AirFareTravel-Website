import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronDown, Mail, MapPin, PhoneCall, Share2 } from "lucide-react";
import { FOOTER, NAV, SITE } from "@/lib/data";
import { whatsappLink } from "@/lib/config";
import type { PublishedFooter } from "@/lib/public-content";
import { isSafePublicUrl } from "@/lib/public-url";

type Address = typeof FOOTER.registered;

function AddressBlock({ block }: { block: Address }) {
  return (
    <div>
      <h4 className="mb-3 font-semibold text-white">{block.title}</h4>
      <ul className="space-y-2 text-sm text-slate-300">
        <li>{block.address}</li>
        {block.phones.map((p) => (
          <li key={p.href}>
            <a href={p.href} className="hover:text-white">{p.label}</a>
          </li>
        ))}
        <li>
          <a href={`mailto:${block.email}`} className="hover:text-white">{block.email}</a>
        </li>
      </ul>
    </div>
  );
}

function LinkList({ title, links }: { title: string; links: { label: string; href: string }[] }) {
  return (
    <div>
      <h4 className="mb-3 font-semibold text-white">{title}</h4>
      <ul className="space-y-2 text-sm text-slate-300">
        {links.map((l) => (
          <li key={l.label}>
            <Link href={l.href} className="hover:text-white">{l.label}</Link>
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
  const waLink = whatsappLink()
    ?? `https://wa.me/${SITE.phoneDomestic.replace(/\D/g, "")}?text=${encodeURIComponent("Hello Airfare Travel, I would like help with a travel enquiry.")}`;

  return (
    <div className="mt-5 grid grid-cols-3 gap-2">
      <a href={`tel:${phone}`} className="flex min-h-16 flex-col items-center justify-center gap-1 rounded-xl border border-white/10 bg-white/5 px-2 text-center text-xs font-medium text-white transition hover:bg-white/10">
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
      <h3 className="mb-3 text-sm font-semibold text-white">Follow us</h3>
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
            {link.label === "Facebook" ? "f" : link.label === "Instagram" ? "◎" : link.label === "LinkedIn" ? "in" : <Share2 className="size-5" aria-hidden="true" />}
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
        <div className="mx-auto hidden max-w-7xl grid-cols-4 gap-10 px-4 lg:grid">
          <div>
            {settings.logoUrl && (
              <Image src={settings.logoUrl} alt="Airfare Travel" width={200} height={60} unoptimized className="mb-4 h-auto max-h-14 w-auto rounded bg-white p-2" />
            )}
            {settings.description && <p className="text-sm leading-relaxed">{settings.description}</p>}
            {settings.address && <p className="mt-4 text-sm">{settings.address}</p>}
            {settings.phone && <p className="mt-2 text-sm"><a href={`tel:${settings.phone}`} className="hover:text-white">{settings.phone}</a></p>}
            {settings.email && <p className="mt-2 text-sm"><a href={`mailto:${settings.email}`} className="hover:text-white">{settings.email}</a></p>}
          </div>
          {(settings.columns ?? []).filter((column) => column.enabled).map((column) => (
            <div key={column.id}>
              <h2 className="mb-3 font-semibold text-white">{column.title}</h2>
              <ul className="space-y-2 text-sm">
                {column.links.filter((link) => link.enabled && isSafePublicUrl(link.url)).map((link) => (
                  <li key={link.id}><Link href={link.url} className="hover:text-white">{link.label}</Link></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mx-auto mt-10 hidden max-w-7xl flex-wrap justify-between gap-4 border-t border-slate-800 px-4 py-6 text-sm lg:flex">
          <span>{settings.copyrightText}</span>
          <div className="flex flex-wrap gap-4">
            {(settings.socialLinks ?? []).filter((link) => link.enabled && isSafePublicUrl(link.url)).map((link) => (
              <a key={link.id} href={link.url} target="_blank" rel="noopener noreferrer" className="hover:text-white">{link.label}</a>
            ))}
          </div>
        </div>
        <div className="mx-auto max-w-7xl px-4 pb-5 pt-8 lg:hidden">
          {settings.logoUrl && (
            <Image src={settings.logoUrl} alt="Airfare Travel" width={200} height={60} unoptimized className="h-12 w-auto rounded bg-white p-2" />
          )}
          {settings.description && <p className="mt-4 text-sm leading-relaxed text-slate-300">{settings.description}</p>}
          <MobileContactActions phone={settings.phone || SITE.phoneDomestic} email={settings.email || SITE.email} />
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
                  {column.links.filter((link) => link.enabled && isSafePublicUrl(link.url)).map((link) => (
                    <li key={link.id}><Link href={link.url} className="block py-1 hover:text-white">{link.label}</Link></li>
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
      <div className="mx-auto hidden max-w-7xl gap-10 px-4 lg:grid lg:grid-cols-5">
        <AddressBlock block={FOOTER.registered} />
        <AddressBlock block={FOOTER.branch} />
        <LinkList title="Explore" links={FOOTER.explore} />
        <LinkList title="Company" links={FOOTER.company} />
        <LinkList title="Help Center" links={FOOTER.help} />
      </div>

      <div className="mx-auto mt-10 hidden max-w-7xl px-4 lg:block">
        <p className="max-w-3xl text-sm leading-relaxed text-slate-400">
          Airfare Travel helps you with flights, hotels, visas, holidays, cruises, buses and cabs. Contact our team for
          personalised assistance with your travel plans.
        </p>
        <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm">
          {NAV.map((n) => (
            <li key={n.label}><Link href={n.href} className="hover:text-white">{n.label}</Link></li>
          ))}
        </ul>
      </div>

      <div className="mx-auto mt-8 hidden max-w-7xl flex-col items-center justify-between gap-6 border-t border-slate-800 px-4 py-8 lg:flex lg:flex-row">
        <Image src={SITE.footerLogo} alt="Airfare Travel" width={200} height={47} className="h-auto w-48 rounded bg-white p-2" />
        <Image src={SITE.iataCertified} alt="IATA Certified" width={120} height={60} className="h-14 w-auto rounded" />
        <div className="flex flex-wrap justify-center gap-4 text-sm">
          {FOOTER.social.map((s) => (
            <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" className="hover:text-white">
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
          <Image src={SITE.footerLogo} alt="Airfare Travel" width={200} height={47} className="h-auto w-40 rounded bg-white p-2" />
          <Image src={SITE.iataCertified} alt="IATA Certified" width={120} height={60} className="h-12 w-auto rounded" />
        </div>
        <p className="mt-4 text-sm leading-relaxed text-slate-400">
          Flights, hotels, visas and holiday support for your next journey. Our team is here to help you plan with confidence.
        </p>
        <MobileContactActions phone={SITE.phoneDomestic} email={SITE.email} />
        <div className="mt-5 border-y border-white/10">
          <MobileFooterAccordion title={FOOTER.registered.title}>
            <p className="flex items-start gap-2 leading-relaxed"><MapPin className="mt-0.5 size-4 shrink-0 text-sky-300" aria-hidden="true" />{FOOTER.registered.address}</p>
            <ul className="mt-3 space-y-3">
              {FOOTER.registered.phones.map((phone) => <li key={phone.href}><a href={phone.href} className="hover:text-white">{phone.label}</a></li>)}
              <li><a href={`mailto:${FOOTER.registered.email}`} className="break-all hover:text-white">{FOOTER.registered.email}</a></li>
            </ul>
          </MobileFooterAccordion>
          <MobileFooterAccordion title={FOOTER.branch.title}>
            <p className="flex items-start gap-2 leading-relaxed"><MapPin className="mt-0.5 size-4 shrink-0 text-sky-300" aria-hidden="true" />{FOOTER.branch.address}</p>
            <ul className="mt-3 space-y-3">
              {FOOTER.branch.phones.map((phone) => <li key={phone.href}><a href={phone.href} className="hover:text-white">{phone.label}</a></li>)}
              <li><a href={`mailto:${FOOTER.branch.email}`} className="break-all hover:text-white">{FOOTER.branch.email}</a></li>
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
