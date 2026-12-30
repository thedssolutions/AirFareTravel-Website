"use client";

import Image from "next/image";
import { useState } from "react";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { FileInput } from "@/components/ui/file-input";
import { uploadMedia } from "@/services/admin/cms";

const MAX_IMAGE_SIZE_BYTES = 8 * 1024 * 1024;
const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

interface ImageUploadFieldProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
}

export default function ImageUploadField({ label, value, onChange }: ImageUploadFieldProps) {
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState<{ text: string; error: boolean } | null>(null);

  const upload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;

    setMessage(null);
    if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
      setMessage({ text: "Choose a JPG, PNG, WebP, or GIF image.", error: true });
      return;
    }
    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      setMessage({ text: "Image must be 8 MB or smaller.", error: true });
      return;
    }

    setUploading(true);
    try {
      const asset = await uploadMedia(file);
      onChange(asset.url);
      setMessage({ text: "Uploaded to Cloudinary and added to this page.", error: false });
    } catch (reason) {
      setMessage({
        text: reason instanceof Error ? reason.message : "Could not upload this image.",
        error: true,
      });
    } finally {
      setUploading(false);
    }
  };

  return (
    <Field>
      <FieldLabel>{label}</FieldLabel>
      <FileInput
        accept={ACCEPTED_IMAGE_TYPES.join(",")}
        aria-label={`${label} upload`}
        disabled={uploading}
        onChange={upload}
      />
      <FieldDescription>
        {uploading ? "Uploading image…" : "Select an image (JPG, PNG, WebP or GIF; up to 8 MB). It uploads to Cloudinary and the link is added automatically."}
      </FieldDescription>
      {message && (
        <p role={message.error ? "alert" : "status"} className={`text-xs ${message.error ? "text-red-600" : "text-green-600"}`}>
          {message.text}
        </p>
      )}
      {value && (
        <Image
          src={value}
          alt={`${label} preview`}
          width={480}
          height={240}
          unoptimized
          className="mt-2 max-h-40 w-auto rounded-lg border border-gray-200 object-cover dark:border-gray-800"
        />
      )}
    </Field>
  );
}
