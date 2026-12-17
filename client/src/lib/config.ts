// Central site configuration. Environment-specific endpoints and contact
// channels are configured here.
const configuredApiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL?.trim();

if (!configuredApiBaseUrl) {
  throw new Error("NEXT_PUBLIC_API_BASE_URL must be set in the client environment.");
}

const apiBaseUrl = configuredApiBaseUrl.replace(/\/+$/, "");

export const CONFIG = {
  apiBaseUrl,
  enquiryEndpoint: `${apiBaseUrl}/enquiries`,
  whatsappNumber: (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "").replace(/\D/g, ""),
  requestTimeoutMs: 15000,
};

export function whatsappLink(text = "Hello Airfare Travel, I would like help with a travel enquiry."): string | null {
  if (!CONFIG.whatsappNumber) return null;
  return `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(text)}`;
}
