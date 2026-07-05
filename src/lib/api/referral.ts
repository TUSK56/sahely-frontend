import { apiFetch } from "./client";
import type { GetReferralResponse } from "@/src/types/referral";

export function getMyReferral(): Promise<GetReferralResponse> {
  return apiFetch<GetReferralResponse>("/users/me/referral");
}