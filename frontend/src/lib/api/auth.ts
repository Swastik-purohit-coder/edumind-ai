import { apiRequest, clearStoredToken, setStoredToken } from "@/lib/api/client";
import type {
  HealthResponse,
  TokenResponse,
  UserLoginRequest,
  UserRegisterRequest,
  UserResponse,
} from "@/types/api";

export async function getBackendHealth(): Promise<HealthResponse> {
  return apiRequest<HealthResponse>("/health", { method: "GET" });
}

export async function registerAccount(
  payload: UserRegisterRequest
): Promise<UserResponse> {
  return apiRequest<UserResponse>("/api/v1/auth/register", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function loginAccount(
  payload: UserLoginRequest
): Promise<TokenResponse> {
  const token = await apiRequest<TokenResponse>("/api/v1/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  setStoredToken(token.access_token);
  return token;
}

export async function fetchCurrentUser(): Promise<UserResponse> {
  return apiRequest<UserResponse>("/api/v1/auth/me", {
    method: "GET",
    auth: true,
  });
}

export function logoutAccount(): void {
  clearStoredToken();
}
