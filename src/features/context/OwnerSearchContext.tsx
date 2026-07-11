"use client";

import { createContext, useContext, useState, useCallback } from "react";

interface OwnerSearchContextValue {
  query: string;
  setQuery: (q: string) => void;
}

const OwnerSearchContext = createContext<OwnerSearchContextValue | null>(null);

export function OwnerSearchProvider({ children }: { children: React.ReactNode }) {
  const [query, setQueryState] = useState("");

  const setQuery = useCallback((q: string) => setQueryState(q), []);

  return (
    <OwnerSearchContext.Provider value={{ query, setQuery }}>
      {children}
    </OwnerSearchContext.Provider>
  );
}

// Returns the committed search query (updates only when Enter is pressed
// in the Navbar while on an owner page). Safe to use in any owner page.
export function useOwnerSearchQuery(): string {
  const ctx = useContext(OwnerSearchContext);
  return ctx?.query ?? "";
}

// Internal — used by Navbar only, to commit a new query.
export function useOwnerSearchSetter(): (q: string) => void {
  const ctx = useContext(OwnerSearchContext);
  return ctx?.setQuery ?? (() => {});
}