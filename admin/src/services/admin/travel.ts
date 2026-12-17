import { apiRequest } from "@/lib/api-client";
import { TRAVEL_SERVICES, type TravelService } from "@/lib/travel-services";

export { TRAVEL_SERVICES };
export type { TravelService };

export type TravelOfferInput = {
  slug: string;
  name: string;
  summary: string;
  price: number;
  currency: string;
  priceUnit: string;
  imageUrl?: string;
  attributes: Record<string, unknown>;
  active: boolean;
};

export type TravelOffer = TravelOfferInput & {
  _id: string;
  service: TravelService;
  createdAt: string;
  updatedAt: string;
};

export type BookingRequestStatus =
  "pending" | "contacted" | "accepted" | "declined" | "cancelled";
export type TravelBookingRequest = {
  _id: string;
  service: TravelService;
  offerId?: string;
  customerName: string;
  email: string;
  phone: string;
  message?: string;
  travelDetails: Record<string, string>;
  priceSnapshot?: {
    name: string;
    amount: number;
    currency: string;
    unit: string;
  };
  status: BookingRequestStatus;
  payableAmount?: number;
  payableCurrency?: string;
  paymentStatus?: "unpaid" | "paid";
  createdAt: string;
};

type ListResponse<T> = {
  ok: true;
  data: {
    items: T[];
    pagination: { page: number; limit: number; total: number; pages: number };
  };
};

type ItemResponse<T> = { ok: true; data: { item: T } };

export async function listTravelCatalog(
  service: TravelService,
): Promise<TravelOffer[]> {
  const items: TravelOffer[] = [];
  let page = 1;
  let pages = 1;
  while (page <= pages) {
    const response = await apiRequest<ListResponse<TravelOffer>>(
      `/admin/catalog/${service}?page=${page}&limit=100`,
    );
    items.push(...response.data.items);
    pages = response.data.pagination.pages;
    page += 1;
  }
  return items;
}

export async function saveTravelOffer(
  service: TravelService,
  input: TravelOfferInput,
  id?: string,
): Promise<TravelOffer> {
  const response = await apiRequest<ItemResponse<TravelOffer>>(
    `/admin/catalog/${service}${id ? `/${encodeURIComponent(id)}` : ""}`,
    {
      method: id ? "PATCH" : "POST",
      body: JSON.stringify(input),
    },
  );
  return response.data.item;
}

export async function deactivateTravelOffer(
  service: TravelService,
  id: string,
): Promise<void> {
  await apiRequest(`/admin/catalog/${service}/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}

export async function listTravelBookingRequests(): Promise<
  TravelBookingRequest[]
> {
  const response = await apiRequest<ListResponse<TravelBookingRequest>>(
    "/admin/booking-requests?page=1&limit=100",
  );
  return response.data.items;
}

export async function updateTravelBookingRequest(
  id: string,
  input: {
    status: Exclude<BookingRequestStatus, "pending">;
    payableAmount?: number;
    payableCurrency?: string;
  },
): Promise<TravelBookingRequest> {
  const response = await apiRequest<ItemResponse<TravelBookingRequest>>(
    `/admin/booking-requests/${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      body: JSON.stringify(input),
    },
  );
  return response.data.item;
}
