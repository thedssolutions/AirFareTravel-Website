import Link from "next/link";

export function EmptyState({ title, text, action }: { title: string; text?: string; action?: { label: string; onClick?: () => void; href?: string } }) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 p-10 text-center">
      <p className="font-semibold">{title}</p>
      {text && <p className="mt-1 text-sm text-slate-600">{text}</p>}
      {action && (action.href ? (
        <Link href={action.href} className="btn-outline mt-4">{action.label}</Link>
      ) : (
        <button type="button" onClick={action.onClick} className="btn-outline mt-4">{action.label}</button>
      ))}
    </div>
  );
}

export function ErrorState({ title = "Something went wrong", text, onRetry }: { title?: string; text?: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
      <p className="font-semibold text-red-700">{title}</p>
      {text && <p className="mt-1 text-sm text-red-700/80">{text}</p>}
      {onRetry && <button type="button" onClick={onRetry} className="btn-outline mt-4">Try again</button>}
    </div>
  );
}
