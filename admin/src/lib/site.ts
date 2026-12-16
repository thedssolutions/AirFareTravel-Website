/** Public customer website used for preview links. */
export const PUBLIC_SITE_URL = "https://www.airfaretravelinfo.com";

export function publicUrl(path: string): string {
  return `${PUBLIC_SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}
