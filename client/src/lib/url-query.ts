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
  "/get-a-quote": ["from", "to", "destination"],
  "/cheap-holiday-deals": ["q"],
  "/visa-assistance-services": ["destination"],
};

const CANONICAL_PATHS: Record<string, string> = {
  "/form-page": "/contact-us",
  "/hotel-booking": "/cheap-hotel-deals",
  "/hotels": "/cheap-hotel-deals",
};

const CANONICAL_QUERY_KEYS: Record<string, string[]> = {
  "/contact-us": ["service", "destination"],
};

export function normalizeParameterLink(href: string): string {
  const isRelative = href.startsWith("/") && !href.startsWith("//");
  const isSiteUrl = /^https?:\/\/(?:www\.)?airfaretravelinfo\.com(?:\/|$)/i.test(href);
  if (!isRelative && !isSiteUrl) return href;

  const baseUrl = "https://airfaretravelinfo.local";
  const url = new URL(href, baseUrl);
  let changed = false;
  const canonicalPath = CANONICAL_PATHS[url.pathname];
  if (canonicalPath) {
    if (url.pathname === "/form-page") {
      url.searchParams.delete("service");
      url.searchParams.delete("destination");
      url.hash = "";
    }
    url.pathname = canonicalPath;
    changed = true;
  }

  const keysToRemove = CANONICAL_QUERY_KEYS[url.pathname];
  if (keysToRemove?.some((key) => url.searchParams.has(key))) {
    for (const key of keysToRemove) url.searchParams.delete(key);
    changed = true;
  }

  const fragmentKeys = FRAGMENT_QUERY_KEYS[url.pathname];
  if (fragmentKeys) {
    const fragment = new URLSearchParams(url.hash.slice(1));
    let fragmentChanged = false;
    for (const key of fragmentKeys) {
      const value = url.searchParams.get(key);
      if (value !== null) {
        fragment.set(key, encodeQueryValue(decodeQueryValue(value)));
        url.searchParams.delete(key);
        fragmentChanged = true;
      }
    }
    if (fragmentChanged) {
      url.hash = fragment.toString();
      changed = true;
    }
  }
  if (!changed) return href;

  const normalized = `${url.pathname}${url.search}${url.hash}`;
  return isRelative ? normalized : `${url.origin}${normalized}`;
}
