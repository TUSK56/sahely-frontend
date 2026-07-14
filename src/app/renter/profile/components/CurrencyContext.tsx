"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";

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
  SAR: { code: "SAR", symbol: "ر.ي", name: "Saudi Riyal", countryCode: "sa" },
  AED: { code: "AED", symbol: "د.إ", name: "UAE Dirham", countryCode: "ae" },
};

interface CurrencyContextType {
  currency: CurrencyCode;
  setCurrency: (c: CurrencyCode) => void;
  formatPrice: (amountInEGP: number) => string;
  currencyMeta: CurrencyMeta;
  ratesLoaded: boolean;
}

const CurrencyContext = createContext<CurrencyContextType | undefined>(undefined);
const STORAGE_KEY = "sahely_currency";

// fallback لو الـ API وقع أو لسه بيحمّل
const FALLBACK_RATES: Record<CurrencyCode, number> = {
  EGP: 1,
  USD: 0.021,
  EUR: 0.019,
  GBP: 0.016,
  SAR: 0.078,
  AED: 0.076,
};

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const [currency, setCurrencyState] = useState<CurrencyCode>("EGP");
  const [rates, setRates] = useState<Record<CurrencyCode, number>>(FALLBACK_RATES);
  const [ratesLoaded, setRatesLoaded] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  // تحميل العملة المحفوظة
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY) as CurrencyCode | null;
    if (saved && CURRENCY_META[saved]) setCurrencyState(saved);
    setIsLoaded(true);
  }, []);

  // جلب أسعار الصرف من الباك إند مرة واحدة
  useEffect(() => {
    async function fetchRates() {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/currency/rates`
        );
        if (!res.ok) throw new Error("Failed to fetch rates");
        const data = await res.json();
        setRates(data.rates);
      } catch (err) {
        console.error("Currency rates fetch failed, using fallback:", err);
        // بيفضل مستخدم FALLBACK_RATES
      } finally {
        setRatesLoaded(true);
      }
    }
    fetchRates();
  }, []);

  const setCurrency = (c: CurrencyCode) => {
    setCurrencyState(c);
    localStorage.setItem(STORAGE_KEY, c);
  };

  const formatPrice = (amountInEGP: number) => {
    const meta = CURRENCY_META[currency];
    const rate = rates[currency] ?? 1;
    const converted = amountInEGP * rate;
    const rounded =
      currency === "EGP" ? Math.round(converted) : Math.round(converted * 100) / 100;
    return `${meta.symbol} ${rounded.toLocaleString()}`;
  };

  if (!isLoaded) return null;

  return (
    <CurrencyContext.Provider
      value={{
        currency,
        setCurrency,
        formatPrice,
        currencyMeta: CURRENCY_META[currency],
        ratesLoaded,
      }}
    >
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  const ctx = useContext(CurrencyContext);
  if (!ctx) throw new Error("useCurrency must be used inside CurrencyProvider");
  return ctx;
}