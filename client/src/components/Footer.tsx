import Image from "next/image";
import Link from "next/link";
import { FOOTER, NAV, SITE } from "@/lib/data";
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

export default function Footer({ settings }: { settings?: PublishedFooter | null }) {
  if (settings) {
    return (
      <footer className="bg-slate-900 pt-12 text-slate-300 sm:pt-14">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:grid-cols-2 lg:grid-cols-4">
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
        <div className="mx-auto mt-10 flex max-w-7xl flex-wrap justify-between gap-4 border-t border-slate-800 px-4 py-6 text-sm">
          <span>{settings.copyrightText}</span>
          <div className="flex flex-wrap gap-4">
            {(settings.socialLinks ?? []).filter((link) => link.enabled && isSafePublicUrl(link.url)).map((link) => (
              <a key={link.id} href={link.url} target="_blank" rel="noopener noreferrer" className="hover:text-white">{link.label}</a>
            ))}
          </div>
        </div>
      </footer>
    );
  }

  return (
    <footer className="bg-slate-900 pt-12 text-slate-300 sm:pt-14">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:grid-cols-2 lg:grid-cols-5">
        <AddressBlock block={FOOTER.registered} />
        <AddressBlock block={FOOTER.branch} />
        <LinkList title="Explore" links={FOOTER.explore} />
        <LinkList title="Company" links={FOOTER.company} />
        <LinkList title="Help Center" links={FOOTER.help} />
      </div>

      <div className="mx-auto mt-10 max-w-7xl px-4">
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

      <div className="mx-auto mt-8 flex max-w-7xl flex-col items-center justify-between gap-6 border-t border-slate-800 px-4 py-8 sm:flex-row">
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

      <div className="border-t border-slate-800 py-4 text-center text-xs text-slate-400">
        Copyright © {new Date().getFullYear()} AIR FARE TRAVEL
      </div>
    </footer>
  );
}
