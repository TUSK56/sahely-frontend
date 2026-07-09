import { apiFetch } from "./client";

export interface UserProfile {
  id: string;
  name: string;
  username: string;
  bio: string;
  phone: string;
  avatarUrl: string;
  emailVerified: boolean;
  phoneVerified: boolean;
  licenseVerified: boolean;
  paymentVerified: boolean;
}

export interface UpdateProfilePayload {
  first_name?: string;
  last_name?: string;
  about_you?: string;    
  instagram_url?: string; 
  tiktok_url?: string;    
  facebook_url?: string; 
}

export async function getMyProfile(): Promise<UserProfile> {
  return apiFetch<UserProfile>("/users/me", {
    method: "GET",
  });
}

export async function updateMyProfile(
  payload: UpdateProfilePayload
): Promise<UserProfile> {
  return apiFetch<UserProfile>("/users/me", {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}