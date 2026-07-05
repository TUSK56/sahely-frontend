import { apiFetch } from "./client";
import type { GetSearchSuggestionsResponse } from "@/src/types/search";

export function getSearchSuggestions(query: string): Promise<GetSearchSuggestionsResponse> {
  const params = new URLSearchParams({ q: query });
  return apiFetch<GetSearchSuggestionsResponse>(`/search/suggestions?${params.toString()}`, {
    auth: false,
  });
}