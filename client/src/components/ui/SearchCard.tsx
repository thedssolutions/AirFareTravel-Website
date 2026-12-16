export default function SearchCard({ children, id }: { children: React.ReactNode; id?: string }) {
  return <div id={id} className="rounded-2xl bg-white p-4 text-ink shadow-xl sm:p-6">{children}</div>;
}
