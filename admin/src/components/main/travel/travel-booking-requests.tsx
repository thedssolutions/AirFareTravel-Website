"use client";

import { useCallback, useEffect, useState } from "react";
import {
  listTravelBookingRequests,
  updateTravelBookingRequest,
  type BookingRequestStatus,
  type TravelBookingRequest,
} from "@/services/admin/travel";

const STATUSES: Exclude<BookingRequestStatus, "pending">[] = [
  "contacted",
  "accepted",
  "declined",
  "cancelled",
];
const inputClass =
  "rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900";

export default function TravelBookingRequests() {
  const [requests, setRequests] = useState<TravelBookingRequest[]>([]);
  const [statusById, setStatusById] = useState<Record<string, Exclude<BookingRequestStatus, "pending"> | "">>({});
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const reload = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setRequests(await listTravelBookingRequests());
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not load booking requests.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  async function updateStatus(request: TravelBookingRequest) {
    const status = statusById[request._id];
    if (!status) return;
    setUpdatingId(request._id);
    setError("");
    setNotice("");
    try {
      await updateTravelBookingRequest(request._id, status);
      setNotice(`Request for ${request.customerName} updated.`);
      setStatusById((current) => ({ ...current, [request._id]: "" }));
      await reload();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not update the request.");
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Booking requests</h2>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          These are customer requests, not confirmed bookings or issued tickets.
        </p>
      </div>
      {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950/30 dark:text-red-300">{error}</p>}
      {notice && <p role="status" className="rounded-lg bg-green-50 p-3 text-sm text-green-700 dark:bg-green-950/30 dark:text-green-300">{notice}</p>}
      <section className="overflow-x-auto rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/3">
        {loading ? (
          <p className="p-5 text-sm text-gray-500">Loading booking requests…</p>
        ) : requests.length === 0 ? (
          <p className="p-5 text-sm text-gray-500">No booking requests have been received.</p>
        ) : (
          <table className="w-full min-w-[1050px] text-start text-sm">
            <thead className="bg-gray-50 text-gray-600 dark:bg-gray-900 dark:text-gray-300">
              <tr>
                <th className="px-4 py-3 text-start font-medium">Customer</th>
                <th className="px-4 py-3 text-start font-medium">Travel</th>
                <th className="px-4 py-3 text-start font-medium">Request</th>
                <th className="px-4 py-3 text-start font-medium">Received</th>
                <th className="px-4 py-3 text-start font-medium">Status</th>
                <th className="px-4 py-3 text-start font-medium">Update</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
              {requests.map((request) => (
                <tr key={request._id} className="align-top">
                  <td className="px-4 py-3">
                    <p className="font-medium text-gray-900 dark:text-white">{request.customerName}</p>
                    <a className="text-brand-600 hover:underline dark:text-brand-400" href={`mailto:${request.email}`}>{request.email}</a>
                    <p className="text-gray-500">{request.phone}</p>
                  </td>
                  <td className="px-4 py-3 capitalize">
                    <p>{request.service}</p>
                    <p className="max-w-64 whitespace-pre-wrap text-xs text-gray-500">
                      {Object.entries(request.travelDetails ?? {}).map(([key, value]) => `${key}: ${value}`).join(" · ")}
                    </p>
                  </td>
                  <td className="max-w-56 whitespace-pre-wrap px-4 py-3 text-gray-600 dark:text-gray-300">
                    {request.message || request.priceSnapshot?.name || "—"}
                  </td>
                  <td className="px-4 py-3">{new Date(request.createdAt).toLocaleString()}</td>
                  <td className="px-4 py-3 capitalize">{request.status}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <select
                        aria-label={`New status for ${request.customerName}`}
                        className={inputClass}
                        value={statusById[request._id] ?? ""}
                        onChange={(event) => setStatusById((current) => ({
                          ...current,
                          [request._id]: event.target.value as Exclude<BookingRequestStatus, "pending"> | "",
                        }))}
                      >
                        <option value="">Choose…</option>
                        {STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
                      </select>
                      <button
                        type="button"
                        disabled={!statusById[request._id] || updatingId === request._id}
                        className="rounded-lg bg-brand-500 px-3 py-2 text-xs font-medium text-white disabled:opacity-50"
                        onClick={() => void updateStatus(request)}
                      >
                        {updatingId === request._id ? "Saving…" : "Save"}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}
