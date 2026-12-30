const TOKEN_STORAGE_KEY = "edumind_access_token";

export function getApiBaseUrl(): string {
  const url = process.env.NEXT_PUBLIC_API_URL;
  if (!url) {
    throw new Error(
      "NEXT_PUBLIC_API_URL is not configured. Set it in .env.local or deployment environment."
    );
  }
  return url.replace(/\/+$/, "");
}

export function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setStoredToken(token: string): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
}

export function clearStoredToken(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(TOKEN_STORAGE_KEY);
}

export class ApiError extends Error {
  status: number;
  isUnauthorized: boolean;
  isTimeout: boolean;
  isNetworkError: boolean;

  constructor(
    message: string,
    options: {
      status?: number;
      isTimeout?: boolean;
      isNetworkError?: boolean;
    } = {}
  ) {
    super(message);
    this.name = "ApiError";
    this.status = options.status ?? 0;
    this.isUnauthorized = this.status === 401;
    this.isTimeout = Boolean(options.isTimeout);
    this.isNetworkError = Boolean(options.isNetworkError);
  }
}

interface RequestOptions extends RequestInit {
  auth?: boolean;
  timeoutMs?: number;
}

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {}
): Promise<T> {
  const { auth = false, timeoutMs = 20000, headers, ...fetchOptions } = options;
  const baseUrl = getApiBaseUrl();
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;

  const requestHeaders = new Headers(headers);
  if (
    fetchOptions.body &&
    !requestHeaders.has("Content-Type") &&
    !(fetchOptions.body instanceof FormData)
  ) {
    requestHeaders.set("Content-Type", "application/json");
  }

  if (auth) {
    const token = getStoredToken();
    if (!token) {
      throw new ApiError("Your session has expired. Please sign in again.", {
        status: 401,
      });
    }
    requestHeaders.set("Authorization", `Bearer ${token}`);
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(`${baseUrl}${normalizedPath}`, {
      ...fetchOptions,
      headers: requestHeaders,
      signal: controller.signal,
    });

    if (!response.ok) {
      let detail = `Request failed with status ${response.status}.`;
      try {
        const errorBody = await response.json();
        if (typeof errorBody?.detail === "string") {
          detail = errorBody.detail;
        } else if (Array.isArray(errorBody?.detail) && errorBody.detail[0]?.msg) {
          detail = errorBody.detail[0].msg;
        }
      } catch {
        // Response body was not JSON; keep default status message.
      }

      if (response.status === 401) {
        clearStoredToken();
      }

      throw new ApiError(detail, { status: response.status });
    }

    if (response.status === 204) {
      return undefined as T;
    }

    return (await response.json()) as T;
  } catch (err) {
    if (err instanceof ApiError) {
      throw err;
    }
    if (err instanceof DOMException && err.name === "AbortError") {
      throw new ApiError(
        "The request timed out. The server may be waking up—please try again.",
        { status: 504, isTimeout: true }
      );
    }
    throw new ApiError(
      "Unable to reach the EduMind AI backend. Please check your connection and try again.",
      { status: 0, isNetworkError: true }
    );
  } finally {
    clearTimeout(timer);
  }
}
