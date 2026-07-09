import { apiFetch } from "./client";
import type {
  GetReferralResponse,
  ReferPropertyPayload,
  ReferPropertyResponse,
} from "@/src/types/referral";

export function getMyReferral(): Promise<GetReferralResponse> {
  return apiFetch<GetReferralResponse>("/users/me/referral");
}

export function submitPropertyReferral(
  payload: ReferPropertyPayload
): Promise<ReferPropertyResponse> {
  return apiFetch<ReferPropertyResponse>("/users/me/referral/properties", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}