"use client";

import { useState, useEffect } from "react";
import { Check, Info, X } from "lucide-react";
import { useCurrency, type CurrencyCode } from "@/src/features/context/CurrencyContext";

interface Currency {
  code: CurrencyCode;
  symbol: string;
  name: string;
  countryCode: string; // ISO 3166-1 alpha-2 code for flag
}

const currencies: Currency[] = [
  { code: "EGP", symbol: "E£", name: "Egyptian Pound", countryCode: "eg" },
  { code: "USD", symbol: "$", name: "US Dollar", countryCode: "us" },
  { code: "EUR", symbol: "€", name: "Euro", countryCode: "eu" },
  { code: "GBP", symbol: "£", name: "British Pound", countryCode: "gb" },
  { code: "SAR", symbol: "ر.ي", name: "Saudi Riyal", countryCode: "sa" },
  { code: "AED", symbol: "د.إ", name: "UAE Dirham", countryCode: "ae" },
];

interface CurrencyModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedCurrency?: string;
  onApply?: (currencyCode: CurrencyCode) => void;
}

export default function CurrencyModal({
  isOpen,
  onClose,
  selectedCurrency,
  onApply,
}: CurrencyModalProps) {
  const context = useCurrency();
  const activeCurrency = selectedCurrency || context?.currency || "EGP";
  const [selected, setSelected] = useState<string>(activeCurrency);

  useEffect(() => {
    if (isOpen) {
      setSelected(activeCurrency);
    }
  }, [isOpen, activeCurrency]);

  if (!isOpen) return null;

  const handleApply = () => {
    if (onApply) {
      onApply(selected);
    } else if (context?.setCurrency) {
      void context.setCurrency(selected);
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-[28px] max-w-md w-full p-6 relative shadow-[0_12px_40px_rgba(0,0,0,0.06)] border border-gray-100 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-5 right-5 w-8.5 h-8.5 rounded-full bg-[#F4EBE1] flex items-center justify-center text-[#5E6470] hover:bg-gray-200 transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header */}
        <div className="mb-5">
          <h3 className="serif-title text-[22px] font-semibold text-[#1B2A41] leading-tight mb-1">
            Choose currency
          </h3>
          <p className="text-[12.5px] text-[#5E6470]">
            All prices across the app update instantly
          </p>
        </div>

        {/* Currency List */}
        <div className="bg-white rounded-[20px] border border-[#1B2A41]/10 overflow-hidden mb-5">
          {currencies.map((currency, index) => (
            <button
              key={currency.code}
              onClick={() => setSelected(currency.code)}
              className={`w-full flex items-center justify-between px-5 py-4 text-left cursor-pointer transition-colors hover:bg-[#FAF7F2] ${
                index !== currencies.length - 1 ? "border-b border-[#1B2A41]/5" : ""
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="w-7 h-7 rounded-full overflow-hidden shrink-0 border border-gray-100 shadow-sm">
                  <img
                    src={`https://flagcdn.com/w80/${currency.countryCode}.png`}
                    alt={currency.countryCode}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <p className="text-[14px] font-bold text-[#1B2A41] leading-tight">
                    {currency.code} <span className="text-[#5E6470] font-medium">· {currency.symbol}</span>
                  </p>
                  <p className="text-[11.5px] text-[#5E6470] mt-0.5">{currency.name}</p>
                </div>
              </div>

              {selected === currency.code ? (
                <div className="w-5 h-5 rounded-full bg-[#1B2A41] flex items-center justify-center shrink-0">
                  <Check className="w-3 h-3 text-white stroke-[3]" />
                </div>
              ) : (
                <div className="w-5 h-5 rounded-full border-2 border-gray-200 shrink-0" />
              )}
            </button>
          ))}
        </div>

        {/* Info note */}
        <div className="flex items-start gap-2.5 bg-[#FFF9EC] border border-[#FFF3D6]/60 rounded-2xl px-4 py-3.5 mb-5">
          <Info className="w-4 h-4 text-[#C5A572] shrink-0 mt-0.5" />
          <p className="text-[11.5px] text-[#1B2A41] leading-relaxed font-medium">
            Conversions are estimates · you&apos;re always charged in the property&apos;s listed currency.
          </p>
        </div>

        {/* Apply Button */}
        <button
          onClick={handleApply}
          className="w-full bg-[#1B2A41] hover:bg-[#243652] text-white font-bold py-3.5 rounded-xl text-[14px] transition-colors cursor-pointer shadow-sm"
        >
          Apply
        </button>
      </div>
    </div>
  );
}
