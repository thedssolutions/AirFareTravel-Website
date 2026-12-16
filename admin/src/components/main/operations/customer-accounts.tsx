"use client";

import { Fragment, useCallback, useState } from "react";
import { useAsyncResource } from "@/hooks/use-async-resource";
import {
  getAdminCustomer,
  listAdminCustomers,
  type CustomerBookingRequest,
} from "@/services/admin/operations";

const PAGE_SIZE = 20;
const fieldClass = "rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900";

export default function CustomerAccounts() {
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState("");
  const [history, setHistory] = useState<CustomerBookingRequest[] | null>(null);
  const [historyError, setHistoryError] = useState("");
  const [loadingId, setLoadingId] = useState("");
  const loader = useCallback(() => listAdminCustomers({ page, limit: PAGE_SIZE, q: query || undefined }), [page, query]);
  const resource = useAsyncResource(loader);
  const pages = Math.max(1, resource.data?.pagination.pages ?? 1);

  async function toggleHistory(id: string) {
    if (selectedId === id) {
      setSelectedId("");
      setHistory(null);
      return;
    }
    setSelectedId(id);
    setLoadingId(id);
    setHistory(null);
    setHistoryError("");
    try {
      const result = await getAdminCustomer(id);
      setHistory(result.bookingRequests);
    } catch (reason) {
      setHistoryError(reason instanceof Error ? reason.message : "Could not load booking history.");
    } finally {
      setLoadingId("");
    }
  }

  return (
    <div className="space-y-4">
      <form className="flex gap-3" onSubmit={(event) => {
        event.preventDefault();
        setPage(1);
        setQuery(search.trim());
        setSelectedId("");
        setHistory(null);
      }}>
        <input className={`${fieldClass} min-w-64 flex-1`} value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search name, email or phone" />
        <button className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white" type="submit">Search</button>
      </form>
      {resource.error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950/30 dark:text-red-300">{resource.error.message}</p>}
      <section className="overflow-x-auto rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/3">
        {resource.loading && !resource.data ? (
          <p className="p-5 text-sm text-gray-500">Loading customer accounts…</p>
        ) : !resource.data?.items.length ? (
          <p className="p-5 text-sm text-gray-500">No customer accounts found.</p>
        ) : (
          <table className="w-full min-w-[850px] text-start text-sm">
            <thead className="bg-gray-50 text-gray-600 dark:bg-gray-900 dark:text-gray-300">
              <tr>
                <th className="px-4 py-3 text-start font-medium">Customer</th>
                <th className="px-4 py-3 text-start font-medium">Registered</th>
                <th className="px-4 py-3 text-start font-medium">Requests</th>
                <th className="px-4 py-3 text-start font-medium">History</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
              {resource.data.items.map((customer) => (
                <Fragment key={customer.id}>
                  <tr>
                    <td className="px-4 py-4">
                      <p className="font-medium text-gray-900 dark:text-white">{customer.name}</p>
                      <a className="text-brand-600 hover:underline dark:text-brand-400" href={`mailto:${customer.email}`}>{customer.email}</a>
                      <p className="text-gray-500">{customer.phone}</p>
                    </td>
                    <td className="px-4 py-4">{new Date(customer.registeredAt).toLocaleDateString()}</td>
                    <td className="px-4 py-4">
                      {customer.bookingRequests}
                      {customer.lastRequestAt && <p className="text-xs text-gray-500">Last: {new Date(customer.lastRequestAt).toLocaleDateString()}</p>}
                    </td>
                    <td className="px-4 py-4">
                      <button className="text-brand-600 hover:underline dark:text-brand-400" onClick={() => void toggleHistory(customer.id)}>
                        {selectedId === customer.id ? "Hide history" : "View history"}
                      </button>
                    </td>
                  </tr>
                  {selectedId === customer.id && (
                    <tr>
                      <td colSpan={4} className="bg-gray-50 px-4 py-4 dark:bg-gray-900">
                        {loadingId === customer.id ? (
                          <p>Loading booking requests…</p>
                        ) : historyError ? (
                          <p role="alert" className="text-red-600">{historyError}</p>
                        ) : !history?.length ? (
                          <p className="text-gray-500">No booking requests found for this account.</p>
                        ) : (
                          <ul className="space-y-2">
                            {history.map((request) => (
                              <li key={request._id} className="rounded-lg border border-gray-200 bg-white p-3 dark:border-gray-800 dark:bg-gray-950">
                                <div className="flex flex-wrap justify-between gap-2">
                                  <span className="font-medium capitalize">{request.service} · {request.status}</span>
                                  <time className="text-xs text-gray-500">{new Date(request.createdAt).toLocaleString()}</time>
                                </div>
                                <p className="mt-1 text-xs text-gray-600 dark:text-gray-400">
                                  {Object.entries(request.travelDetails ?? {}).map(([key, value]) => `${key}: ${value}`).join(" · ")}
                                </p>
                                {request.priceSnapshot && <p className="mt-1 text-xs">{request.priceSnapshot.name} · {request.priceSnapshot.currency} {request.priceSnapshot.amount}</p>}
                              </li>
                            ))}
                          </ul>
                        )}
                      </td>
                    </tr>
                  )}
                </Fragment>
              ))}
            </tbody>
          </table>
        )}
      </section>
      <div className="flex items-center justify-between text-sm text-gray-500">
        <span>{resource.data?.pagination.total ?? 0} accounts · page {page} of {pages}</span>
        <div className="flex gap-2">
          <button className={`${fieldClass} disabled:opacity-50`} disabled={page <= 1} onClick={() => setPage((value) => value - 1)}>Previous</button>
          <button className={`${fieldClass} disabled:opacity-50`} disabled={page >= pages} onClick={() => setPage((value) => value + 1)}>Next</button>
        </div>
      </div>
    </div>
  );
}
