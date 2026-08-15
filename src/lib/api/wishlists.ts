"use client";

import { apiFetch } from "./client";

export interface WishlistSummary {
  id: string;
  name: string;
  is_owner?: boolean;
  role?: "owner" | "member";
  owner?: {
    user_id: string;
    name: string;
    email?: string;
  };
  member_count?: number;
}

export interface WishlistDetail extends WishlistSummary {
  properties?: unknown[];
  is_owner?: boolean;
  role?: "owner" | "member";
}

interface ApiEnvelope<T> {
  success: boolean;
  data: T;
}

interface MyWishlistsData {
  items?: WishlistSummary[];
  wishlists?: WishlistSummary[];
}

type MyWishlistsResponse = ApiEnvelope<MyWishlistsData>;
type CreateWishlistResponse = ApiEnvelope<WishlistSummary>;
type WishlistDetailResponse = ApiEnvelope<WishlistDetail>;

export async function getMyWishlists(): Promise<WishlistSummary[]> {
  const res = await apiFetch<MyWishlistsResponse>("/wishlists", {
    method: "GET",
  });

  const data = res?.data || {};
  return data.items || data.wishlists || [];
}

export async function createWishlist(name: string): Promise<WishlistSummary> {
  const res = await apiFetch<CreateWishlistResponse>("/wishlists", {
    method: "POST",
    body: JSON.stringify({ name }),
  });
  return res.data;
}

export async function getWishlistById(wishlistId: string): Promise<WishlistDetail> {
  const res = await apiFetch<WishlistDetailResponse>(`/wishlists/${wishlistId}`, {
    method: "GET",
  });
  return res.data;
}

export async function addPropertyToWishlist(
  wishlistId: string,
  propertyId: string
): Promise<void> {
  await apiFetch(`/wishlists/${wishlistId}/properties`, {
    method: "POST",
    body: JSON.stringify({ property_id: propertyId }),
  });
}

export async function removePropertyFromWishlist(
  wishlistId: string,
  propertyId: string
): Promise<void> {
  await apiFetch(`/wishlists/${wishlistId}/properties/${propertyId}`, {
    method: "DELETE",
  });
}

export async function deleteWishlist(wishlistId: string): Promise<void> {
  await apiFetch(`/wishlists/${wishlistId}`, {
    method: "DELETE",
  });
}

export interface ComparePropertiesResponse {
  success: boolean;
  data: {
    properties: any[];
  };
}

/**
 * Compare Wishlist Properties
 */
export async function compareWishlistProperties(
  wishlistId: string,
  propertyIds: string[]
): Promise<ComparePropertiesResponse> {
  const query = new URLSearchParams({ ids: propertyIds.join(",") }).toString();
  return apiFetch<ComparePropertiesResponse>(`/wishlists/${wishlistId}/compare?${query}`);
}

export interface JoinWishlistData {
  wishlist_id: string;
  name?: string;
  already_member?: boolean;
  role?: string;
}

export interface JoinWishlistResponse {
  success: boolean;
  data: JoinWishlistData;
}

/**
 * Join Wishlist using share token
 */
export async function joinWishlist(token: string): Promise<JoinWishlistData> {
  const res = await apiFetch<JoinWishlistResponse>("/wishlists/join", {
    method: "POST",
    body: JSON.stringify({ token }),
  });
  return res.data;
}

export interface WishlistShareLinkData {
  share_url: string;
  token: string;
  expires_at?: string;
}

export interface WishlistShareLinkResponse {
  success: boolean;
  data: WishlistShareLinkData;
}

/**
 * Generate a share link for a wishlist
 */
export async function getWishlistShareLink(wishlistId: string): Promise<WishlistShareLinkData> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const res = await apiFetch<any>(`/wishlists/${wishlistId}/share-link`, {
    method: "POST",
  });
  return res?.data ?? res;
}

export interface RemoveWishlistMemberResponse {
  success: boolean;
  data?: unknown;
  message?: string;
}

/**
 * Remove a member from a wishlist (Collection Owner only)
 */
export async function removeWishlistMember(
  wishlistId: string,
  userId: string
): Promise<RemoveWishlistMemberResponse> {
  return apiFetch<RemoveWishlistMemberResponse>(`/wishlists/${wishlistId}/members/${userId}`, {
    method: "DELETE",
  });
}

export interface WishlistMember {
  user_id: string;
  name?: string;
  first_name?: string;
  last_name?: string;
  email?: string;
  role: "owner" | "member";
  joined_at?: string;
  removed_at?: string | null;
  avatar?: string;
  avatar_url?: string;
}

export interface WishlistMembersResponse {
  success: boolean;
  data: {
    items?: WishlistMember[];
    members?: WishlistMember[];
    member_count?: number;
    owner?: {
      user_id: string;
      name?: string;
      email?: string;
    };
  };
}

/**
 * Get all members of a wishlist
 */
export async function getWishlistMembers(wishlistId: string): Promise<{ members: WishlistMember[] }> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const res = await apiFetch<any>(`/wishlists/${wishlistId}/members`, {
    method: "GET",
  });

  const payload = res?.data ?? res;
  const rawList: WishlistMember[] = Array.isArray(payload)
    ? payload
    : Array.isArray(payload?.items)
    ? payload.items
    : Array.isArray(payload?.members)
    ? payload.members
    : [];

  const normalized: WishlistMember[] = rawList.map((m) => {
    const fullName =
      m.name ||
      [m.first_name, m.last_name].filter(Boolean).join(" ") ||
      (m.role === "owner" ? "Owner" : "Member");
    return {
      ...m,
      name: fullName,
      avatar: m.avatar || m.avatar_url,
    };
  });

  return { members: normalized };
}

/**
 * Reinstate a previously removed member (Collection Owner only)
 */
export async function reinstateWishlistMember(
  wishlistId: string,
  userId: string
): Promise<{ success: boolean; message?: string }> {
  return apiFetch(`/wishlists/${wishlistId}/members/${userId}/reinstate`, {
    method: "POST",
  });
}

/**
 * Leave a shared collection (Joined Member only)
 */
export async function leaveWishlist(wishlistId: string): Promise<{ success: boolean }> {
  return apiFetch(`/wishlists/${wishlistId}/leave`, {
    method: "POST",
  });
}

export interface WishlistMessage {
  id: string;
  wishlist_id: string;
  user_id: string;
  sender_name?: string;
  sender?: {
    user_id?: string;
    first_name?: string;
    last_name?: string;
    name?: string;
    avatar_url?: string;
    avatar?: string;
  };
  first_name?: string;
  last_name?: string;
  avatar?: string;
  avatar_url?: string;
  body?: string;
  content?: string;
  created_at: string;
}

export interface WishlistMessagesResponse {
  success: boolean;
  data: {
    items?: WishlistMessage[];
    messages?: WishlistMessage[];
  };
}

/**
 * Get all messages for a wishlist
 */
export async function getWishlistMessages(wishlistId: string): Promise<WishlistMessage[]> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const res = await apiFetch<any>(`/wishlists/${wishlistId}/messages`, {
    method: "GET",
  });

  const payload = res?.data ?? res;
  const rawList: WishlistMessage[] = Array.isArray(payload)
    ? payload
    : Array.isArray(payload?.items)
    ? payload.items
    : Array.isArray(payload?.messages)
    ? payload.messages
    : [];

  return rawList.map((msg) => {
    const senderFullName =
      msg.sender_name ||
      msg.sender?.name ||
      [msg.sender?.first_name, msg.sender?.last_name].filter(Boolean).join(" ") ||
      [msg.first_name, msg.last_name].filter(Boolean).join(" ") ||
      "Member";

    const senderAvatar =
      msg.avatar ||
      msg.avatar_url ||
      msg.sender?.avatar_url ||
      msg.sender?.avatar;

    return {
      ...msg,
      sender_name: senderFullName,
      avatar: senderAvatar,
      avatar_url: senderAvatar,
      body: msg.body || msg.content || "",
    };
  });
}

/**
 * Send a message in a wishlist chat
 */
export async function sendWishlistMessage(
  wishlistId: string,
  body: string
): Promise<WishlistMessage> {
  const res = await apiFetch<ApiEnvelope<WishlistMessage>>(`/wishlists/${wishlistId}/messages`, {
    method: "POST",
    body: JSON.stringify({ body }),
  });
  return res.data;
}

/**
 * Delete a message (Collection Owner only)
 */
export async function deleteWishlistMessage(
  wishlistId: string,
  messageId: string
): Promise<{ success: boolean }> {
  return apiFetch(`/wishlists/${wishlistId}/messages/${messageId}`, {
    method: "DELETE",
  });
}

/**
 * Mark messages as read
 */
export async function markWishlistMessagesRead(wishlistId: string): Promise<{ success: boolean }> {
  return apiFetch(`/wishlists/${wishlistId}/messages/read`, {
    method: "POST",
  });
}

/**
 * Get unread message count
 */
export async function getWishlistUnreadCount(wishlistId: string): Promise<number> {
  const res = await apiFetch<ApiEnvelope<{ unread_count: number }>>(
    `/wishlists/${wishlistId}/messages/unread-count`,
    {
      method: "GET",
    }
  );
  return res.data?.unread_count || 0;
}

// ── Share Link Management ──────────────────────────────────────────

/**
 * Rotate the share link token for a collection (Owner only)
 */
export async function rotateWishlistShareLink(wishlistId: string): Promise<WishlistShareLinkData> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const res = await apiFetch<any>(`/wishlists/${wishlistId}/share/rotate`, {
    method: "POST",
  });
  return res?.data ?? res;
}

/**
 * Revoke the share link for a collection (Owner only)
 */
export async function revokeWishlistShareLink(wishlistId: string): Promise<{ success: boolean }> {
  return apiFetch(`/wishlists/${wishlistId}/share/revoke`, {
    method: "POST",
  });
}

export interface WishlistShareStatus {
  is_active: boolean;
  share_url?: string;
  token?: string;
  expires_at?: string;
}

/**
 * Get current share link status
 */
export async function getWishlistShareStatus(wishlistId: string): Promise<WishlistShareStatus> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const res = await apiFetch<any>(`/wishlists/${wishlistId}/share-status`, {
    method: "GET",
  });
  return res?.data ?? res;
}