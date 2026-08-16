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

export interface ReferralInviter {
  first_name: string;
  last_name: string;
  avatar_url: string | null;
}

export interface ResolveReferralData {
  valid: boolean;
  type?: "broker" | "user";
  inviter?: ReferralInviter;
}

export interface ResolveReferralResponse {
  success: boolean;
  data: ResolveReferralData;
}

export interface LinkBrokerInvitationData {
  linked: boolean;
  broker?: {
    first_name: string;
    last_name: string;
  };
}

export interface LinkBrokerInvitationResponse {
  success: boolean;
  data: LinkBrokerInvitationData;
}