"use client";

import { useCallback, useEffect, useState } from "react";
import {
  listAdminPayments,
  type AdminPayment,
  type AdminPaymentGateway,
  type AdminPaymentStatus,
  type AdminPaymentsPage,
} from "@/services/admin/payments";

const gateways: AdminPaymentGateway[] = ["paypal", "cashfree", "ccavenue", "sabpaisa"];
const statuses: AdminPaymentStatus[] = ["paid", "pending", "failed"];
const inputClass = "rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900";
const statusClass: Record<AdminPaymentStatus, string> = {
  paid: "bg-green-50 text-green-700 dark:bg-green-950/30 dark:text-green-300",
  pending: "bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-300",
  failed: "bg-red-50 text-red-700 dark:bg-red-950/30 dark:text-red-300",
};

function formatAmount(amount: number, currency: string): string {
  try {
    return new Intl.NumberFormat(undefined, { style: "currency", currency }).format(amount);
  } catch {
    return `${currency} ${amount.toLocaleString()}`;
  }
}

function readableGateway(gateway: AdminPaymentGateway): string {
  if (gateway === "ccavenue") return "CCAvenue";
  if (gateway === "sabpaisa") return "SabPaisa";
  return gateway === "paypal" ? "PayPal" : "Cashfree";
}

function PaymentRow({ payment }: { payment: AdminPayment }) {
  const referenceId = payment.sourceId || payment.id;

  return (
    <tr className="align-top">
      <td className="px-4 py-3">
        <p className="font-medium text-gray-900 dark:text-white">{payment.customerName}</p>
        {payment.customerEmail && <p className="text-xs text-gray-500">{payment.customerEmail}</p>}
      </td>
      <td className="px-4 py-3">
        <p className="font-medium text-gray-900 dark:text-white">{referenceId.slice(-6).toUpperCase()}</p>
        <p className="text-xs capitalize text-gray-500">{payment.sourceType === "guest" ? "Direct guest payment" : `${payment.sourceType} · ${payment.subject || payment.service}`}</p>
      </td>
      <td className="px-4 py-3 font-medium text-gray-800 dark:text-gray-200">{readableGateway(payment.gateway)}</td>
      <td className="px-4 py-3">
        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${statusClass[payment.status]}`}>
          {payment.status}
        </span>
      </td>
      <td className="px-4 py-3 font-semibold text-gray-900 dark:text-white">{formatAmount(payment.amount, payment.currency)}</td>
      <td className="px-4 py-3 text-gray-600 dark:text-gray-300">{new Date(payment.createdAt).toLocaleString()}</td>
    </tr>
  );
}

export default function AdminPayments() {
  const [data, setData] = useState<AdminPaymentsPage | null>(null);
  const [status, setStatus] = useState<AdminPaymentStatus | "">("");
  const [gateway, setGateway] = useState<AdminPaymentGateway | "">("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const reload = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setData(await listAdminPayments({
        page,
        limit: 50,
        status: status || undefined,
        gateway: gateway || undefined,
      }));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not load payment records.");
    } finally {
      setLoading(false);
    }
  }, [gateway, page, status]);

  useEffect(() => {
    void reload();
  }, [reload]);

  const summary = data?.summary ?? { total: 0, paid: 0, pending: 0, failed: 0, paidTotals: [] };
  const metrics = [
    { label: "All payments", value: summary.total, color: "text-gray-900 dark:text-white" },
    { label: "Paid", value: summary.paid, color: "text-green-700 dark:text-green-300" },
    { label: "Pending", value: summary.pending, color: "text-amber-700 dark:text-amber-300" },
    { label: "Failed", value: summary.failed, color: "text-red-700 dark:text-red-300" },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Payment transactions</h2>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Review payment attempts from PayPal, Cashfree, CCAvenue and SabPaisa.
        </p>
      </div>

      {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950/30 dark:text-red-300">{error}</p>}

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => (
          <div key={metric.label} className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-white/3">
            <p className="text-sm text-gray-500 dark:text-gray-400">{metric.label}</p>
            <p className={`mt-2 text-2xl font-semibold ${metric.color}`}>{metric.value.toLocaleString()}</p>
          </div>
        ))}
      </section>

      <section className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-white/3">
        <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Successful payment totals</p>
        {summary.paidTotals.length === 0 ? (
          <p className="mt-1 text-sm text-gray-500">No successful payments yet.</p>
        ) : (
          <div className="mt-2 flex flex-wrap gap-2">
            {summary.paidTotals.map(({ currency, amount }) => (
              <span key={currency} className="rounded-lg bg-gray-100 px-3 py-1.5 text-sm font-semibold text-gray-800 dark:bg-gray-800 dark:text-gray-200">
                {formatAmount(amount, currency)}
              </span>
            ))}
          </div>
        )}
      </section>

      <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/3">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 p-4 dark:border-gray-800">
          <div>
            <h3 className="font-semibold text-gray-900 dark:text-white">Transaction history</h3>
            <p className="mt-1 text-xs text-gray-500">Totals above include all payment records; filters apply to this table.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <label>
              <span className="sr-only">Filter by payment gateway</span>
              <select
                className={inputClass}
                value={gateway}
                onChange={(event) => {
                  setGateway(event.target.value as AdminPaymentGateway | "");
                  setPage(1);
                }}
              >
                <option value="">All gateways</option>
                {gateways.map((item) => <option key={item} value={item}>{readableGateway(item)}</option>)}
              </select>
            </label>
            <label>
              <span className="sr-only">Filter by payment status</span>
              <select
                className={inputClass}
                value={status}
                onChange={(event) => {
                  setStatus(event.target.value as AdminPaymentStatus | "");
                  setPage(1);
                }}
              >
                <option value="">All statuses</option>
                {statuses.map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
            </label>
            <button type="button" className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800" onClick={() => void reload()}>
              Refresh
            </button>
          </div>
        </div>
        <div className="overflow-x-auto">
          {loading ? (
            <p role="status" className="p-5 text-sm text-gray-500">Loading payments…</p>
          ) : !data?.items.length ? (
            <p className="p-5 text-sm text-gray-500">No payment attempts match these filters.</p>
          ) : (
            <table className="w-full min-w-[900px] text-start text-sm">
              <thead className="bg-gray-50 text-gray-600 dark:bg-gray-900 dark:text-gray-300">
                <tr>
                  <th className="px-4 py-3 text-start font-medium">Customer</th>
                  <th className="px-4 py-3 text-start font-medium">Payment reference</th>
                  <th className="px-4 py-3 text-start font-medium">Gateway</th>
                  <th className="px-4 py-3 text-start font-medium">Status</th>
                  <th className="px-4 py-3 text-start font-medium">Amount</th>
                  <th className="px-4 py-3 text-start font-medium">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
                {data.items.map((payment) => <PaymentRow key={payment.id} payment={payment} />)}
              </tbody>
            </table>
          )}
        </div>
        {data && data.pagination.pages > 1 && (
          <div className="flex items-center justify-between border-t border-gray-200 px-4 py-3 dark:border-gray-800">
            <p className="text-sm text-gray-500">Page {page} of {data.pagination.pages} · {data.pagination.total} records</p>
            <div className="flex gap-2">
              <button type="button" disabled={page <= 1 || loading} onClick={() => setPage((current) => current - 1)} className="rounded-lg border border-gray-300 px-3 py-2 text-sm disabled:opacity-50 dark:border-gray-700">Previous</button>
              <button type="button" disabled={page >= data.pagination.pages || loading} onClick={() => setPage((current) => current + 1)} className="rounded-lg border border-gray-300 px-3 py-2 text-sm disabled:opacity-50 dark:border-gray-700">Next</button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
