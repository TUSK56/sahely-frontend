export type SearchSuggestion = string | { [key: string]: unknown };

export interface GetSearchSuggestionsResponse {
  success: boolean;
  data: {
    suggestions: SearchSuggestion[];
  };
}

const LABEL_KEYS = ["text", "label", "title", "name", "query", "value"];

export function getSuggestionLabel(suggestion: SearchSuggestion): string {
  if (typeof suggestion === "string") return suggestion;
  for (const key of LABEL_KEYS) {
    const value = suggestion[key];
    if (typeof value === "string" && value.trim()) return value;
  }
  return "";
}