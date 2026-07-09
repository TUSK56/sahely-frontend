import { apiFetch } from "./client";
import type {
  GetMyProfileResponse,
  UpdateProfileResponse,
  UploadAvatarResponse,
} from "@/src/types/profile";

/**
 * Payload shape expected by the BACKEND (snake_case, matches the NestJS DTO).
 * The UI/hook layer is responsible for mapping camelCase form fields into this shape
 * before calling updateMyProfile.
 */
export interface UpdateProfileApiPayload {
  first_name?: string;
  last_name?: string;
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