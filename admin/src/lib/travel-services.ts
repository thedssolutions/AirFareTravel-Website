export const TRAVEL_SERVICES = [
  "flights",
  "hotels",
  "buses",
  "cabs",
  "cruises",
  "holidays",
] as const;

export type TravelService = (typeof TRAVEL_SERVICES)[number];
