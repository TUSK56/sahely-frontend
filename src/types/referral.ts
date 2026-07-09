export interface ReferralInfo {
  referral_code: string;
  referral_link?: string;
  total_referrals?: number;
  total_rewards_earned?: number;
  [key: string]: unknown;
}

export interface GetReferralResponse {
  success: boolean;
  data: ReferralInfo;
}

export interface ReferPropertyPayload {
  ownerName: string;
  phone: string;
  propertyName: string;
  locationArea: string;
}

export interface ReferPropertyResponse {
  success: boolean;
  message?: string;
}