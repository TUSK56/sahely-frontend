"use client";

import { useState } from "react";
import { Copy, Check } from "lucide-react";
import { useReferral } from "@/src/features/hooks/useReferral";

interface ReferralCodeBarProps {
  codeClassName?: string;
}

export function ReferralCodeBar({ codeClassName }: ReferralCodeBarProps = {}) {
  const { referral, isLoading, error } = useReferral();
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (!referral?.referral_code) return;
    navigator.clipboard.writeText(referral.referral_code);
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
            {referral?.referral_code || "No referral code available"}
          </p>
        )}
      </div>

      <button
        type="button"
        onClick={handleCopy}
        disabled={!referral?.referral_code}
        className="shrink-0 flex items-center gap-2 rounded-xl bg-[#1B2A41] px-5 py-3 text-sm font-semibold text-white hover:bg-[#243652] transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
        {copied ? "Copied" : "Copy"}
      </button>
    </div>
  );
}
