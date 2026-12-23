const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME?.trim();

export function cloudinaryPublicImageUrl(source: string): string {
  const match = source.match(/^\/([^/]+\.(?:avif|gif|jpe?g|png|svg|webp))$/i);
  if (!match) return source;
  if (!cloudName) {
    throw new Error("NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME is required to serve public images from Cloudinary.");
  }

  let filename = match[1];
  try {
    filename = decodeURIComponent(filename);
  } catch {
    filename = match[1];
  }
  const publicId = filename.replace(/\s+/g, "-");
  return `https://res.cloudinary.com/${cloudName}/image/upload/airfare-travel/client/public/${encodeURIComponent(publicId)}`;
}

export function cloudinaryImageUrl(source: string): string {
  if (!cloudName || source.startsWith("https://res.cloudinary.com/")) return source;

  const publicImageUrl = cloudinaryPublicImageUrl(source);
  if (publicImageUrl !== source) return publicImageUrl;

  try {
    const url = new URL(source);
    if (!/^https?:$/.test(url.protocol)) return source;
    const extension = url.pathname.match(/\.[a-z\d]{2,5}$/i)?.[0];
    if (!extension) return source;
    const publicId = `${url.hostname.replace(/\./g, "-")}${url.pathname.slice(0, -extension.length)}`;
    return `https://res.cloudinary.com/${cloudName}/image/upload/airfare-travel/legacy/${publicId}${extension}`;
  } catch {
    return source;
  }
}
