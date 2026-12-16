const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME?.trim();

export function cloudinaryImageUrl(source: string): string {
  if (!cloudName || source.startsWith("https://res.cloudinary.com/")) return source;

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
