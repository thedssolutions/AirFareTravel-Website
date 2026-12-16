/** Turns a title into a URL slug: lowercase ASCII words joined by hyphens. */
export function slugify(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/[\s-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/, "");
}

/** Returns `base` when it is free, otherwise `base-2`, `base-3`, … */
export function uniqueSlug(base: string, taken: Iterable<string>, fallback = "post"): string {
  const root = base || fallback;
  const used = new Set(taken);
  if (!used.has(root)) return root;
  let counter = 2;
  while (used.has(`${root}-${counter}`)) counter += 1;
  return `${root}-${counter}`;
}

export function isValidSlug(slug: string): boolean {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug);
}
