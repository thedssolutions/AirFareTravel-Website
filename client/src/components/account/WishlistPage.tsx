"use client";

import { useEffect, useState } from "react";
import { Heart, MapPin, Plane, Plus, Share2, ThumbsUp, Trash2 } from "lucide-react";
import AccountPortalShell from "@/components/account/AccountPortalShell";
import { addWishlistItem, listWishlistItems, removeWishlistItem, type WishlistItem, type WishlistItemInput } from "@/lib/customer-api";

const emptyDraft: WishlistItemInput = {
  category: "holiday",
  title: "",
  destination: "",
  travelDate: null,
  notes: "",
};

const categoryLabels: Record<WishlistItem["category"], string> = {
  flight: "Flight",
  hotel: "Hotel",
  holiday: "Holiday",
  other: "Other",
};

export default function WishlistPage() {
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [draft, setDraft] = useState<WishlistItemInput>(emptyDraft);
  const [formOpen, setFormOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    listWishlistItems()
      .then((savedItems) => {
        if (active) setItems(savedItems);
      })
      .catch((reason: unknown) => {
        if (active) setError(reason instanceof Error ? reason.message : "Could not load your wishlist.");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function saveItem(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);
    setError("");
    try {
      const item = await addWishlistItem({
        ...draft,
        travelDate: draft.travelDate || null,
      });
      setItems((current) => [item, ...current]);
      setDraft(emptyDraft);
      setFormOpen(false);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not save this wishlist item.");
    } finally {
      setIsSaving(false);
    }
  }

  async function deleteItem(id: string) {
    setError("");
    try {
      await removeWishlistItem(id);
      setItems((current) => current.filter((item) => item.id !== id));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not remove this wishlist item.");
    }
  }

  return (
    <AccountPortalShell
      activePath="/my-account/wishlist"
      title="Wishlist"
      subtitle="Keep the travel ideas you want to come back to."
      hideSidebar
      standalone
    >
      <div className="space-y-5">
        {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}

        {(items.length > 0 || formOpen) && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-lg font-semibold text-slate-900">Your Wishlist</h1>
            <p className="mt-1 text-sm text-slate-500">{items.length} {items.length === 1 ? "item" : "items"} saved to your account</p>
          </div>
          {!formOpen && <button type="button" onClick={() => { setError(""); setFormOpen(true); }} className="btn-primary"><Plus className="size-4" /> Add to wishlist</button>}
        </div>
        )}

        {formOpen && (
          <form onSubmit={saveItem} className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2 sm:p-5">
            <label className="block">
              <span className="label">Type</span>
              <select className="input h-11" value={draft.category} onChange={(event) => setDraft((current) => ({ ...current, category: event.target.value as WishlistItem["category"] }))}>
                <option value="flight">Flight</option><option value="hotel">Hotel</option><option value="holiday">Holiday</option><option value="other">Other</option>
              </select>
            </label>
            <label className="block">
              <span className="label">Name</span>
              <input className="input h-11" value={draft.title} onChange={(event) => setDraft((current) => ({ ...current, title: event.target.value }))} maxLength={120} required placeholder="e.g. Summer trip to Goa" />
            </label>
            <label className="block">
              <span className="label">Destination (optional)</span>
              <input className="input h-11" value={draft.destination} onChange={(event) => setDraft((current) => ({ ...current, destination: event.target.value }))} maxLength={120} placeholder="City or destination" />
            </label>
            <label className="block">
              <span className="label">Travel date (optional)</span>
              <input className="input h-11" type="date" value={draft.travelDate ?? ""} onChange={(event) => setDraft((current) => ({ ...current, travelDate: event.target.value || null }))} />
            </label>
            <label className="block sm:col-span-2">
              <span className="label">Notes (optional)</span>
              <textarea className="input min-h-20 resize-y" rows={3} value={draft.notes} onChange={(event) => setDraft((current) => ({ ...current, notes: event.target.value }))} maxLength={500} placeholder="Add a note for yourself" />
            </label>
            <div className="flex gap-2 sm:col-span-2">
              <button type="submit" className="btn-primary" disabled={isSaving}>{isSaving ? "Saving…" : "Save idea"}</button>
              <button type="button" className="btn-outline" onClick={() => { setFormOpen(false); setDraft(emptyDraft); }}>Cancel</button>
            </div>
          </form>
        )}

        {isLoading ? (
          <p role="status" className="py-10 text-center text-sm text-slate-500">Loading your wishlist…</p>
        ) : items.length === 0 && !formOpen ? (
          <section className="relative isolate flex min-h-[480px] flex-col items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-violet-100 via-slate-50 to-sky-100 px-5 py-10 text-center sm:px-10">
            <div className="pointer-events-none absolute -left-20 top-12 size-64 rounded-full border-[18px] border-blue-200/50" aria-hidden="true" />
            <div className="pointer-events-none absolute -right-24 bottom-0 size-80 rounded-full border-[20px] border-violet-200/50" aria-hidden="true" />
            <div className="relative mb-8 flex h-40 w-full max-w-lg items-center justify-center" aria-hidden="true">
              <div className="absolute left-[8%] top-8 flex h-28 w-24 -rotate-6 flex-col justify-between rounded-2xl border-4 border-white bg-gradient-to-br from-sky-400 to-blue-700 p-3 text-left text-white shadow-lg sm:left-[16%]">
                <Plane className="size-5" />
                <span className="text-xs font-semibold">Next stop?</span>
              </div>
              <div className="absolute top-1 z-10 flex h-36 w-28 flex-col justify-between rounded-2xl border-4 border-white bg-gradient-to-br from-fuchsia-400 to-violet-700 p-3 text-left text-white shadow-xl">
                <Heart className="size-5 fill-white" />
                <span className="text-xs font-semibold">Save a place</span>
              </div>
              <div className="absolute right-[8%] top-8 flex h-28 w-24 rotate-6 flex-col justify-between rounded-2xl border-4 border-white bg-gradient-to-br from-amber-300 to-orange-600 p-3 text-left text-white shadow-lg sm:right-[16%]">
                <MapPin className="size-5" />
                <span className="text-xs font-semibold">Make a plan</span>
              </div>
              <span className="absolute left-[13%] top-2 flex size-10 items-center justify-center rounded-full bg-white text-blue-600 shadow-md sm:left-[21%]"><Share2 className="size-5" /></span>
              <span className="absolute right-[13%] bottom-1 flex size-10 items-center justify-center rounded-full bg-white text-emerald-500 shadow-md sm:right-[21%]"><ThumbsUp className="size-5" /></span>
            </div>
            <h1 className="relative text-2xl font-bold text-slate-900 sm:text-3xl">Collect ideas for your next getaway</h1>
            <p className="relative mt-3 max-w-xl text-sm leading-6 text-slate-600 sm:text-base">Keep destinations and travel plans together in one place. Add an idea now and come back when you are ready to plan.</p>
            <button type="button" onClick={() => { setError(""); setFormOpen(true); }} className="btn-primary relative mt-6 min-w-56 justify-center"><Plus className="size-4" /> Create your wishlist</button>
          </section>
        ) : (
          <ul className="grid gap-4 md:grid-cols-2">
            {items.map((item) => (
              <li key={item.id} className="flex min-w-0 flex-col rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-brand">{categoryLabels[item.category]}</span>
                  <button type="button" onClick={() => void deleteItem(item.id)} aria-label={`Remove ${item.title} from wishlist`} className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"><Trash2 className="size-4" /></button>
                </div>
                <h3 className="mt-3 break-words text-base font-semibold text-slate-900">{item.title}</h3>
                {item.destination && <p className="mt-1 flex items-center gap-1 text-sm text-slate-500"><MapPin className="size-4 shrink-0" />{item.destination}</p>}
                {item.travelDate && <p className="mt-2 text-xs text-slate-500">Travel date: {new Date(`${item.travelDate}T00:00:00`).toLocaleDateString()}</p>}
                {item.notes && <p className="mt-3 whitespace-pre-wrap break-words text-sm text-slate-600">{item.notes}</p>}
              </li>
            ))}
          </ul>
        )}

        <p className="text-xs text-slate-500">Wishlist items are personal notes and do not reserve flights, rooms, or prices.</p>
      </div>
    </AccountPortalShell>
  );
}
