import { apiFetch } from "./client";
import type {
  GetMyProfileResponse,
  UpdateProfileResponse,
  UploadAvatarResponse,
  UserProfile,
} from "@/src/types/profile";

/**
 * Payload shape expected by the BACKEND's UpdateUserProfileDto (snake_case).
 * The GET /users/me response is serialized as camelCase, but this update DTO
 * validates the raw request body in snake_case — confirmed against the live
 * OpenAPI schema, so don't "fix" this to camelCase again.
 */
export interface UpdateProfileApiPayload {
  first_name?: string;
  last_name?: string;
  // Confirmed live on the schema: this DTO also accepts `phone_otp_code`
  // alongside `phone`, implying phone changes require an OTP-verification step
  // this codebase has no UI for yet. Sending `phone` alone may be rejected or
  // silently ignored by the backend — see useProfile.tsx's updateProfile.
  phone?: string;
  about_you?: string;
  instagram_url?: string;
  tiktok_url?: string;
  facebook_url?: string;
}

export async function getMyProfile(): Promise<GetMyProfileResponse> {
  return apiFetch<GetMyProfileResponse>("/users/me", {
    method: "GET",
  });
}

export async function updateMyProfile(
  payload: UpdateProfileApiPayload
): Promise<UpdateProfileResponse> {
  return apiFetch<UpdateProfileResponse>("/users/me", {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export async function uploadMyAvatar(file: File): Promise<UploadAvatarResponse> {
  const formData = new FormData();
  formData.append("avatar", file);

  return apiFetch<UploadAvatarResponse>("/users/me/avatar", {
    method: "POST",
    body: formData,
  });
}

export async function deleteMyAvatar(): Promise<void> {
  return apiFetch<void>("/users/me/avatar", {
    method: "DELETE",
  });
}

export async function deleteMyAccount(): Promise<void> {
  return apiFetch<void>("/users/me", {
    method: "DELETE",
  });
}

export async function updateFcmToken(fcmToken: string): Promise<void> {
  return apiFetch<void>("/users/me/fcm-token", {
    method: "PUT",
    body: JSON.stringify({ fcm_token: fcmToken }),
  });
}

export interface PublicUserProfile {
  id: string;
  firstName: string;
  lastName: string;
  avatarUrl: string | null;
  role?: string;
}

interface RawPublicUserProfile {
  id: string;
  first_name?: string;
  last_name?: string;
  avatar_url?: string | null;
  role?: string;
}

interface GetUserPublicProfileResponse {
  success: boolean;
  data: RawPublicUserProfile;
}

// Confirmed live: GET /users/:id returns a privacy-filtered snake_case shape
// wrapped in {success, data} — { id, first_name, last_name, avatar_url, role }
// only (no email/kycStatus/aboutYou/etc., unlike the authenticated /users/me
// response UserProfile above models) — this previously returned the raw
// envelope cast as UserProfile, so every field read off it was silently
// undefined. Normalized here so callers get real camelCase values.
export async function getUserPublicProfile(userId: string): Promise<PublicUserProfile> {
  const res = await apiFetch<GetUserPublicProfileResponse>(`/users/${userId}`, {
    method: "GET",
    auth: false,
  });
  const raw = res.data;
  return {
    id: raw.id,
    firstName: raw.first_name ?? "",
    lastName: raw.last_name ?? "",
    avatarUrl: raw.avatar_url ?? null,
    role: raw.role,
  };
}

export interface ChangePasswordPayload {
  current_password?: string;
  new_password?: string;
}

export async function changePassword(payload: ChangePasswordPayload): Promise<any> {
  return apiFetch("/users/me/change-password", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}