import { CONFIG } from "./config";
import { SITE } from "./data";

export type EnquiryPayload = {
  type: string;
  subject: string;
  fields: Record<string, string>;
  sourcePage?: string;
};

export type SubmitResult =
  | { status: "sent" }
  | { status: "unconfigured" }
  | { status: "error"; message: string };

/** Single place that talks to the backend. Never fakes success. */
export async function submitEnquiry(payload: EnquiryPayload): Promise<SubmitResult> {
  if (!CONFIG.enquiryEndpoint) return { status: "unconfigured" };

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), CONFIG.requestTimeoutMs);
  try {
    const res = await fetch(CONFIG.enquiryEndpoint, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...payload, sourcePage: typeof window !== "undefined" ? window.location.pathname : undefined }),
      signal: controller.signal,
    });
    if (res.status === 503) return { status: "unconfigured" };
    if (res.status === 429) return { status: "error", message: "Too many requests. Please wait a minute and try again." };
    if (!res.ok) return { status: "error", message: `The server responded with an error (${res.status}).` };
    return { status: "sent" };
  } catch (err) {
    const aborted = err instanceof DOMException && err.name === "AbortError";
    return {
      status: "error",
      message: aborted ? "The request timed out. Please try again." : "Network error. Please check your connection and try again.",
    };
  } finally {
    clearTimeout(timer);
  }
}

export function enquiryMailto(subject: string, fields: Record<string, string>): string {
  const body = Object.entries(fields)
    .filter(([, v]) => v)
    .map(([k, v]) => `${k}: ${v}`)
    .join("\n");
  return `mailto:${SITE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
