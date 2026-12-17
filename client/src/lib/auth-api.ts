import { apiRequest } from "./api-client";

export type InsurancePreferences = {
  domesticHotel: boolean;
  domesticFlight: boolean;
  internationalHotel: boolean;
  internationalFlight: boolean;
};

export type AccountUser = {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: "customer" | "admin" | "subadmin";
  avatarUrl?: string | null;
  dateOfBirth?: string | null;
  gender?: "female" | "male" | "non-binary" | "prefer-not-to-say" | null;
  nationality?: string | null;
  passportNumber?: string | null;
  passportExpiryDate?: string | null;
  passportIssuingCountry?: string | null;
  panCardNumber?: string | null;
  preferredSeat?: "no-preference" | "window" | "aisle";
  preferredMeal?: "no-preference" | "vegetarian" | "vegan" | "jain" | "non-vegetarian";
  autoAddInsurance?: boolean;
  insurancePreferences?: InsurancePreferences;
  frequentFlyerDetails?: Array<{ airline: string; membershipNumber: string }>;
};

export type AccountSession = {
  id: string;
  deviceLabel: string;
  createdAt: string;
  lastSeenAt: string;
  isCurrent: boolean;
  isActive: boolean;
  status: "active" | "revoked" | "expired";
};

type SessionResponse = {
  ok: true;
  data: {
    user: AccountUser;
    accessToken: string;
  };
};

export async function registerAccount(input: {
  name: string;
  email: string;
  phone: string;
  password: string;
}): Promise<AccountUser> {
  const response = await apiRequest<SessionResponse>("/auth/register", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return response.data.user;
}

export async function signIn(input: { email: string; password: string }): Promise<AccountUser> {
  const response = await apiRequest<SessionResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return response.data.user;
}

export async function signOut(): Promise<void> {
  await apiRequest("/auth/logout", { method: "POST" });
}

export async function getCurrentAccount(): Promise<AccountUser> {
  const response = await apiRequest<{ ok: true; data: { user: AccountUser } }>("/auth/me");
  return response.data.user;
}

export async function listAccountSessions(): Promise<AccountSession[]> {
  const response = await apiRequest<{ ok: true; data: { sessions: AccountSession[] } }>("/auth/me/sessions");
  return response.data.sessions;
}

export async function revokeAccountSession(id: string): Promise<void> {
  await apiRequest(`/auth/me/sessions/${encodeURIComponent(id)}`, { method: "DELETE" });
}

export async function revokeOtherAccountSessions(): Promise<number> {
  const response = await apiRequest<{ ok: true; data: { revokedCount: number } }>("/auth/me/sessions/revoke-others", {
    method: "POST",
  });
  return response.data.revokedCount;
}

export async function requestPasswordReset(email: string): Promise<void> {
  await apiRequest("/auth/password/forgot", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
}

export async function resetPassword(token: string, password: string): Promise<void> {
  await apiRequest("/auth/password/reset", {
    method: "POST",
    body: JSON.stringify({ token, password }),
  });
}

export async function updateAccountProfile(input: {
  name: string;
  email: string;
  phone: string;
  dateOfBirth?: string | null;
  gender?: "female" | "male" | "non-binary" | "prefer-not-to-say" | null;
  nationality?: string | null;
  passportNumber?: string | null;
  passportExpiryDate?: string | null;
  passportIssuingCountry?: string | null;
  panCardNumber?: string | null;
  preferredSeat?: "no-preference" | "window" | "aisle" | null;
  preferredMeal?: "no-preference" | "vegetarian" | "vegan" | "jain" | "non-vegetarian" | null;
  autoAddInsurance?: boolean;
  insurancePreferences?: InsurancePreferences;
  frequentFlyerDetails?: Array<{ airline: string; membershipNumber: string }>;
}): Promise<AccountUser> {
  const response = await apiRequest<{ ok: true; data: { user: AccountUser } }>("/auth/me", {
    method: "PUT",
    body: JSON.stringify(input),
  });
  return response.data.user;
}

export async function uploadAccountAvatar(file: File): Promise<AccountUser> {
  const response = await apiRequest<{ ok: true; data: { user: AccountUser } }>("/auth/me/avatar", {
    method: "POST",
    headers: { "Content-Type": file.type },
    body: file,
  });
  return response.data.user;
}

export async function deleteAccountAvatar(): Promise<AccountUser> {
  const response = await apiRequest<{ ok: true; data: { user: AccountUser } }>("/auth/me/avatar", {
    method: "DELETE",
  });
  return response.data.user;
}

export async function changeAccountPassword(currentPassword: string, newPassword: string): Promise<void> {
  await apiRequest("/auth/password/change", {
    method: "PUT",
    body: JSON.stringify({ currentPassword, newPassword }),
  });
}
