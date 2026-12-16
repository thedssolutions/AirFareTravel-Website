"use client";

import { useCallback } from "react";
import EmptyState from "@/components/main/shared/empty-state";
import { useAsyncResource } from "@/hooks/use-async-resource";
import { listRevisions } from "@/services/admin/cms";

export default function RevisionHistory({ pageKey }: { pageKey: string }) {
  const loader = useCallback(() => listRevisions(pageKey), [pageKey]);
  const { data, loading } = useAsyncResource(loader);

  if (loading && !data) return <p className="text-sm text-gray-500">Loading history…</p>;
  if (!data || data.length === 0) return <EmptyState title="No versions yet" description="Each save or publish will appear here." />;

  return (
    <ol className="space-y-3">
      {data.map((revision) => (
        <li key={revision.id} className="flex flex-wrap justify-between gap-2 rounded-xl border border-gray-200 p-4 text-sm dark:border-gray-800">
          <span className="text-gray-800 dark:text-white/90">{revision.summary}</span>
          <span className="text-gray-500">
            {revision.createdBy} · {new Date(revision.createdAt).toLocaleString("en-IN")}
          </span>
        </li>
      ))}
    </ol>
  );
}
