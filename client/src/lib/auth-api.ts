import { apiRequest } from "./api-client";

export type AccountUser = {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: "customer" | "admin";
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
}): Promise<AccountUser> {
  const response = await apiRequest<{ ok: true; data: { user: AccountUser } }>("/auth/me", {
    method: "PUT",
    body: JSON.stringify(input),
  });
  return response.data.user;
}

export async function changeAccountPassword(currentPassword: string, newPassword: string): Promise<void> {
  await apiRequest("/auth/password/change", {
    method: "PUT",
    body: JSON.stringify({ currentPassword, newPassword }),
  });
}
