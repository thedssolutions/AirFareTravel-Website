const configuredApiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL?.trim();

if (!configuredApiBaseUrl) {
  throw new Error("NEXT_PUBLIC_API_BASE_URL must be set in the admin environment.");
}

const API_BASE_URL = configuredApiBaseUrl.replace(/\/+$/, "");

type ValidationDetails = {
  fieldErrors?: Record<string, string[] | undefined>;
  formErrors?: string[];
};

type ApiErrorBody = {
  error?: {
    code?: string;
    message?: string;
    details?: ValidationDetails;
  };
};

function validationDetails(details?: ValidationDetails): string[] {
  if (!details) return [];
  const fieldErrors = Object.entries(details.fieldErrors ?? {})
    .flatMap(([field, messages]) => (messages ?? []).map((message) => `${field}: ${message}`));
  return [...(details.formErrors ?? []), ...fieldErrors];
}

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly code?: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export async function apiRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      cache: "no-store",
      credentials: "include",
      headers: {
        "X-Client-Type": "admin",
        ...(init.body ? { "Content-Type": "application/json" } : {}),
        ...init.headers,
      },
    });
  } catch (error) {
    throw new ApiError(
      error instanceof Error ? error.message : "The API could not be reached.",
      0,
    );
  }

  let body: unknown;
  try {
    body = await response.json();
  } catch {
    if (response.ok) throw new ApiError("The API returned an invalid response.", 502);
  }

  if (!response.ok) {
    const error = body as ApiErrorBody | undefined;
    const message = error?.error?.message ?? `The API responded with an error (${response.status}).`;
    const details = error?.error?.code === "VALIDATION_ERROR"
      ? validationDetails(error.error.details)
      : [];
    throw new ApiError(
      details.length > 0 ? `${message} ${details.join(" ")}` : message,
      response.status,
      error?.error?.code,
    );
  }

  if (body === undefined) throw new ApiError("The API returned an empty response.", 502);
  return body as T;
}

export type AdminPermission =
  | "dashboard"
  | "inventory"
  | "customerAccounts"
  | "enquiries"
  | "bookingRequests"
  | "websiteCms"
  | "userProfile"
  | "subadmins";

export type AdminUser = {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: "admin" | "subadmin" | "customer";
  permissions: AdminPermission[];
};

type SessionResponse = {
  ok: true;
  data: { user: AdminUser };
};

export async function signInAdmin(input: { email: string; password: string }): Promise<AdminUser> {
  const response = await apiRequest<SessionResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return response.data.user;
}

export async function bootstrapAdmin(input: {
  name: string;
  email: string;
  phone: string;
  password: string;
}, setupKey: string): Promise<AdminUser> {
  const response = await apiRequest<SessionResponse>("/auth/bootstrap-admin", {
    method: "POST",
    headers: { "x-admin-setup-key": setupKey },
    body: JSON.stringify(input),
  });
  return response.data.user;
}

export async function getAdminSession(): Promise<AdminUser> {
  const response = await apiRequest<SessionResponse>("/auth/me");
  return response.data.user;
}

export async function signOutAdmin(): Promise<void> {
  await apiRequest("/auth/logout", { method: "POST" });
}

export async function updateAdminProfile(input: {
  name: string;
  email: string;
  phone: string;
}): Promise<AdminUser> {
  const response = await apiRequest<SessionResponse>("/auth/me", {
    method: "PUT",
    body: JSON.stringify(input),
  });
  return response.data.user;
}

export async function changeAdminPassword(
  currentPassword: string,
  newPassword: string,
): Promise<void> {
  await apiRequest("/auth/password/change", {
    method: "PUT",
    body: JSON.stringify({ currentPassword, newPassword }),
  });
}

export type Subadmin = {
  id: string;
  name: string;
  email: string;
  phone: string;
  permissions: AdminPermission[];
  createdAt: string;
  updatedAt: string;
};

export async function listSubadmins(): Promise<Subadmin[]> {
  const response = await apiRequest<{ ok: true; data: { items: Subadmin[] } }>("/admin/subadmins");
  return response.data.items;
}

export async function createSubadmin(input: {
  name: string;
  email: string;
  phone: string;
  password: string;
  permissions: AdminPermission[];
}): Promise<Subadmin> {
  const response = await apiRequest<{ ok: true; data: { item: Subadmin } }>("/admin/subadmins", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return response.data.item;
}

export async function updateSubadmin(id: string, input: {
  name?: string;
  email?: string;
  phone?: string;
  permissions?: AdminPermission[];
}): Promise<Subadmin> {
  const response = await apiRequest<{ ok: true; data: { item: Subadmin } }>(`/admin/subadmins/${id}`, {
    method: "PATCH",
    body: JSON.stringify(input),
  });
  return response.data.item;
}

export async function resetSubadminPassword(id: string, password: string): Promise<void> {
  await apiRequest(`/admin/subadmins/${id}/password`, {
    method: "PUT",
    body: JSON.stringify({ password }),
  });
}

export async function deleteSubadmin(id: string): Promise<void> {
  await apiRequest(`/admin/subadmins/${id}`, { method: "DELETE" });
}
