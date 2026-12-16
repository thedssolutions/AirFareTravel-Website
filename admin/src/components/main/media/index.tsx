"use client";

import { useCallback, useState } from "react";
import ConfirmDialog from "@/components/main/shared/confirm-dialog";
import EmptyState from "@/components/main/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { FileInput } from "@/components/ui/file-input";
import { Input } from "@/components/ui/input";
import { useAsyncResource } from "@/hooks/use-async-resource";
import type { MediaAsset } from "@/lib/domain/types";
import { deleteMedia, listMedia, uploadMedia } from "@/services/admin/cms";
import Image from "next/image";

const PAGE_SIZE = 24;

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function MediaLibrary() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [uploading, setUploading] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<MediaAsset | null>(null);
  const [message, setMessage] = useState<{ text: string; error: boolean } | null>(null);

  const loader = useCallback(() => listMedia({ page, pageSize: PAGE_SIZE, search }), [page, search]);
  const { data, loading, reload } = useAsyncResource(loader);
  const assets = data?.items ?? [];
  const totalPages = Math.max(1, Math.ceil((data?.total ?? 0) / PAGE_SIZE));

  const upload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    setMessage(null);
    try {
      for (const file of Array.from(files)) {
        await uploadMedia(file);
      }
      setMessage({ text: `${files.length} image(s) uploaded.`, error: false });
      reload();
    } catch (reason) {
      setMessage({
        text: reason instanceof Error ? reason.message : "Could not upload the selected image.",
        error: true,
      });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 rounded-2xl border border-gray-200 bg-white p-6 md:grid-cols-[1fr_1fr] dark:border-gray-800 dark:bg-white/3">
        <Field>
          <FieldLabel>Search files</FieldLabel>
          <Input
            placeholder="Search by file name"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </Field>
        <Field>
          <FieldLabel>Upload images</FieldLabel>
          <FileInput multiple accept="image/jpeg,image/png,image/webp,image/gif" disabled={uploading} onChange={(e) => upload(e.target.files)} />
          <FieldDescription>JPG, PNG, WebP or GIF; maximum 8 MB per image. Uploaded to Cloudinary.</FieldDescription>
        </Field>
      </div>

      {message && <p role={message.error ? "alert" : "status"} className={`text-sm ${message.error ? "text-red-600" : "text-green-600"}`}>{message.text}</p>}

      {loading && assets.length === 0 ? (
        <p className="text-sm text-gray-500">Loading media…</p>
      ) : assets.length === 0 ? (
        <EmptyState title="No files yet" description="Upload an image to start the library." />
      ) : (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4 xl:grid-cols-6">
          {assets.map((asset) => (
            <div key={asset.id} className="flex flex-col gap-2 rounded-xl border border-gray-200 bg-white p-3 dark:border-gray-800 dark:bg-white/3">
              <div className="relative aspect-square overflow-hidden rounded-lg bg-gray-100 dark:bg-gray-800">
                <Image src={asset.url} alt={asset.name} fill unoptimized className="object-cover" />
              </div>
              <p className="truncate text-sm font-medium text-gray-800 dark:text-white/90" title={asset.name}>
                {asset.name}
              </p>
              <p className="text-xs text-gray-500">{formatSize(asset.sizeBytes)}</p>
              <div className="flex justify-between">
                <Button variant="ghost" size="xs" onClick={() => navigator.clipboard?.writeText(asset.url)}>
                  Copy URL
                </Button>
                <Button variant="ghost" size="xs" className="text-red-500" onClick={() => setDeleteTarget(asset)}>
                  Delete
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">
          Page {page} of {totalPages}
        </p>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
            Previous
          </Button>
          <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
            Next
          </Button>
        </div>
      </div>

      <ConfirmDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete this file?"
        description={`"${deleteTarget?.name ?? ""}" will be removed from the library.`}
        confirmLabel="Delete file"
        onConfirm={async () => {
          if (deleteTarget) await deleteMedia(deleteTarget.id);
          setDeleteTarget(null);
          reload();
        }}
      />
    </div>
  );
}
