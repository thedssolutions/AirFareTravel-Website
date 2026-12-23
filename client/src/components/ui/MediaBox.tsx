"use client";

import { useState } from "react";
import { cloudinaryPublicImageUrl } from "@/lib/cloudinary-images";

/** Shows a real image when one exists; otherwise a theme-coloured placeholder. */
export default function MediaBox({ src, alt, label, icon = "✈️", className = "h-44" }: { src?: string; alt: string; label?: string; icon?: string; className?: string }) {
  const [failedSrc, setFailedSrc] = useState<string>();
  if (src && failedSrc !== src) {
    return (
      <div className={`relative overflow-hidden ${className}`}>
        <img
          src={cloudinaryPublicImageUrl(src)}
          alt={alt}
          loading="lazy"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover"
          onError={() => setFailedSrc(src)}
        />
      </div>
    );
  }
  return (
    <div className={`relative flex items-center justify-center bg-gradient-to-br from-brand to-sky-400 text-white ${className}`} role="img" aria-label={alt}>
      <span className="text-5xl opacity-90" aria-hidden>{icon}</span>
      {label && <span className="absolute bottom-2 left-3 text-xs font-semibold uppercase tracking-wider text-white/90">{label}</span>}
    </div>
  );
}
