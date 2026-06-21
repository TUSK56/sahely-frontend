"use client";

import Image from "next/image";
import { ArrowLeft, Lock, User, Loader2 } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { colors, fonts, radius } from "@/src/lib/tokens";
import { requestPasswordReset } from "@/src/lib/api/password-reset";
import { ApiError } from "@/src/lib/api/client";

function SahelyLogo({ className = "", color = colors.text.inverse }: { className?: string; color?: string }) {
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

export default function ResetAccessPage() {
  const [identity, setIdentity] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const handleSendCode = async () => {
    if (!identity.trim()) {
     setError("Please enter your registered email or phone number.");
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      await requestPasswordReset(identity.trim());
      router.push(`/verify-code?email=${encodeURIComponent(identity.trim())}`);
    } catch (err) {
     const message =
  err instanceof ApiError ? err.message : "An unexpected error occurred. Please try again.";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-screen flex overflow-hidden" style={{ backgroundColor: colors.background }}>

   
      <div className="hidden lg:flex lg:w-[48%] relative overflow-hidden min-h-screen">
        <Image
         src="/images/villa.png"
          alt="Luxury villa"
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
          <div className="w-full max-w-md">

            
            <button
              onClick={() => router.push("/login")}
              className="inline-flex items-center gap-1.5 text-sm mb-8 transition-colors hover:opacity-70 bg-transparent border-none p-0 cursor-pointer"
              style={{ color: colors.text.secondary }}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Login
            </button>

           
            <h1
              className="text-[24px] sm:text-[28px] md:text-[32px] font-semibold mb-2.5 leading-tight"
              style={{
                color: colors.text.primary,
                fontFamily: fonts.serif,
              }}
            >
              Reset Your Access
            </h1>
            <p
              className="text-[14px] leading-relaxed mb-10"
              style={{ color: colors.text.secondary }}
            >
              Enter your registered email or phone number to receive a secure
              recovery code.
            </p>

           
            <div className="mb-3">
              <label
                htmlFor="identity-input"
                className="block text-[10px] font-semibold uppercase mb-2.5"
                style={{ color: colors.text.secondary, letterSpacing: "0.18em" }}
              >
                Identity / Email
              </label>
              <div
                className="relative flex items-center overflow-hidden transition-all focus-within:shadow-sm"
                style={{
                  border: `1px solid ${colors.border.default}`,
                  backgroundColor: colors.surface,
                  borderRadius: radius.lg,
                }}
              >
                <User
                  className="absolute left-4 w-4 h-4 pointer-events-none"
                  style={{ color: colors.text.muted }}
                />
                <input
                  id="identity-input"
                  type="text"
                  value={identity}
                  onChange={(e) => {
                    setIdentity(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="name@domain.com or +20..."
                  className="w-full py-3.5 pl-11 pr-4 text-sm bg-transparent outline-none"
                  style={{ color: colors.text.primary }}
                />
              </div>
            </div>

            {error && (
              <p className="text-xs mb-4" style={{ color: "#D14343" }}>
                {error}
              </p>
            )}

            
            <button
              onClick={handleSendCode}
              disabled={isLoading}
              className="w-full font-bold py-3.5 flex items-center justify-center gap-2.5 text-[12px] uppercase transition-all hover:brightness-105 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
              style={{
                backgroundColor: colors.accent,
                color: colors.primary,
                letterSpacing: "0.15em",
                borderRadius: radius.lg,
              }}
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Sending...
                </>
              ) : (
                <>
                  Send Recovery Code
                  <Lock className="w-3.5 h-3.5" />
                </>
              )}
            </button>

          
            <div className="mt-10 space-y-4">

             
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <i
                    className="fa-solid fa-shield text-xs"
                    style={{ color: colors.text.secondary }}
                  />
                  <span
                    className="text-[10px] uppercase font-semibold"
                    style={{ color: colors.text.secondary, letterSpacing: "0.18em" }}
                  >
                    Bank-Grade Encryption
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <i
                    className="fa-solid fa-circle-question text-sm cursor-pointer hover:opacity-70 transition-opacity"
                    style={{ color: colors.text.secondary }}
                  />
                  <i
                    className="fa-solid fa-earth-americas text-sm cursor-pointer hover:opacity-70 transition-opacity"
                    style={{ color: colors.text.secondary }}
                  />
                </div>
              </div>

              <div style={{ borderTop: `1px solid ${colors.border.light}` }} />

              <p
                className="text-center text-[11px]"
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