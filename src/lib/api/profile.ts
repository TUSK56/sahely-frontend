import { apiFetch, ApiError } from "./client";
import type {
  GetMyProfileResponse,
  UpdateProfilePayload,
  UpdateProfileResponse,
  UploadAvatarResponse,
} from "@/src/types/profile";

export function getMyProfile(): Promise<GetMyProfileResponse> {
  return apiFetch<GetMyProfileResponse>("/users/me");
}

export async function updateMyProfile(
  payload: UpdateProfilePayload
): Promise<UpdateProfileResponse> {
  console.log("[updateMyProfile] PUT /users/me request payload:", payload);
  try {
    const response = await apiFetch<UpdateProfileResponse>("/users/me", {
      method: "PUT",
      body: JSON.stringify(payload),
    });
    console.log("[updateMyProfile] PUT /users/me success response body:", response);
    return response;
  } catch (err) {
    if (err instanceof ApiError) {
      console.error("[updateMyProfile] PUT /users/me failed — status:", err.status);
      console.error("[updateMyProfile] PUT /users/me failed — response body:", err.data);
    } else {
      console.error("[updateMyProfile] PUT /users/me failed — non-ApiError:", err);
    }
    throw err;
  }
}

export function uploadMyAvatar(file: File): Promise<UploadAvatarResponse> {
  const formData = new FormData();
  formData.append("avatar", file);
  return apiFetch<UploadAvatarResponse>("/users/me/avatar", {
    method: "POST",
    body: formData,
  });
}
