/**
 * Sends an enquiry from the hero form to your backend.
 *
 * The hero form uses the same Express endpoint as the other enquiry forms.
 */
import { CONFIG } from "./config";

export type EnquiryPayload = Record<string, string>;

export async function submitEnquiry(payload: EnquiryPayload): Promise<void> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), CONFIG.requestTimeoutMs);
  try {
    const res = await fetch(CONFIG.enquiryEndpoint, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: payload.service,
        subject: `${payload.service ?? "Travel"} enquiry from ${payload.name ?? "website visitor"}`,
        sourcePage: typeof window !== "undefined" ? window.location.pathname : "/",
        fields: Object.fromEntries(Object.entries(payload).filter(([key]) => key !== "service")),
      }),
      signal: controller.signal,
    });
    if (!res.ok) throw new Error(`Enquiry failed with status ${res.status}`);
  } finally {
    clearTimeout(timeout);
  }
}
