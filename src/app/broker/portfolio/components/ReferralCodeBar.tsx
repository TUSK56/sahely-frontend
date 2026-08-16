"use client";

import { useEffect, useState } from "react";
import { Copy, Check } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import {
  generateBrokerReferralLink,
  getBrokerReferralStats,
  type BrokerReferral,
  type BrokerReferralStats,
} from "@/src/lib/api/broker";
import { formatCurrency } from "@/src/lib/utils";
import { onBrokerStatusChanged } from "@/src/lib/brokerStatusSync";

interface ReferralCodeBarProps {
  codeClassName?: string;
}

export function ReferralCodeBar({ codeClassName }: ReferralCodeBarProps = {}) {
  const [referral, setReferral] = useState<BrokerReferral | null>(null);
  const [stats, setStats] = useState<BrokerReferralStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const load = () => {
    setIsLoading(true);
    setError(null);
    Promise.all([generateBrokerReferralLink(), getBrokerReferralStats()])
      .then(([referralRes, statsRes]) => {
        setReferral(referralRes);
        setStats(statsRes);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Unable to load referral link."))
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  // BROKER_APPROVED flips referral_url from null to a real link on the
  // backend — refetch immediately when that notification arrives instead of
  // requiring a manual page reload. See src/lib/brokerStatusSync.ts.
  useEffect(() => onBrokerStatusChanged(load), []);

  const hasLink = Boolean(referral?.link);

  const handleCopy = () => {
    if (!referral?.link) return;
    navigator.clipboard.writeText(referral.link);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-4">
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
              {referral?.code || "No referral code available"}
            </p>
          )}
        </div>

        {!isLoading && !error && hasLink && (
          <button
            type="button"
            onClick={handleCopy}
            className="shrink-0 flex items-center gap-2 rounded-xl bg-[#1B2A41] px-5 py-3 text-sm font-semibold text-white hover:bg-[#243652] transition-colors cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? "Copied" : "Copy"}
          </button>
        )}
      </div>

      {!isLoading && !error && !hasLink && referral?.message && (
        <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-xs text-amber-800">
          {referral.message}
        </div>
      )}

      {!isLoading && !error && hasLink && referral && (
        <div className="flex items-center gap-4">
          <div className="shrink-0 rounded-lg border border-[#EDEBE6] bg-white p-2">
            <QRCodeSVG value={referral.link} size={64} level="M" includeMargin />
          </div>
          <p className="text-xs text-[#5E6470] break-all">{referral.link}</p>
        </div>
      )}

      {!isLoading && !error && stats && (
        <div className="grid grid-cols-3 gap-3 border-t border-[#EDEBE6] pt-3">
          <div>
            <p className="text-[9px] font-bold uppercase tracking-wider text-[#8A8D98]">Referred owners</p>
            <p className="mt-1 text-base font-bold text-[#1B2A41]">{stats.referredOwnersCount}</p>
          </div>
          <div>
            <p className="text-[9px] font-bold uppercase tracking-wider text-[#8A8D98]">Approved properties</p>
            <p className="mt-1 text-base font-bold text-[#1B2A41]">{stats.approvedPropertiesCount}</p>
          </div>
          <div>
            <p className="text-[9px] font-bold uppercase tracking-wider text-[#8A8D98]">Commissions earned</p>
            <p className="mt-1 text-base font-bold text-[#1B2A41]">{formatCurrency(stats.totalCommissionsEarnedEgp)}</p>
          </div>
        </div>
      )}
    </div>
  );
}
