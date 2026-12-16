"use client";

import { useCallback, useState } from "react";
import { useAsyncResource } from "@/hooks/use-async-resource";
import {
  listAdminEnquiries,
  updateAdminEnquiry,
  type AdminEnquiry,
  type EnquiryStatus,
} from "@/services/admin/operations";

const PAGE_SIZE = 20;
const fieldClass = "rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900";
const statuses: EnquiryStatus[] = ["new", "contacted", "closed"];

export default function EnquiryInbox() {
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [drafts, setDrafts] = useState<Record<string, { status: EnquiryStatus; internalNote: string }>>({});
  const [savingId, setSavingId] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  const loader = useCallback(
    () => listAdminEnquiries({
      page,
      limit: PAGE_SIZE,
      q: query || undefined,
      status: statusFilter ? statusFilter as EnquiryStatus : undefined,
    }),
    [page, query, statusFilter],
  );
  const resource = useAsyncResource(loader);
  const items = resource.data?.items ?? [];
  const pages = Math.max(1, resource.data?.pagination.pages ?? 1);
  const draftFor = (item: AdminEnquiry) => drafts[item.id] ?? {
    status: item.status,
    internalNote: item.internalNote,
  };

  async function save(item: AdminEnquiry) {
    const draft = draftFor(item);
    setSavingId(item.id);
    setMessage("");
    try {
      await updateAdminEnquiry(item.id, draft);
      setMessage(`Updated "${item.subject}".`);
      setDrafts((current) => {
        const next = { ...current };
        delete next[item.id];
        return next;
      });
      resource.reload();
    } catch (reason) {
      setMessage(reason instanceof Error ? reason.message : "Could not update this enquiry.");
    } finally {
      setSavingId(null);
    }
  }

  return (
    <div className="space-y-4">
      <form className="flex flex-wrap gap-3" onSubmit={(event) => {
        event.preventDefault();
        setPage(1);
        setQuery(search.trim());
      }}>
        <input className={`${fieldClass} min-w-64 flex-1`} value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search subject, name, email or phone" />
        <select className={fieldClass} value={statusFilter} onChange={(event) => { setStatusFilter(event.target.value); setPage(1); }}>
          <option value="">All statuses</option>
          {statuses.map((status) => <option key={status} value={status}>{status}</option>)}
        </select>
        <button className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white" type="submit">Search</button>
      </form>

      {message && <p role="status" className="rounded-lg bg-blue-50 p-3 text-sm text-blue-800 dark:bg-blue-950/30 dark:text-blue-300">{message}</p>}
      {resource.error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950/30 dark:text-red-300">{resource.error.message}</p>}

      <section className="overflow-x-auto rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/3">
        {resource.loading && !resource.data ? (
          <p className="p-5 text-sm text-gray-500">Loading enquiries…</p>
        ) : items.length === 0 ? (
          <p className="p-5 text-sm text-gray-500">No enquiries found.</p>
        ) : (
          <table className="w-full min-w-[1000px] text-start text-sm">
            <thead className="bg-gray-50 text-gray-600 dark:bg-gray-900 dark:text-gray-300">
              <tr>
                <th className="px-4 py-3 text-start font-medium">Enquiry</th>
                <th className="px-4 py-3 text-start font-medium">Contact / details</th>
                <th className="px-4 py-3 text-start font-medium">Received</th>
                <th className="px-4 py-3 text-start font-medium">Status and internal note</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
              {items.map((item) => {
                const draft = draftFor(item);
                return (
                  <tr key={item.id} className="align-top">
                    <td className="px-4 py-4">
                      <p className="font-medium text-gray-900 dark:text-white">{item.subject}</p>
                      <p className="mt-1 text-xs capitalize text-gray-500">{item.type.replaceAll("-", " ")}</p>
                      {item.sourcePage && <p className="mt-1 text-xs text-gray-500">{item.sourcePage}</p>}
                    </td>
                    <td className="px-4 py-4">
                      <dl className="space-y-1">
                        {Object.entries(item.fields).map(([key, value]) => (
                          <div key={key} className="flex gap-2">
                            <dt className="capitalize text-gray-500">{key.replaceAll("_", " ")}:</dt>
                            <dd className="break-all text-gray-800 dark:text-gray-200">{value || "—"}</dd>
                          </div>
                        ))}
                      </dl>
                    </td>
                    <td className="whitespace-nowrap px-4 py-4">{new Date(item.createdAt).toLocaleString()}</td>
                    <td className="space-y-2 px-4 py-4">
                      <select
                        className={`${fieldClass} w-full`}
                        aria-label={`Status for ${item.subject}`}
                        value={draft.status}
                        onChange={(event) => setDrafts((current) => ({
                          ...current,
                          [item.id]: { ...draft, status: event.target.value as EnquiryStatus },
                        }))}
                      >
                        {statuses.map((status) => <option key={status} value={status}>{status}</option>)}
                      </select>
                      <textarea
                        className={`${fieldClass} w-full`}
                        rows={2}
                        maxLength={2000}
                        aria-label={`Internal note for ${item.subject}`}
                        placeholder="Internal follow-up note"
                        value={draft.internalNote}
                        onChange={(event) => setDrafts((current) => ({
                          ...current,
                          [item.id]: { ...draft, internalNote: event.target.value },
                        }))}
                      />
                      <button
                        type="button"
                        disabled={savingId === item.id}
                        className="rounded-lg bg-brand-500 px-3 py-2 text-xs font-medium text-white disabled:opacity-50"
                        onClick={() => void save(item)}
                      >
                        {savingId === item.id ? "Saving…" : "Save"}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </section>
      <div className="flex items-center justify-between text-sm text-gray-500">
        <span>{resource.data?.pagination.total ?? 0} enquiries · page {page} of {pages}</span>
        <div className="flex gap-2">
          <button className={`${fieldClass} disabled:opacity-50`} disabled={page <= 1} onClick={() => setPage((value) => value - 1)}>Previous</button>
          <button className={`${fieldClass} disabled:opacity-50`} disabled={page >= pages} onClick={() => setPage((value) => value + 1)}>Next</button>
        </div>
      </div>
    </div>
  );
}
