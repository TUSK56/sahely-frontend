import { apiFetch } from "./client";

export interface RequestUploadUrlPayload {
  uploadType: string;
  contentType: string;
  fileSize: number;
  propertyId?: string;
}

export class UploadValidationError extends Error {
  constructor(
    message: string,
    public readonly code: "INVALID_FILE_TYPE" | "INVALID_FILE_EXTENSION" | "FILE_TOO_LARGE"
  ) {
    super(message);
    this.name = "UploadValidationError";
  }
}

const MAX_IDENTITY_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB limit
const ALLOWED_IDENTITY_EXTENSIONS = new Set(["jpg", "jpeg", "png"]);

function validateAndNormalizeIdentityFile(file: Blob): string {
  // 1. File size check (<= 5MB)
  if (file.size > MAX_IDENTITY_FILE_SIZE_BYTES) {
    throw new UploadValidationError(
      `File size (${(file.size / (1024 * 1024)).toFixed(2)}MB) exceeds maximum allowed limit of 5MB.`,
      "FILE_TOO_LARGE"
    );
  }

  // 2. File extension check (if file object has a filename)
  let extension: string | undefined;
  if ("name" in file && typeof (file as File).name === "string") {
    const filename = (file as File).name;
    extension = filename.split(".").pop()?.toLowerCase();
    if (extension && !ALLOWED_IDENTITY_EXTENSIONS.has(extension)) {
      throw new UploadValidationError(
        `File extension .${extension} is not allowed. Must be jpg, jpeg, or png.`,
        "INVALID_FILE_EXTENSION"
      );
    }
  }

  // 3. MIME type check & normalization
  const rawType = (file.type || "").toLowerCase().trim();
  let contentType: string;

  if (rawType === "image/jpeg" || rawType === "image/jpg") {
    contentType = "image/jpeg";
  } else if (rawType === "image/png") {
    contentType = "image/png";
  } else if (rawType === "" && extension && ALLOWED_IDENTITY_EXTENSIONS.has(extension)) {
    contentType = extension === "png" ? "image/png" : "image/jpeg";
  } else if (rawType === "" && !extension) {
    // Canvas blob or fallback without explicit MIME header
    contentType = "image/jpeg";
  } else {
    throw new UploadValidationError(
      `File MIME type '${rawType || "unknown"}' is not supported. Must be image/jpeg or image/png.`,
      "INVALID_FILE_TYPE"
    );
  }

  return contentType;
}

/** Upload an identity image or selfie and return the storage object key required by KYC. */
export async function uploadIdentityVerificationImage(
  file: Blob,
  sessionToken: string,
  uploadType: "IDENTITY_DOCUMENT" | "VERIFICATION_IMAGE" = "IDENTITY_DOCUMENT"
): Promise<string> {
  // Validate file parameters client-side before any network request
  const contentType = validateAndNormalizeIdentityFile(file);

  const bodyPayload: Record<string, unknown> = {
    uploadType,
    contentType,
  };

  if (uploadType === "VERIFICATION_IMAGE") {
    bodyPayload.fileSize = file.size;
  }

  const requestRes = await apiFetch<RequestUploadUrlResponse>("/files/upload/request-url", {
    method: "POST",
    auth: false,
    headers: { Authorization: `Bearer ${sessionToken}` },
    body: JSON.stringify(bodyPayload),
  });

  const { uploadUrl, objectKey, uploadId } = requestRes.data;
  const upload = await fetch(uploadUrl, {
    method: "PUT",
    headers: { "Content-Type": contentType },
    body: file,
  });
  if (!upload.ok) throw new Error(`Failed to upload image (${upload.status})`);

  await apiFetch("/files/upload/confirm", {
    method: "POST",
    auth: false,
    headers: { Authorization: `Bearer ${sessionToken}` },
    body: JSON.stringify({ uploadId, objectKey }),
  });
  return objectKey;
}


export interface RequestUploadUrlResponse {
  success: boolean;
  data: {
    uploadUrl: string;
    objectKey: string;
    publicUrl: string;
    uploadId: string;
    expiresAt: string;
  };
}

const MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024; // 10MB safety net

/**
 * Uploads a single property image end-to-end:
 * 1. Request a pre-signed S3 URL from the backend
 * 2. PUT the raw file bytes directly to S3
 * 3. Confirm the upload with the backend
 * Returns the publicUrl and objectKey to use when attaching the image to a property.
 */
export async function uploadPropertyImage(
  file: File,
  propertyId: string,
  oldObjectKey?: string
): Promise<{ publicUrl: string; objectKey: string }> {
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    throw new Error("Image is too large (max 10MB)");
  }

  // 1. Request pre-signed upload URL
  const requestRes = await apiFetch<RequestUploadUrlResponse>(
    "/files/upload/request-url",
    {
      method: "POST",
      body: JSON.stringify({
        uploadType: "PROPERTY_IMAGE",
        contentType: file.type || "image/jpeg",
        fileSize: file.size,
        propertyId,
      }),
    }
  );

  const { uploadUrl, objectKey, uploadId } = requestRes.data;

  // 2. PUT raw file bytes directly to S3 — NOT through apiFetch:
  // no auth header, no JSON wrapper, just the raw file body.
  const putRes = await fetch(uploadUrl, {
    method: "PUT",
    headers: { "Content-Type": file.type || "image/jpeg" },
    body: file,
  });

  if (!putRes.ok) {
    throw new Error(`Failed to upload image to storage (${putRes.status})`);
  }

  // 3. Confirm the upload with the backend
  interface ConfirmResponse {
    success: boolean;
    data: {
      publicUrl: string;
      objectKey: string;
    };
  }

  const confirmRes = await apiFetch<ConfirmResponse>("/files/upload/confirm", {
    method: "POST",
    body: JSON.stringify({
      uploadId,
      objectKey,
      ...(oldObjectKey ? { oldObjectKey } : {}),
    }),
  });

  return confirmRes.data;
}

// Kept for the existing profile-image flow — unchanged
export type RequestProfileImageUploadUrlResponse = RequestUploadUrlResponse;

export async function requestProfileImageUploadUrl(
  contentType: string = "image/jpeg",
  fileSize: number
): Promise<RequestUploadUrlResponse> {
  return apiFetch<RequestUploadUrlResponse>("/files/upload/request-url", {
    method: "POST",
    body: JSON.stringify({
      uploadType: "PROFILE_IMAGE",
      contentType,
      fileSize,
    }),
  });
}

export async function uploadFile(file: File): Promise<string> {
  console.warn("[uploads] uploadFile placeholder — this should be replaced with actual upload logic");
  return URL.createObjectURL(file);
}
