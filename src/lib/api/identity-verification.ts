const IDENTITY_API_BASE_URL =
  process.env.NEXT_PUBLIC_IDENTITY_API_BASE_URL ??
  "https://apisahely.staysahely.com/api/v1";

export class IdentityVerificationError extends Error {
  constructor(message: string, public readonly status: number) {
    super(message);
    this.name = "IdentityVerificationError";
  }
}

type ApiEnvelope<T> = T | { data: T; message?: string };

async function verificationFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(`${IDENTITY_API_BASE_URL}${path}`, {
    ...init,
    headers: { "Content-Type": "application/json", ...init.headers },
  });
  const body = (await response.json().catch(() => null)) as
    | ApiEnvelope<T>
    | { message?: string; error?: { message?: string } }
    | null;

  if (!response.ok) {
    const message =
      (body as { message?: string })?.message ??
      (body as { error?: { message?: string } })?.error?.message ??
      `Verification request failed (${response.status})`;
    throw new IdentityVerificationError(message, response.status);
  }

  return body && typeof body === "object" && "data" in body
    ? (body as { data: T }).data
    : (body as T);
}

export interface StartVerificationResponse {
  qr_token?: string;
  verification_session_id?: string;
  expires_at?: string;
  [key: string]: unknown;
}

export function startVerification(registration_session_id: string) {
  return verificationFetch<StartVerificationResponse>("/verification/start", {
    method: "POST",
    body: JSON.stringify({ registration_session_id, device_type: "desktop" }),
  });
}

export interface ScanQrResponse {
  verification_session_token?: string;
  session_token?: string;
  [key: string]: unknown;
}

export function scanVerificationQr(qr_token: string) {
  return verificationFetch<ScanQrResponse>("/verification/qr/scan", {
    method: "POST",
    body: JSON.stringify({ qr_token }),
  });
}

export interface VerificationStatusResponse {
  state?: string;
  session_status?: string;
  status?: string;
  [key: string]: unknown;
}

export function getVerificationStatus(verificationSessionId: string) {
  return verificationFetch<VerificationStatusResponse>(
    `/verification/status/${encodeURIComponent(verificationSessionId)}`
  );
}

export interface LivenessCredentials {
  accessKeyId?: string;
  secretAccessKey?: string;
  sessionToken?: string;
  expiration?: string;
  access_key_id?: string;
  secret_access_key?: string;
  session_token?: string;
}

export interface StartLivenessResponse {
  liveness_session_id?: string;
  session_id?: string;
  id?: string;
  region?: string;
  credentials?: LivenessCredentials;
  [key: string]: unknown;
}

export function startLiveness(session_token: string) {
  return verificationFetch<StartLivenessResponse>("/verification/liveness/start", {
    method: "POST",
    body: JSON.stringify({ session_token }),
  });
}

export function submitLiveness(
  session_token: string,
  liveness_session_id: string
) {
  return verificationFetch<unknown>("/verification/liveness/submit", {
    method: "POST",
    body: JSON.stringify({
      session_token,
      liveness_session_id,
    }),
  });
}

export interface SubmitDocumentsResponse {
  decision?: "approved" | "manual_review" | "rejected" | "retry_upload";
  reason?: "no_national_id" | "no_text" | "invalid_national_id" | "poor_image_quality" | "ocr_retries_exceeded" | string;
  message?: string;
  retry?: boolean;
  user?: Record<string, unknown>;
  access_token?: string;
  refresh_token?: string;
  [key: string]: unknown;
}

export function submitVerificationDocuments(
  session_token: string,
  id_front_object_key: string,
  id_back_object_key: string,
  selfie_object_key?: string
) {
  return verificationFetch<SubmitDocumentsResponse>("/verification/documents", {
    method: "POST",
    body: JSON.stringify({
      session_token,
      id_front_object_key,
      id_back_object_key,
      ...(selfie_object_key ? { selfie_object_key } : {}),
    }),
  });
}

