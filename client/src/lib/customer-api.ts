import { apiRequest } from "./api-client";

export type CoTraveller = {
  id: string;
  fullName: string;
  dateOfBirth: string | null;
  gender: "female" | "male" | "non-binary" | "prefer-not-to-say" | null;
  relationship: "spouse" | "child" | "parent" | "friend" | "other";
  nationality: string | null;
  createdAt: string;
};

export type CoTravellerInput = Omit<CoTraveller, "id" | "createdAt">;

export type WishlistItem = {
  id: string;
  category: "flight" | "hotel" | "holiday" | "other";
  title: string;
  destination: string;
  travelDate: string | null;
  notes: string;
  createdAt: string;
};

export type WishlistItemInput = Omit<WishlistItem, "id" | "createdAt">;

export type MyBookingRequest = {
  id: string;
  service: string;
  status: "pending" | "contacted" | "accepted" | "declined" | "cancelled";
  travelDetails: Record<string, string>;
  priceSnapshot?: {
    name: string;
    amount: number;
    currency: string;
    unit: string;
  };
  createdAt: string;
};

type ItemsResponse<T> = { ok: true; data: { items: T[] } };
type ItemResponse<T> = { ok: true; data: { item: T } };

export async function listCoTravellers(): Promise<CoTraveller[]> {
  const response = await apiRequest<ItemsResponse<CoTraveller>>("/auth/me/travellers");
  return response.data.items;
}

export async function createCoTraveller(input: CoTravellerInput): Promise<CoTraveller> {
  const response = await apiRequest<ItemResponse<CoTraveller>>("/auth/me/travellers", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return response.data.item;
}

export async function updateCoTraveller(id: string, input: CoTravellerInput): Promise<CoTraveller> {
  const response = await apiRequest<ItemResponse<CoTraveller>>(`/auth/me/travellers/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: JSON.stringify(input),
  });
  return response.data.item;
}

export async function removeCoTraveller(id: string): Promise<void> {
  await apiRequest(`/auth/me/travellers/${encodeURIComponent(id)}`, { method: "DELETE" });
}

export async function listWishlistItems(): Promise<WishlistItem[]> {
  const response = await apiRequest<ItemsResponse<WishlistItem>>("/wishlist");
  return response.data.items;
}

export async function addWishlistItem(input: WishlistItemInput): Promise<WishlistItem> {
  const response = await apiRequest<ItemResponse<WishlistItem>>("/wishlist", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return response.data.item;
}

export async function removeWishlistItem(id: string): Promise<void> {
  await apiRequest(`/wishlist/${encodeURIComponent(id)}`, { method: "DELETE" });
}

export async function listMyBookingRequests(): Promise<MyBookingRequest[]> {
  const response = await apiRequest<ItemsResponse<MyBookingRequest>>("/booking-requests/mine");
  return response.data.items;
}
