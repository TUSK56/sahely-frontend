import { apiFetch } from "@/src/lib/api/client";
import { getPropertyImages } from "@/src/lib/utils";
import type { Review } from "@/src/types/reviews";

// شكل الـ raw response من الباك اند - عدّل الفيلدز دي لما تشوف الـ response
// الحقيقي من "List Reviews" في Postman
interface RawReview {
  id: string;
  booking_id?: string;
  property_id?: string;
  type?: string;
  rating: number;
  comment?: string;
  reviewer_id?: string;
  reviewee_id?: string;
  reviewer?: {
    id: string;
    first_name?: string;
    last_name?: string;
    avatar_url?: string;
    role?: string;
  };
  reviewee?: {
    id: string;
    first_name?: string;
    last_name?: string;
    avatar_url?: string;
    role?: string;
  };
  property?: {
    id: string;
    title?: string;
    name?: string;
    cover_image?: string;
    images?: string[];
  };
  owner_response?: string;
  created_at?: string;
  [key: string]: unknown;
}

interface RawReviewsResponse {
  success: boolean;
  data: RawReview[];
}

// 👉 المكان الوحيد اللي هتعدل فيه لو الأسامي مختلفة عن اللي مفترضها
function normalizeReview(raw: RawReview): Review {
  return {
    id: raw.id,
    bookingId: raw.booking_id,
    propertyId: raw.property_id,
    type: raw.type,
    rating: raw.rating,
    comment: raw.comment,
    reviewerId: raw.reviewer_id,
    revieweeId: raw.reviewee_id,
    reviewer: raw.reviewer
      ? {
          id: raw.reviewer.id,
          firstName: raw.reviewer.first_name,
          lastName: raw.reviewer.last_name,
          avatarUrl: raw.reviewer.avatar_url,
          role: raw.reviewer.role,
        }
      : undefined,
    reviewee: raw.reviewee
      ? {
          id: raw.reviewee.id,
          firstName: raw.reviewee.first_name,
          lastName: raw.reviewee.last_name,
          avatarUrl: raw.reviewee.avatar_url,
          role: raw.reviewee.role,
        }
      : undefined,
    property: raw.property
      ? {
          id: raw.property.id,
          title: raw.property.title ?? raw.property.name,
          coverImage: raw.property.cover_image ?? getPropertyImages(raw.property)[0],
        }
      : undefined,
    ownerResponse: raw.owner_response,
    createdAt: raw.created_at,
  };
}

export async function getAllReviews(): Promise<Review[]> {
  const response = await apiFetch<RawReviewsResponse>("/reviews", {
    method: "GET",
  });
  const list = Array.isArray(response?.data) ? response.data : [];
  return list.map(normalizeReview);
}