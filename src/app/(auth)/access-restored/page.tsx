"use client";

import Image from "next/image";
import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { colors, fonts, radius, shadows } from "@/src/lib/tokens";


function SahelyLogo({ className = "", color = colors.primary }: { className?: string; color?: string }) {
  return (
    <svg
      viewBox="0 0 48 40"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <circle cx="38" cy="6" r="4" fill={colors.accent} />
      <path
        d="M2 20 L16 4 L30 20"
        stroke={color}
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <path
        d="M2 30 C7 26, 12 34, 17 30 C22 26, 27 34, 32 30 C37 26, 42 34, 46 30"
        stroke={color}
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

export default function AccessRestoredPage() {
  const router = useRouter();

  return (
    <div className="h-screen flex overflow-hidden" style={{ backgroundColor: colors.background }}>

      {/* ═══ Left Panel ═══ */}
      <div className="hidden lg:flex lg:w-[48%] relative overflow-hidden min-h-screen">
        <Image
          src="/images/villa4.png"
          alt="Mediterranean coastal view at sunset"
          fill
          className="object-fill object-center"
          priority
        />
      </div>

     
      <div className="flex-1 flex flex-col min-h-screen" style={{ backgroundColor: colors.surface }}>

      
        <div
          className="flex lg:hidden items-center gap-2.5 px-6 py-5 border-b"
          style={{ borderColor: colors.border.light }}
        >
          <SahelyLogo className="w-8 h-7" color={colors.primary} />
          <span
            className="text-lg font-semibold tracking-tight"
            style={{ color: colors.primary, fontFamily: fonts.serif }}
          >
            Sahely
          </span>
        </div>

        <div className="flex-1 flex items-center justify-center px-4 sm:px-6 py-10 sm:py-12 md:px-12 lg:px-20">
          <div className="w-full max-w-md text-center">

          
            <div className="flex justify-center mb-8">
              <div
                className="w-16 h-16 rounded-full flex items-center justify-center"
                style={{ backgroundColor: colors.accent }}
              >
                <i className="fa-solid fa-check text-2xl" style={{ color: colors.primary }} />
              </div>
            </div>

        
            <h1
              className="text-[24px] sm:text-[28px] md:text-[32px] font-semibold mb-4 leading-tight"
              style={{ color: colors.text.primary, fontFamily: fonts.serif }}
            >
              Password Successfully Reset
            </h1>
            <p
              className="text-[14px] leading-relaxed mb-10"
              style={{ color: colors.text.secondary }}
            >
              Your account access has been restored. You can now sign in with your new credentials and return to the horizon.
            </p>

           
            <button
              onClick={() => router.push("/login")}
              className="w-full font-bold py-3.5 flex items-center justify-center gap-2.5 text-[12px] uppercase transition-all hover:brightness-105 active:scale-[0.98] mb-4"
              style={{
                backgroundColor: colors.accent,
                color: colors.primary,
                letterSpacing: "0.15em",
                borderRadius: radius.lg,
                boxShadow: shadows.button,
              }}
            >
              Sign In & Go to Dashboard
              <i className="fa-solid fa-arrow-right text-sm" />
            </button>

           
            <button
              onClick={() => router.push("/")}
              className="inline-flex items-center gap-1.5 text-sm transition-colors hover:opacity-70 bg-transparent border-none p-0 cursor-pointer"
              style={{ color: colors.text.secondary }}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Homepage
            </button>

           
            <div className="mt-14 space-y-4">
              <div className="flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-4">
                <div className="flex items-center gap-1.5">
                  <i className="fa-solid fa-shield text-xs" style={{ color: colors.text.secondary }} />
                  <span
                    className="text-[10px] uppercase font-semibold"
                    style={{ color: colors.text.secondary, letterSpacing: "0.18em" }}
                  >
                    Bank-Grade Encryption
                  </span>
                </div>
                <span className="hidden sm:inline" style={{ color: colors.border.medium }}>|</span>
                <div className="flex items-center gap-1.5">
                  <i className="fa-solid fa-shield-halved text-xs" style={{ color: colors.text.secondary }} />
                  <span
                    className="text-[10px] uppercase font-semibold"
                    style={{ color: colors.text.secondary, letterSpacing: "0.18em" }}
                  >
                    Secured by Sahely
                  </span>
                </div>
              </div>

              <div style={{ borderTop: `1px solid ${colors.border.light}` }} />

              <p
                className="text-center text-[10px] uppercase tracking-widest"
                style={{ color: colors.text.muted }}
              >
                © 2024 Sahely Mediterranean Luxury. All rights reserved.
              </p>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}