"use client";

import { useEffect, useState } from "react";
import { getCurrencyRates } from "@/src/lib/api/payment";
import type { CurrencyRatesResponse } from "@/src/types/payment";

const CACHE_DURATION_MS = 60 * 60 * 1000;
let cachedRates: { value: CurrencyRatesResponse; expiresAt: number } | null = null;
let requestInFlight: Promise<CurrencyRatesResponse> | null = null;

async function loadCurrencyRates(): Promise<CurrencyRatesResponse> {
  if (cachedRates && cachedRates.expiresAt > Date.now()) return cachedRates.value;
  if (!requestInFlight) {
    requestInFlight = getCurrencyRates()
      .then((value) => {
        cachedRates = { value, expiresAt: Date.now() + CACHE_DURATION_MS };
        return value;
      })
      .finally(() => { requestInFlight = null; });
  }
  return requestInFlight;
}

export interface UseCurrencyRatesReturn {
  rates: Record<string, number> | null;
  baseCurrency: string;
  isLoading: boolean;
  error: string | null;
}

export function useCurrencyRates(): UseCurrencyRatesReturn {
  const [rates, setRates] = useState<Record<string, number> | null>(cachedRates?.value.rates ?? null);
  const [baseCurrency, setBaseCurrency] = useState(cachedRates?.value.base ?? "EGP");
  const [isLoading, setIsLoading] = useState(!cachedRates || cachedRates.expiresAt <= Date.now());
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    loadCurrencyRates()
      .then((result) => {
        if (cancelled) return;
        setRates(result.rates);
        setBaseCurrency(result.base);
      })
      .catch((reason) => {
        if (!cancelled) setError(reason instanceof Error ? reason.message : "Failed to load currency rates.");
      })
      .finally(() => { if (!cancelled) setIsLoading(false); });
    return () => { cancelled = true; };
  }, []);

  return { rates, baseCurrency, isLoading, error };
}
