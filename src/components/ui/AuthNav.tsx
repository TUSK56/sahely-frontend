import React from 'react'
import sahelyLogo from "@/public/logos/sahelyLogo.png";
import { colors, fonts } from "@/src/lib/tokens";
import Image from "next/image";

export default function AuthNav() {
  return (
    <div className="lg:hidden w-full bg-white">
      {/* Mobile Navbar */}
      <div
        className="flex lg:hidden items-center justify-between px-4 py-2 border-b bg-white"
        style={{ borderColor: colors.border.light }}
      >
        {/* Logo + Brand */}
        <div className="flex items-center gap-2.5">
          <Image
            src={sahelyLogo}
            alt="Sahely logo"
            width={42}
            height={42}
            className="object-contain"
          />

          <span
            className="text-md font-semibold tracking-[0.2em] uppercase leading-none"
            style={{
              color: colors.primary,
              fontFamily: fonts.serif,
            }}
          >
            Sahely
          </span>
        </div>

        {/* Right placeholder (menu icon space) */}
        <div className="w-8 h-8 flex items-center justify-center" />
      </div>
    </div>
  );
}

