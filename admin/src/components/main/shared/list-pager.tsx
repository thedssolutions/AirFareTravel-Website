"use client";

import { Button } from "@/components/ui/button";

interface ListPagerProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export default function ListPager({ page, totalPages, onPageChange }: ListPagerProps) {
  return (
    <div className="mt-4 flex items-center justify-between">
      <p className="text-sm text-gray-500 dark:text-gray-400">
        Page {page} of {totalPages}
      </p>
      <div className="flex gap-2">
        <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
          Previous
        </Button>
        <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => onPageChange(page + 1)}>
          Next
        </Button>
      </div>
    </div>
  );
}
