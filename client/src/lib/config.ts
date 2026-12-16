// Central site configuration. Everything environment-specific lives here so no
// component hardcodes endpoints or contact channels.
//
// NEXT_PUBLIC_ENQUIRY_ENDPOINT : Express API endpoint for quote/contact requests.
//                                Local default is the Express API on port 5000.
// NEXT_PUBLIC_WHATSAPP_NUMBER  : digits only incl. country code, e.g. 919888468761.
//                                If empty, WhatsApp buttons are hidden (number not verified).
export const CONFIG = {
  apiBaseUrl: process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000/api/v1",
  enquiryEndpoint: process.env.NEXT_PUBLIC_ENQUIRY_ENDPOINT ||
    `${process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000/api/v1"}/enquiries`,
  whatsappNumber: (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "").replace(/\D/g, ""),
  requestTimeoutMs: 15000,
};

export function whatsappLink(text = "Hello Airfare Travel, I would like help with a travel enquiry."): string | null {
  if (!CONFIG.whatsappNumber) return null;
  return `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(text)}`;
}
