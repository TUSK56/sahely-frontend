export interface UserProfile {
  id: string;
  full_name: string;
  email: string;
  phone?: string;
  avatar_url?: string;
  bio?: string;
  role?: string;
  is_email_verified?: boolean;
  is_phone_verified?: boolean;
  created_at?: string;
  [key: string]: unknown;
}

export interface GetMyProfileResponse {
  success: boolean;
  data: UserProfile;
}

export interface UpdateProfilePayload {
  full_name?: string;
  phone?: string;
  bio?: string;
  avatar_url?: string;
}

export interface UpdateProfileResponse {
  success: boolean;
  data: UserProfile;
}

export interface UploadAvatarResponse {
  success: boolean;
  data: {
    avatar_url: string;
  };
}
