import type { Property, Review } from "@/src/types/property";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "/api";

export async function getProperty(id: string): Promise<Property> {
  const res = await fetch(`${BASE_URL}/properties/${id}`, {
    next: { revalidate: 60 },
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch property: ${res.statusText}`);
  }

  return res.json() as Promise<Property>;
}

export async function getPropertyReviews(
  id: string,
  page = 1,
  limit = 5
): Promise<{ reviews: Review[]; total: number }> {
  const res = await fetch(
    `${BASE_URL}/properties/${id}/reviews?page=${page}&limit=${limit}`,
    { next: { revalidate: 60 } }
  );

  if (!res.ok) {
    throw new Error(`Failed to fetch reviews: ${res.statusText}`);
  }

  return res.json() as Promise<{ reviews: Review[]; total: number }>;
}