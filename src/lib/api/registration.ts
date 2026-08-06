import { apiFetch } from "./client";

export type RegistrationRole = "renter" | "owner" | "broker";

export interface ChooseRoleResponse {
  sessionId?: string; 
  [key: string]: unknown;
}

export function chooseRole(role: RegistrationRole): Promise<ChooseRoleResponse> {
  return apiFetch<ChooseRoleResponse>("/auth/register/step1", {
    method: "POST",
    auth: false,
    body: JSON.stringify({ role }),
  });
}

export interface AccountDetailsPayload {
  full_name: string;
  email: string;
  phone: string;
  date_of_birth: string;
  password: string;
  confirm_password: string;
  terms_accepted: boolean;
  referral_code?: string;
}

export interface AccountDetailsResponse {
  [key: string]: unknown;
}

export function registerStep2(
  sessionId: string,
  payload: AccountDetailsPayload
): Promise<AccountDetailsResponse> {
  const query = new URLSearchParams({ sessionId }).toString();
  return apiFetch<AccountDetailsResponse>(`/auth/register/step2?${query}`, {
    method: "POST",
    auth: false,
    body: JSON.stringify(payload),
  });
}
export interface SendPhoneOtpResponse {
  [key: string]: unknown;
}

export function sendPhoneOtp(sessionId: string): Promise<SendPhoneOtpResponse> {
  const query = new URLSearchParams({ sessionId }).toString();
  return apiFetch<SendPhoneOtpResponse>(`/auth/register/step4/send-phone-otp?${query}`, {
    method: "POST",
    auth: false,
  });
}

export interface VerifyPhoneOtpResponse {
  [key: string]: unknown;
}

export function verifyPhoneOtp(
  sessionId: string,
  otp: string
): Promise<VerifyPhoneOtpResponse> {
  const query = new URLSearchParams({ sessionId }).toString();
  return apiFetch<VerifyPhoneOtpResponse>(`/auth/register/step4/verify-phone?${query}`, {
    method: "POST",
    auth: false,
    body: JSON.stringify({ otp }),
  });
}
export interface SubmitIdentityStep5Payload {
  id_front_url: string;
  id_back_url: string;
  face_scan_url: string;
}

export interface SubmitIdentityStep5Response {
  [key: string]: unknown;
}

export function submitIdentityStep5(
  sessionId: string,
  payload: SubmitIdentityStep5Payload
): Promise<SubmitIdentityStep5Response> {
  const query = new URLSearchParams({ sessionId }).toString();
  return apiFetch<SubmitIdentityStep5Response>(`/auth/register/step5/identity?${query}`, {
    method: "POST",
    auth: false,
    body: JSON.stringify(payload),
  });
}

export interface SkipIdentityResponse {
  [key: string]: unknown;
}

export function skipIdentityStep5(sessionId: string): Promise<SkipIdentityResponse> {
  const query = new URLSearchParams({ sessionId }).toString();
  return apiFetch<SkipIdentityResponse>(`/auth/register/step5/skip?${query}`, {
    method: "POST",
    auth: false,
  });
}
export interface VerifyEmailOtpResponse {
  [key: string]: unknown;
}

export function verifyEmailOtp(
  sessionId: string,
  otp: string
): Promise<VerifyEmailOtpResponse> {
  const query = new URLSearchParams({ sessionId }).toString();
  return apiFetch<VerifyEmailOtpResponse>(`/auth/register/step3/verify?${query}`, {
    method: "POST",
    auth: false,
    body: JSON.stringify({ otp }),
  });
}
export interface SkipCardResponse {
  [key: string]: unknown;
}

export function skipCardStep6(sessionId: string): Promise<SkipCardResponse> {
  const query = new URLSearchParams({ sessionId }).toString();
  return apiFetch<SkipCardResponse>(`/auth/register/step6/skip?${query}`, {
    method: "POST",
    auth: false,
  });
}

export interface CompleteRegistrationResponse {
  [key: string]: unknown;
}

export function completeRegistration(sessionId: string): Promise<CompleteRegistrationResponse> {
  const query = new URLSearchParams({ sessionId }).toString();
  return apiFetch<CompleteRegistrationResponse>(`/auth/register/complete?${query}`, {
    method: "POST",
    auth: false,
  });
}
export async function finishRegistrationWithoutCard(
  sessionId: string
): Promise<CompleteRegistrationResponse> {
  await skipCardStep6(sessionId);
  return completeRegistration(sessionId);
}