"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";  
import Navbar from "@/src/components/shared/Navbar";
import { ChevronLeft, Check } from "lucide-react";

interface Language {
  code: string;
  name: string;
  nativeName: string;
}

const languages: Language[] = [
  { code: "en", name: "English", nativeName: "English" },
  { code: "ar", name: "العربية", nativeName: "Arabic" },
  { code: "fr", name: "Français", nativeName: "French" },
  { code: "de", name: "Deutsch", nativeName: "German" },
  { code: "it", name: "Italiano", nativeName: "Italian" },
  { code: "es", name: "Español", nativeName: "Spanish" },
  { code: "ru", name: "Русский", nativeName: "Russian" },
];

export default function LanguagePage() {
   const router = useRouter();        
  const [selectedLang, setSelectedLang] = useState<string>("en");

  return (
    <div className="min-h-screen bg-[#F4EBE1] premium-dashboard">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&family=Inter:wght@300;400;500;600;700;800;900&family=Playfair+Display:ital,wght@0,400..900;1,400..900&display=swap');

        .premium-dashboard {
          font-family: 'Outfit', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        }
        .serif-title {
          font-family: 'Playfair Display', 'Georgia', serif;
        }
      `}</style>

      <Navbar bgColor="bg-[#F4EBE1]" />

      <div className="w-full px-8 pt-8 pb-16">

        {/* Back Button & Page Title */}
        <div className="flex items-center gap-2 mb-1">
          <button
  onClick={() => router.push("/renter/profile")}
  className="w-8.5 h-8.5 rounded-full flex items-center justify-center hover:bg-black/5 transition-colors cursor-pointer"
>
  <ChevronLeft className="w-5 h-5 text-[#1B2A41]" />
</button>
          <h1 className="serif-title text-[28px] font-semibold text-[#1B2A41] leading-tight">Language</h1>
        </div>
        <p className="text-[13px] text-[#5E6470] ml-[42px] mb-8">
          Choose your app language
        </p>

        {/* Language List Card */}
        <div className="bg-white rounded-[24px] border border-[#1B2A41]/5 shadow-sm overflow-hidden max-w-3xl">
          {languages.map((lang, index) => (
            <button
              key={lang.code}
              onClick={() => setSelectedLang(lang.code)}
              className={`w-full flex items-center justify-between px-6 py-5 text-left cursor-pointer transition-colors hover:bg-[#FAF7F2] ${
                index !== languages.length - 1 ? "border-b border-[#1B2A41]/5" : ""
              }`}
            >
              <div>
                <p className="text-[15px] font-bold text-[#1B2A41] leading-tight">{lang.name}</p>
                <p className="text-[11.5px] text-[#5E6470] mt-0.5">{lang.nativeName}</p>
              </div>

              {selectedLang === lang.code ? (
                <div className="w-5 h-5 rounded-full bg-[#1B2A41] flex items-center justify-center shrink-0">
                  <Check className="w-3 h-3 text-white stroke-[3]" />
                </div>
              ) : (
                <div className="w-5 h-5 rounded-full border-2 border-gray-200 shrink-0" />
              )}
            </button>
          ))}
        </div>

        {/* Save Button */}
<div className="max-w-3xl mt-8 flex justify-center">
  <button className="bg-[#1B2A41] hover:bg-[#243652] text-white font-bold px-16 py-3 rounded-xl text-[14px] transition-colors cursor-pointer shadow-sm">
    Save
  </button>
</div>

      </div>
    </div>
  );
}