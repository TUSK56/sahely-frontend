import { apiFetch } from "./client";
import type {
  GetReferralResponse,
  ReferPropertyPayload,
  ReferPropertyResponse,
  ResolveReferralResponse,
  LinkBrokerInvitationResponse,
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

/** Public, unauthenticated lookup for /join?ref=CODE — rate-limited to 60/hr/IP, call once per page load. */
export function resolveReferralCode(code: string): Promise<ResolveReferralResponse> {
  return apiFetch<ResolveReferralResponse>(
    `/referrals/resolve?code=${encodeURIComponent(code)}`,
    { auth: false }
  );
}

/** Links a broker invitation to the signed-in owner's account. Only call when the owner has zero properties — the backend 400s otherwise. */
export function linkBrokerInvitation(code: string): Promise<LinkBrokerInvitationResponse> {
  return apiFetch<LinkBrokerInvitationResponse>("/users/me/broker-invitation", {
    method: "POST",
    body: JSON.stringify({ code }),
  });
}