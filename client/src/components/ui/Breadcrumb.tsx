import Link from "next/link";

export default function Breadcrumb({ items, light = false }: { items: { label: string; href?: string }[]; light?: boolean }) {
  return (
    <nav aria-label="Breadcrumb" className={`text-xs sm:text-sm ${light ? "text-sky-100" : "text-slate-500"}`}>
      <ol className="flex flex-wrap items-center gap-1.5">
        <li>
          <Link href="/" className="hover:underline">Home</Link>
        </li>
        {items.map((it, i) => (
          <li key={it.label} className="flex items-center gap-1.5">
            <span aria-hidden>/</span>
            {it.href && i < items.length - 1 ? (
              <Link href={it.href} className="hover:underline">{it.label}</Link>
            ) : (
              <span aria-current="page" className={light ? "font-medium text-white" : "font-medium text-ink"}>{it.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
