"use client";

import { CheckCircle, AlertCircle } from "lucide-react";
import { useTranslations } from "next-intl";

export interface VerificationItem {
  label: string;
  verified: boolean;
}

interface AccountVerificationCardProps {
  items: VerificationItem[];
  pendingCount: number;
}

function VerificationRow({ label, verified }: VerificationItem) {
  const t = useTranslations("Profile");
  return (
    <div className="flex items-center justify-between py-3 border-b border-gray-50 last:border-0">
      <div className="flex items-center gap-2.5">
        {verified ? (
          <CheckCircle className="w-4 h-4 text-[#16A34A]" />
        ) : (
          <AlertCircle className="w-4 h-4 text-[#C5A572]" />
        )}
        <span className="text-sm font-medium text-[#1A1A1A]">{label}</span>
      </div>

      {verified ? (
        <span className="text-xs font-semibold text-[#16A34A]">{t("confirmed")}</span>
      ) : (
        <button className="text-xs font-semibold text-[#C5A572] hover:underline cursor-pointer">
          {t("verifyNow")}
        </button>
      )}
    </div>
  );
}

export default function AccountVerificationCard({
  items,
}: AccountVerificationCardProps) {
  const t = useTranslations("Profile");
  return (
    <div>
      <div className="flex items-center gap-2 mb-3">
        <h2 className="text-[#1A1A1A] font-bold text-base">{t("accountVerification")}</h2>
      
          <span className="w-3 h-3 rounded-full bg-[#C5A572] text-white text-[10px] font-bold flex items-center justify-center">
          </span>
      </div>

      <div className="bg-white rounded-2xl border border-[#EDEBE6] px-5">
        {items.map((item) => (
          <VerificationRow key={item.label} {...item} />
        ))}
      </div>
    </div>
  );
}
