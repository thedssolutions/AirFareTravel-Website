// Central site configuration. Environment-specific endpoints and contact
// channels are configured here.
const apiBaseUrl = (
  process.env.NEXT_PUBLIC_API_BASE_URL?.trim() || "https://airfaretravel-website-1.onrender.com/api/v1"
).replace(/\/+$/, "");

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
