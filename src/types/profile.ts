export interface UserProfile {
  id: string;
  email: string;
  phone?: string;
  role?: string;
  firstName: string;
  lastName: string;
  fullLegalName?: string;
  avatarUrl?: string;
  referralCode?: string;
  referredByUserId?: string | null;
  kycStatus?: string;
  livenessVerified?: boolean;
  isActive?: boolean;
  isSuspended?: boolean;
  isBanned?: boolean;
  dateOfBirth?: string;
  aboutYou?: string;
  instagramUrl?: string;
  facebookUrl?: string;
  tiktokUrl?: string;
  preferredCurrency?: string;
  createdAt?: string;
  updatedAt?: string;
  [key: string]: unknown;
}

export interface GetMyProfileResponse {
  success: boolean;
  data: UserProfile;
}

export interface UpdateProfilePayload {
  firstName?: string;
  lastName?: string;
  phone?: string;
  aboutYou?: string;
  instagramUrl?: string;
  facebookUrl?: string;
  tiktokUrl?: string;
  preferredCurrency?: string;
}
export interface UpdateProfileResponse {
  success: boolean;
  data: UserProfile;
}

export interface UploadAvatarResponse {
  success: boolean;
  data: {
    avatarUrl: string;
  };
}

export interface UpdateFcmTokenPayload {
  fcm_token: string;
}
