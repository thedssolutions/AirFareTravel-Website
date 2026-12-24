"use client";

import { useCallback, useEffect } from "react";
import { Link } from "@/i18n/navigation";
import { useAsyncResource } from "@/hooks/use-async-resource";
import { getDashboardMetrics } from "@/services/admin/operations";

function MetricCard({ label, value, href }: { label: string; value: number; href: string }) {
  return (
    <Link href={href} className="rounded-2xl border border-gray-200 bg-white p-5 transition hover:border-brand-300 dark:border-gray-800 dark:bg-white/3">
      <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>
      <p className="mt-2 text-3xl font-semibold text-gray-900 dark:text-white">{value.toLocaleString()}</p>
      <span className="mt-3 inline-block text-sm text-brand-600 dark:text-brand-400">View details →</span>
    </Link>
  );
}

export default function OperationsDashboard() {
  const loader = useCallback(() => getDashboardMetrics(), []);
  const resource = useAsyncResource(loader);
  const metrics = resource.data;

  useEffect(() => {
    const interval = window.setInterval(() => resource.reload(), 30_000);
    return () => window.clearInterval(interval);
  }, [resource.reload]);

  if (resource.loading && !metrics) return <p className="text-sm text-gray-500">Loading live dashboard…</p>;
  if (resource.error) {
    return <p role="alert" className="rounded-lg bg-red-50 p-4 text-sm text-red-700 dark:bg-red-950/30 dark:text-red-300">{resource.error.message}</p>;
  }
  if (!metrics) return null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Live operations</h2>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Counts from MongoDB. Booking requests are leads, not confirmed supplier bookings.
          </p>
        </div>
        <button
          type="button"
          onClick={resource.reload}
          disabled={resource.loading}
          className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 transition hover:border-brand-400 hover:text-brand-600 disabled:opacity-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200"
        >
          {resource.loading ? "Refreshing…" : "Refresh live data"}
        </button>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Customer accounts" value={metrics.customers} href="/accounts" />
        <MetricCard label="Enquiries" value={metrics.enquiries.total} href="/enquiries" />
        <MetricCard label="Booking requests" value={metrics.bookingRequests.total} href="/booking-requests" />
        <MetricCard label="Active travel offers" value={Object.values(metrics.activeOffers).reduce((sum, count) => sum + count, 0)} href="/travel-catalog" />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <section className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/3">
          <h3 className="font-semibold text-gray-900 dark:text-white">Enquiry status</h3>
          <dl className="mt-3 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
            {["new", "contacted", "quoted", "closed"].map((status) => (
              <div key={status} className="rounded-lg bg-gray-50 p-3 dark:bg-gray-900">
                <dt className="capitalize text-gray-500">{status}</dt>
                <dd className="mt-1 text-xl font-semibold text-gray-900 dark:text-white">{metrics.enquiries.byStatus[status] ?? 0}</dd>
              </div>
            ))}
          </dl>
        </section>
        <section className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/3">
          <h3 className="font-semibold text-gray-900 dark:text-white">Booking request status</h3>
          <dl className="mt-3 grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
            {["pending", "contacted", "accepted", "declined", "cancelled"].map((status) => (
              <div key={status} className="rounded-lg bg-gray-50 p-3 dark:bg-gray-900">
                <dt className="capitalize text-gray-500">{status}</dt>
                <dd className="mt-1 text-xl font-semibold text-gray-900 dark:text-white">{metrics.bookingRequests.byStatus[status] ?? 0}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
      <section className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/3">
        <h3 className="font-semibold text-gray-900 dark:text-white">Website content</h3>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Header, footer, homepage, ads, SEO and managed pages published from Admin CMS.
        </p>
        <dl className="mt-3 grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
          <div className="rounded-lg bg-gray-50 p-3 dark:bg-gray-900">
            <dt className="text-gray-500">Saved content</dt>
            <dd className="mt-1 text-xl font-semibold text-gray-900 dark:text-white">{metrics.cms?.total ?? 0}</dd>
          </div>
          <div className="rounded-lg bg-gray-50 p-3 dark:bg-gray-900">
            <dt className="text-gray-500">Published</dt>
            <dd className="mt-1 text-xl font-semibold text-gray-900 dark:text-white">{metrics.cms?.byStatus?.PUBLISHED ?? 0}</dd>
          </div>
          <div className="rounded-lg bg-gray-50 p-3 dark:bg-gray-900">
            <dt className="text-gray-500">Draft</dt>
            <dd className="mt-1 text-xl font-semibold text-gray-900 dark:text-white">{metrics.cms?.byStatus?.DRAFT ?? 0}</dd>
          </div>
        </dl>
      </section>
      <p className="text-xs text-gray-500">Updated {new Date(metrics.generatedAt).toLocaleString()}</p>
    </div>
  );
}
