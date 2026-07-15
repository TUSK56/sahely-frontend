"use client";

import { useEffect, useState } from "react";
import { Copy, Check } from "lucide-react";
import { generateBrokerReferralLink, type BrokerReferral } from "@/src/lib/api/broker";

interface ReferralCodeBarProps {
  codeClassName?: string;
}

export function ReferralCodeBar({ codeClassName }: ReferralCodeBarProps = {}) {
  const [referral, setReferral] = useState<BrokerReferral | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    generateBrokerReferralLink().then(setReferral).catch((err) => setError(err instanceof Error ? err.message : "Unable to generate referral link.")).finally(() => setIsLoading(false));
  }, []);

  const handleCopy = () => {
    const value = referral?.link || referral?.code;
    if (!value) return;
    navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="flex items-center justify-between gap-4  ">
      <div>
        <p className="text-[#45464E] text-[10px] font-bold uppercase tracking-widest mb-1.5">
          Your Referral Code
        </p>
        {isLoading ? (
          <div className="h-7 w-32 bg-gray-100 rounded animate-pulse" />
        ) : error ? (
          <p className="text-sm text-red-500">{error}</p>
        ) : (
          <p
            className={`${codeClassName || "text-[#785A00]"} text-xl sm:text-2xl uppercase font-bold tracking-wide`}
          >
            {referral?.code || referral?.link || "No referral code available"}
          </p>
        )}
      </div>

      <button
        type="button"
        onClick={handleCopy}
        disabled={!referral?.code && !referral?.link}
        className="shrink-0 flex items-center gap-2 rounded-xl bg-[#1B2A41] px-5 py-3 text-sm font-semibold text-white hover:bg-[#243652] transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
        {copied ? "Copied" : "Copy"}
      </button>
    </div>
  );
}
