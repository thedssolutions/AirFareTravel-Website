import { apiRequest } from "./api-client";

export type CatalogService = "flights" | "hotels" | "buses" | "cabs" | "cruises" | "holidays";

export type TravelOffer = {
  _id: string;
  service: CatalogService;
  slug: string;
  name: string;
  summary: string;
  price: number;
  currency: string;
  priceUnit: string;
  imageUrl?: string;
  attributes: Record<string, unknown>;
};

type CatalogResponse = {
  ok: true;
  data: {
    items: TravelOffer[];
    pagination: { page: number; limit: number; total: number; pages: number };
  };
};

export async function searchTravelOffers(
  service: CatalogService,
  filters: Record<string, string | number>,
): Promise<TravelOffer[]> {
  const query = new URLSearchParams({ page: "1", limit: "20" });
  for (const [key, value] of Object.entries(filters)) {
    if (String(value).trim()) query.set(key, String(value));
  }

  const response = await apiRequest<CatalogResponse>(`/${service}/search?${query.toString()}`);
  return response.data.items;
}

export async function listTravelOffers(service: CatalogService): Promise<TravelOffer[]> {
  const response = await apiRequest<CatalogResponse>(`/${service}?page=1&limit=100`);
  return response.data.items;
}
