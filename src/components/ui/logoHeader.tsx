import React from 'react'
import sahelyLogo from "@/public/logos/sahelyLogo.png";
import Image from "next/image";

export default function LogoHeader({ subtitleColor = "text-[#1A1A1A]" }) {
  return (
    <div className="relative z-10 flex items-center justify-center">
      <Image src={sahelyLogo} width={170} height={170} alt="Sahely logo" />

    <div className="flex flex-col">
  <p className="font-medium text-[26px] sm:text-[32px] md:text-[40px] leading-none tracking-[6px] sm:tracking-[7px] md:tracking-[8.6px] uppercase text-[#C5A572]">
    SAHELY
  </p>

  <div className="my-2 h-px w-20 sm:w-24 md:w-25 mx-auto bg-[#C5A572]/30" />

  <span
    className={`font-semibold text-[10px] sm:text-[11px] md:text-[12px] leading-[16px] sm:leading-[18px] md:leading-[22px] tracking-[3px] sm:tracking-[3.8px] md:tracking-[4.2px] uppercase ${subtitleColor}`}
  >
    LUXURY NORTH COAST
  </span>
</div>
    </div>
  );
}