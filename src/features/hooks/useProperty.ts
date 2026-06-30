"use client";

import { useEffect, useState } from "react";
import { getProperty, getPropertyReviews } from "@/src/services/propertyService";
import type { Property, Review } from "@/src/types/property";

interface UsePropertyReturn {
  property: Property | null;
  reviews: Review[];
  totalReviews: number;
  reviewPage: number;
  isLoading: boolean;
  isReviewsLoading: boolean;
  error: string | null;
  loadMoreReviews: () => void;
}

export function useProperty(id: string): UsePropertyReturn {
  const [property, setProperty] = useState<Property | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [totalReviews, setTotalReviews] = useState(0);
  const [reviewPage, setReviewPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [isReviewsLoading, setIsReviewsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function fetchProperty() {
      setIsLoading(true);
      setError(null);
      try {
        const data = await getProperty(id);
        if (!cancelled) setProperty(data);
      } catch (err) {
        if (!cancelled)
          setError(err instanceof Error ? err.message : "Something went wrong");
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    void fetchProperty();
    return () => {
      cancelled = true;
    };
  }, [id]);

  useEffect(() => {
    let cancelled = false;

    async function fetchReviews() {
      setIsReviewsLoading(true);
      try {
        const { reviews: newReviews, total } = await getPropertyReviews(
          id,
          reviewPage
        );
        if (!cancelled) {
          setReviews((prev) =>
            reviewPage === 1 ? newReviews : [...prev, ...newReviews]
          );
          setTotalReviews(total);
        }
      } catch {
        // reviews failing silently is acceptable — property still shows
      } finally {
        if (!cancelled) setIsReviewsLoading(false);
      }
    }

    void fetchReviews();
    return () => {
      cancelled = true;
    };
  }, [id, reviewPage]);

  const loadMoreReviews = () => setReviewPage((p) => p + 1);

  return {
    property,
    reviews,
    totalReviews,
    reviewPage,
    isLoading,
    isReviewsLoading,
    error,
    loadMoreReviews,
  };
}