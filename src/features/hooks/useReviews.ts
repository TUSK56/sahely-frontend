"use client";

import { useCallback, useEffect, useState } from "react";
import { getAllReviews } from "@/src/lib/api/reviews";
import { ApiError } from "@/src/lib/api/client";
import type { Review } from "@/src/types/reviews";

interface UseReviewsReturn {
  reviewsIGave: Review[];
  reviewsAboutMe: Review[];
  isLoading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useReviews(currentUserId?: string): UseReviewsReturn {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    if (!currentUserId) return;
    let cancelled = false;
    setIsLoading(true);
    setError(null);

    getAllReviews()
      .then((data) => {
        if (!cancelled) setReviews(data);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(
          err instanceof ApiError ? err.message : "Failed to load reviews."
        );
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [currentUserId, reloadToken]);

  const refetch = useCallback(() => setReloadToken((t) => t + 1), []);

  // فلترة على أساس الـ id مش الـ type، عشان تفضل صح
  // حتى لو مسميات الـ type غيرت من الباك اند
  const reviewsIGave = reviews.filter((r) => r.reviewerId === currentUserId);
  const reviewsAboutMe = reviews.filter((r) => r.revieweeId === currentUserId);

  return { reviewsIGave, reviewsAboutMe, isLoading, error, refetch };
}