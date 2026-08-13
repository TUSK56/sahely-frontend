"use client";

import { apiFetch } from "./client";

export interface WishlistSummary {
  id: string;
  name: string;
}

export interface WishlistDetail extends WishlistSummary {
  properties?: unknown[];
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