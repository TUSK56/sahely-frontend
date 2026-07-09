import { apiFetch } from "./client";

export interface RequestUploadUrlPayload {
  uploadType: string;
  contentType: string;
  fileSize: number;
}

export interface RequestUploadUrlResponse {
  success: boolean;
  data: {
    uploadUrl: string;
    fileKey: string;
  };
}

/**
 * Request a pre-signed upload URL for a profile image.
 *
 * POST /files/upload/request-url
 * Body: { uploadType: "PROFILE_IMAGE", contentType, fileSize }
 */
export async function requestProfileImageUploadUrl(
  contentType: string = "image/jpeg",
  fileSize: number
): Promise<RequestUploadUrlResponse> {
  const payload: RequestUploadUrlPayload = {
    uploadType: "PROFILE_IMAGE",
    contentType,
    fileSize,
  };

  return apiFetch<RequestUploadUrlResponse>("/files/upload/request-url", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function uploadFile(file: File): Promise<string> {
  console.warn("[uploads] uploadFile placeholder — this should be replaced with actual upload logic");
  return URL.createObjectURL(file);
}