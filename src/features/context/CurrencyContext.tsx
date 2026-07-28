"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useCurrencyRates } from "@/src/features/hooks/useCurrencyRates";
import { useProfile } from "@/src/features/hooks/useProfile";

export type CurrencyCode = "EGP" | "USD" | "EUR" | "GBP" | "SAR" | "AED";

interface CurrencyMeta {
  code: CurrencyCode;
  symbol: string;
  name: string;
  countryCode: string;
}

export const CURRENCY_META: Record<CurrencyCode, CurrencyMeta> = {
  EGP: { code: "EGP", symbol: "E£", name: "Egyptian Pound", countryCode: "eg" },
  USD: { code: "USD", symbol: "$", name: "US Dollar", countryCode: "us" },
  EUR: { code: "EUR", symbol: "€", name: "Euro", countryCode: "eu" },
  GBP: { code: "GBP", symbol: "£", name: "British Pound", countryCode: "gb" },
  SAR: { code: "SAR", symbol: "ر.س", name: "Saudi Riyal", countryCode: "sa" },
  AED: { code: "AED", symbol: "د.إ", name: "UAE Dirham", countryCode: "ae" },
};

export const FALLBACK_RATES: Record<CurrencyCode, number> = {
  EGP: 1,
  USD: 0.0204,
  EUR: 0.0187,
  GBP: 0.0161,
  SAR: 0.0765,
  AED: 0.0749,
};

interface CurrencyContextValue {
  currency: CurrencyCode;
  setCurrency: (currency: CurrencyCode) => Promise<void>;
  convert: (amountInEGP: number) => number;
  formatPrice: (amountInEGP: number) => string;
  currencyMeta: CurrencyMeta;
  ratesLoaded: boolean;
  isLoading: boolean;
  error: string | null;
}

const CurrencyContext = createContext<CurrencyContextValue | null>(null);
const STORAGE_KEY = "sahely_currency";

function isCurrencyCode(value: string | null | undefined): value is CurrencyCode {
  return Boolean(value && value in CURRENCY_META);
}

function useOptionalProfile() {
  try {
    return useProfile();
  } catch {
    return { profile: null, updateProfile: async () => {} };
  }
}

export function CurrencyProvider({ children }: { children: React.ReactNode }) {
  const { profile, updateProfile } = useOptionalProfile();
  const { rates, isLoading, error } = useCurrencyRates();
  const [currency, setCurrencyState] = useState<CurrencyCode>("EGP");

  useEffect(() => {
    const profileCurrency = profile?.preferredCurrency;
    const savedCurrency = typeof window === "undefined" ? null : localStorage.getItem(STORAGE_KEY);
    if (isCurrencyCode(profileCurrency)) setCurrencyState(profileCurrency);
    else if (isCurrencyCode(savedCurrency)) setCurrencyState(savedCurrency);
  }, [profile?.preferredCurrency]);

  const setCurrency = useCallback(async (nextCurrency: CurrencyCode) => {
    setCurrencyState(nextCurrency);
    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_KEY, nextCurrency);
    }
    if (profile && updateProfile) {
      try {
        await updateProfile({ preferredCurrency: nextCurrency });
      } catch (err) {
        console.error("Failed to sync currency preference with profile:", err);
      }
    }
  }, [profile, updateProfile]);

  const convert = useCallback((amountInEGP: number) => {
    if (!Number.isFinite(amountInEGP) || currency === "EGP") return amountInEGP;
    const rate = rates?.[currency] ?? FALLBACK_RATES[currency] ?? 1;
    return amountInEGP * rate;
  }, [currency, rates]);

  const formatPrice = useCallback((amountInEGP: number) => {
    if (amountInEGP === undefined || amountInEGP === null || !Number.isFinite(amountInEGP)) {
      return "";
    }
    const converted = convert(amountInEGP);
    const formattedNum = Math.round(converted).toLocaleString();
    return `${currency} ${formattedNum}`;
  }, [convert, currency]);

  const value = useMemo(() => ({
    currency,
    setCurrency,
    convert,
    formatPrice,
    currencyMeta: CURRENCY_META[currency],
    ratesLoaded: Boolean(rates),
    isLoading,
    error,
  }), [convert, currency, error, formatPrice, isLoading, rates, setCurrency]);

  return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>;
}

export function useCurrency(): CurrencyContextValue {
  const context = useContext(CurrencyContext);
  if (!context) throw new Error("useCurrency must be used within a CurrencyProvider");
  return context;
}