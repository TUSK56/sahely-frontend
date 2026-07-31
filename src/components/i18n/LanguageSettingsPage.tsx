"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Check, ChevronLeft } from "lucide-react";
import Navbar from "@/src/components/shared/Navbar";
import { type AppLocale } from "@/src/i18n/config";

interface LanguageSettingsPageProps {
  backHref: string;
}

export default function LanguageSettingsPage({ backHref }: LanguageSettingsPageProps) {
  const router = useRouter();
  const locale = useLocale() as AppLocale;
  const t = useTranslations("Language");
  const [pendingLocale, setPendingLocale] = useState<AppLocale | null>(null);
  const [error, setError] = useState<string | null>(null);

  const languages: Array<{ code: AppLocale; name: string; nativeName: string }> = [
    { code: "en", name: t("english"), nativeName: t("englishNative") },
    { code: "ar", name: t("arabic"), nativeName: t("arabicNative") },
  ];

  const selectLocale = async (nextLocale: AppLocale) => {
    if (nextLocale === locale || pendingLocale) return;

    setError(null);
    setPendingLocale(nextLocale);
    try {
      const response = await fetch("/api/locale", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ locale: nextLocale }),
      });

      if (!response.ok) throw new Error("Unable to save locale");
      window.location.reload();
    } catch {
      setError(t("saveError"));
      setPendingLocale(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4EBE1] premium-dashboard">
      <Navbar bgColor="bg-[#F4EBE1]" />

      <div className="w-full px-8 pt-8 pb-16">
        <div className="mb-1 flex items-center gap-2">
          <button
            type="button"
            onClick={() => router.push(backHref)}
            aria-label={t("back")}
            className="flex h-8.5 w-8.5 items-center justify-center rounded-full transition-colors hover:bg-black/5"
          >
            <ChevronLeft className="rtl-flip h-5 w-5 text-[#1B2A41]" />
          </button>
          <h1 className="serif-title text-[28px] font-semibold leading-tight text-[#1B2A41]">
            {t("title")}
          </h1>
        </div>
        <p className="mb-8 ms-[42px] text-[13px] text-[#5E6470]">{t("description")}</p>

        <div className="max-w-3xl overflow-hidden rounded-[24px] border border-[#1B2A41]/5 bg-white shadow-sm">
          {languages.map((language, index) => {
            const isArabic = language.code === "ar";
            const isSelected = language.code === (pendingLocale ?? locale);
            const isDisabled = isArabic || Boolean(pendingLocale);
            return (
              <button
                key={language.code}
                type="button"
                onClick={() => { if (!isArabic) void selectLocale(language.code); }}
                disabled={isDisabled}
                aria-disabled={isArabic || undefined}
                className={`flex w-full items-center justify-between px-6 py-5 text-start transition-colors ${
                  isArabic
                    ? "opacity-50 cursor-not-allowed"
                    : "hover:bg-[#FAF7F2] disabled:cursor-wait disabled:opacity-70"
                } ${
                  index !== languages.length - 1 ? "border-b border-[#1B2A41]/5" : ""
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <div>
                    <p className="text-[15px] font-bold leading-tight text-[#1B2A41]">{language.name}</p>
                    <p className="mt-0.5 text-[11.5px] text-[#5E6470]" dir={language.code === "ar" ? "rtl" : "ltr"}>
                      {language.nativeName}
                    </p>
                  </div>
                  {isArabic && (
                    <span className="inline-flex items-center rounded-full bg-[#F4EBE1] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#5E6470] leading-tight">
                      Coming soon
                    </span>
                  )}
                </div>

                {isSelected ? (
                  <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#1B2A41]">
                    <Check className="h-3 w-3 stroke-[3] text-white" />
                  </div>
                ) : (
                  <div className="h-5 w-5 shrink-0 rounded-full border-2 border-gray-200" />
                )}
              </button>
            );
          })}
        </div>

        {pendingLocale && <p className="mt-5 text-sm text-[#5E6470]">{t("saving")}</p>}
        {error && <p className="mt-5 text-sm text-[#DC2626]">{error}</p>}
      </div>
    </div>
  );
}