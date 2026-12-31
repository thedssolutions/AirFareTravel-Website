export function encodeQueryValue(value: string): string {
  return value.trim()
    .replace(/\s*→\s*/g, "-arrow-")
    .replace(/\s*–\s*/g, "-ndash-")
    .replace(/\s*—\s*/g, "-mdash-")
    .replace(/\s+/g, "_");
}

export function decodeQueryValue(value: string | null | undefined): string {
  return (value ?? "")
    .replace(/-arrow-/g, " → ")
    .replace(/-ndash-/g, " – ")
    .replace(/-mdash-/g, " — ")
    .replace(/_/g, " ");
}

export function buildFragmentUrl(path: string, params: Record<string, string | undefined>): string {
  const fragment = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined) fragment.set(key, encodeQueryValue(value));
  }
  const hash = fragment.toString();
  return hash ? `${path}#${hash}` : path;
}

const FRAGMENT_QUERY_KEYS: Record<string, string[]> = {
  "/form-page": ["service", "destination"],
  "/get-a-quote": ["from", "to", "destination"],
  "/cheap-holiday-deals": ["q"],
  "/visa-assistance-services": ["destination"],
};

export function normalizeParameterLink(href: string): string {
  const isRelative = href.startsWith("/") && !href.startsWith("//");
  const isSiteUrl = /^https?:\/\/(?:www\.)?airfaretravelinfo\.com(?:\/|$)/i.test(href);
  if (!isRelative && !isSiteUrl) return href;

  const baseUrl = "https://airfaretravelinfo.local";
  const url = new URL(href, baseUrl);
  if (!FRAGMENT_QUERY_KEYS[url.pathname]) return href;

  const fragment = new URLSearchParams(url.hash.slice(1));
  let changed = false;
  for (const key of FRAGMENT_QUERY_KEYS[url.pathname]) {
    const value = url.searchParams.get(key);
    if (value !== null) {
      fragment.set(key, encodeQueryValue(decodeQueryValue(value)));
      url.searchParams.delete(key);
      changed = true;
    }
  }
  if (!changed) return href;

  url.hash = fragment.toString();
  const normalized = `${url.pathname}${url.search}${url.hash}`;
  return isRelative ? normalized : `${url.origin}${normalized}`;
}
