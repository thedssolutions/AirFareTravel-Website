import { CONFIG } from "./config";

type ApiErrorResponse = {
  error?: {
    code?: string;
    message?: string;
  };
};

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
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), CONFIG.requestTimeoutMs);
  try {
    const response = await fetch(`${CONFIG.apiBaseUrl}${path}`, {
      ...init,
      credentials: "include",
      signal: controller.signal,
      headers: {
        "X-Client-Type": "customer",
        ...(init.body ? { "Content-Type": "application/json" } : {}),
        ...init.headers,
      },
    });

    let body: unknown;
    try {
      body = await response.json();
    } catch {
      if (response.ok) throw new ApiError("The server returned an invalid response.", 502);
    }

    if (!response.ok) {
      const error = body as ApiErrorResponse | undefined;
      throw new ApiError(
        error?.error?.message ?? `The server responded with an error (${response.status}).`,
        response.status,
        error?.error?.code,
      );
    }

    if (body === undefined) throw new ApiError("The server returned an empty response.", 502);
    return body as T;
  } finally {
    clearTimeout(timeout);
  }
}
