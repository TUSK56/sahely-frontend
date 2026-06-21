import { apiFetch } from "./client";

export interface RequestPasswordResetResponse {
  [key: string]: unknown;
}

export function requestPasswordReset(email: string): Promise<RequestPasswordResetResponse> {
  return apiFetch<RequestPasswordResetResponse>("/auth/password/reset-request", {
    method: "POST",
    auth: false,
    body: JSON.stringify({ email }),
  });
}

export interface ResetPasswordPayload {
  email: string;
  code: string;
  new_password: string;
}

export interface ResetPasswordResponse {
  [key: string]: unknown;
}

export function resetPasswordWithOtp(
  payload: ResetPasswordPayload
): Promise<ResetPasswordResponse> {
  return apiFetch<ResetPasswordResponse>("/auth/password/reset", {
    method: "POST",
    auth: false,
    body: JSON.stringify(payload),
  });
}