"use client";

import { useCallback } from "react";
import EmptyState from "@/components/main/shared/empty-state";
import StatusBadge from "@/components/main/shared/status-badge";
import { Table, TableBody, TableCell, TableHeader, TableRow } from "@/components/ui/table";
import { useAsyncResource } from "@/hooks/use-async-resource";
import { Link } from "@/i18n/navigation";
import { MANAGED_PAGE_DEFINITIONS } from "@/lib/domain/page-registry";
import type { ManagedPage } from "@/lib/domain/types";
import { listPages } from "@/services/admin/cms";

export default function PageList() {
  const loader = useCallback(() => listPages(), []);
  const { data, loading } = useAsyncResource(loader);
  const pages: ManagedPage[] = data ?? [];

  const groups = ["Travel", "Company", "Help center"] as const;

  return (
    <div className="space-y-6">
      {loading && pages.length === 0 && <p className="text-sm text-gray-500">Loading pages…</p>}
      {groups.map((group) => {
        const definitions = MANAGED_PAGE_DEFINITIONS.filter((d) => d.group === group);
        return (
          <div key={group} className="overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/3">
            <h3 className="border-b border-gray-100 px-6 py-4 text-base font-medium text-gray-800 dark:border-gray-800 dark:text-white/90">{group}</h3>
            {definitions.length === 0 ? (
              <EmptyState title="No pages in this group" />
            ) : (
              <div className="max-w-full overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      {["Page", "URL slug", "Status", "Last updated", ""].map((heading) => (
                        <TableCell key={heading || "actions"} isHeader className="px-6 py-3 text-start text-xs font-medium text-gray-500">
                          {heading}
                        </TableCell>
                      ))}
                    </TableRow>
                  </TableHeader>
                  <TableBody className="divide-y divide-gray-100 dark:divide-gray-800">
                    {definitions.map((definition) => {
                      const page = pages.find((p) => p.key === definition.key);
                      return (
                        <TableRow key={definition.key}>
                          <TableCell className="px-6 py-3 text-sm font-medium text-gray-800 dark:text-white/90">{definition.title}</TableCell>
                          <TableCell className="px-6 py-3 text-sm text-gray-500">/{page?.slug ?? definition.defaultSlug}</TableCell>
                          <TableCell className="px-6 py-3">{page && <StatusBadge value={page.status} />}</TableCell>
                          <TableCell className="px-6 py-3 text-sm text-gray-500">
                            {page?.updatedAt ? new Date(page.updatedAt).toLocaleDateString("en-IN") : "—"}
                          </TableCell>
                          <TableCell className="px-6 py-3 text-end">
                            <Link href={`/pages/${definition.key}`} className="text-sm font-medium text-brand-500 hover:underline">
                              Edit
                            </Link>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
