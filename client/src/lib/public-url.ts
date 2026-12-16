export function isSafePublicUrl(value: string): boolean {
  const url = value.trim();
  return (
    (url.startsWith("/") && !url.startsWith("//")) ||
    url.startsWith("#") ||
    /^(https?:|mailto:|tel:)/i.test(url)
  );
}
