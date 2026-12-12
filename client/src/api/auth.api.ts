
import api from "./axios";

import type {
  ApiResponse,
  AuthSession,
  AuthUser,
  LoginPayload,
  RegisterPayload,
  UpdateProfilePayload,
  ChangePasswordPayload,
} from "../types/auth";

export async function register(
  payload: RegisterPayload
): Promise<AuthSession> {
  const response = await api.post<ApiResponse<AuthSession>>(
    "/auth/register",
    payload
  );

  return response.data.data;
}

export async function login(
  payload: LoginPayload
): Promise<AuthSession> {
  const response = await api.post<ApiResponse<AuthSession>>(
    "/auth/login",
    payload
  );

  return response.data.data;
}

let refreshPromise: Promise<string> | null = null;

// Prevent simultaneous requests from rotating the same cookie.
export function refreshSession(): Promise<string> {
  if (!refreshPromise) {
    refreshPromise = api
      .post<ApiResponse<{ accessToken: string }>>("/auth/refresh")
      .then((response) => response.data.data.accessToken)
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
}

export async function getCurrentUser(): Promise<AuthUser> {
  const response = await api.get<
    ApiResponse<{ user: AuthUser }>
  >("/auth/me");

  return response.data.data.user;
}

export async function logout(): Promise<void> {
  await api.post("/auth/logout");
}



export async function updateProfile(
  payload: UpdateProfilePayload
): Promise<AuthUser> {
  const response = await api.patch<
    ApiResponse<{ user: AuthUser }>
  >("/auth/me", payload);

  return response.data.data.user;
}

export async function changePassword(
  payload: ChangePasswordPayload
): Promise<void> {
  await api.patch(
    "/auth/change-password",
    payload
  );
}
