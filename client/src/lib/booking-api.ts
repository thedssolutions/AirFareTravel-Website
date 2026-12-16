import { apiRequest } from "./api-client";
import type { CatalogService, TravelOffer } from "./catalog-api";

export async function createBookingRequest(input: {
  service: CatalogService;
  offerId?: string;
  customerName: string;
  email: string;
  phone: string;
  message?: string;
  travelDetails: Record<string, string>;
}): Promise<{ id: string; status: string; message: string }> {
  const response = await apiRequest<{
    ok: true;
    data: { id: string; status: string; message: string };
  }>("/booking-requests", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return response.data;
}

export function offerSummary(offer: TravelOffer): string {
  if (offer.price <= 0) return "Price on request";
  return `${offer.currency} ${offer.price.toLocaleString()} ${offer.priceUnit.replaceAll("_", " ")}`;
}
