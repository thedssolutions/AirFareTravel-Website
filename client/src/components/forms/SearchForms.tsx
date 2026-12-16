"use client";

import { BUS_ROUTES, CAB_CATEGORIES, CRUISE_DESTINATIONS, CRUISE_LINES, HOTEL_DESTINATIONS, INDIAN_CITIES } from "@/lib/content";
import SearchForm, { type SearchConfig } from "./SearchForm";

const hotelConfig: SearchConfig = {
  type: "hotel-search",
  title: "Hotel search",
  submitLabel: "Search Hotels",
  columns: "sm:grid-cols-2 lg:grid-cols-6",
  fields: [
    { name: "destination", label: "Destination", required: true, placeholder: "City or country", suggestions: HOTEL_DESTINATIONS.map((d) => `${d.name}, ${d.country}`) },
    { name: "checkIn", label: "Check-in", kind: "date", required: true },
    { name: "checkOut", label: "Check-out", kind: "date", required: true, notBefore: "checkIn" },
    { name: "rooms", label: "Rooms", kind: "number", required: true, min: 1, max: 9, defaultValue: "1" },
    { name: "adults", label: "Adults", kind: "number", required: true, min: 1, max: 20, defaultValue: "2" },
    { name: "children", label: "Children", kind: "number", min: 0, max: 10, defaultValue: "0" },
  ],
};

const cruiseConfig: SearchConfig = {
  type: "cruise-search",
  title: "Cruise search",
  submitLabel: "Search Cruises",
  fields: [
    { name: "destination", label: "Destination", kind: "select", required: true, options: CRUISE_DESTINATIONS.map((d) => d.name) },
    { name: "departure", label: "Preferred travel date", kind: "date", required: true },
    { name: "duration", label: "Duration", kind: "select", options: ["Up to 3 nights", "4–7 nights", "8–14 nights", "15+ nights"] },
    { name: "cruiseLine", label: "Cruise line", kind: "select", options: CRUISE_LINES },
  ],
};

const busConfig: SearchConfig = {
  type: "bus-search",
  title: "Bus search",
  submitLabel: "Search Buses",
  fields: [
    { name: "from", label: "From", required: true, placeholder: "Source city", suggestions: INDIAN_CITIES },
    { name: "to", label: "To", required: true, placeholder: "Destination city", suggestions: INDIAN_CITIES, differsFrom: "from" },
    { name: "date", label: "Journey date", kind: "date", required: true },
    { name: "passengers", label: "Passengers", kind: "number", required: true, min: 1, max: 20, defaultValue: "1" },
  ],
};

const cabConfig: SearchConfig = {
  type: "cab-search",
  title: "Cab request",
  submitLabel: "Get Cab Quote",
  columns: "sm:grid-cols-2 lg:grid-cols-3",
  fields: [
    { name: "service", label: "Service", kind: "select", required: true, options: ["Airport transfer", "Outstation", "Local hire", "Sightseeing"] },
    { name: "pickup", label: "Pick-up location", required: true, placeholder: "Address, city or airport" },
    { name: "drop", label: "Drop location", placeholder: "Address, city or airport" },
    { name: "date", label: "Date", kind: "date", required: true },
    { name: "time", label: "Pick-up time", placeholder: "e.g. 10:30 AM" },
    { name: "vehicle", label: "Vehicle", kind: "select", options: CAB_CATEGORIES.map((c) => c.name) },
  ],
};

export const HotelSearchForm = () => <SearchForm config={hotelConfig} />;
export const CruiseSearchForm = () => <SearchForm config={cruiseConfig} />;
export const BusSearchForm = () => <SearchForm config={busConfig} />;
export const CabSearchForm = () => <SearchForm config={cabConfig} />;
