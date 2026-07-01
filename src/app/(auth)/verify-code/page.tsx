"use client";

import Image from "next/image";
import { ArrowLeft } from "lucide-react";
import { useState, useRef, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { colors, fonts, radius, shadows } from "@/src/lib/tokens";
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

function VerifyCodePageContent() {
  const [code, setCode] = useState<string[]>(["", "", "", "", "", ""]);
  const [timer, setTimer] = useState(53);
  const [error, setError] = useState<string | null>(null);
  const [isResending, setIsResending] = useState(false);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get("email") ?? "";

  useEffect(() => {
    if (!email) {
      router.push("/reset-access");
    }
  }, [email, router]);

  useEffect(() => {
    if (timer <= 0) return;
    const interval = setInterval(() => setTimer((t) => t - 1), 1000);
    return () => clearInterval(interval);
  }, [timer]);

  const formatTime = (s: number) =>
    `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

  const handleChange = (index: number, value: string) => {
    if (!/^\d?$/.test(value)) return;
    setError(null);
    const newCode = [...code];
    newCode[index] = value;
    setCode(newCode);
    if (value && index < 5) inputRefs.current[index + 1]?.focus();
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !code[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!pasted) return;
    const newCode = [...code];
    pasted.split("").forEach((char, i) => { newCode[i] = char; });
    setCode(newCode);
    inputRefs.current[Math.min(pasted.length, 5)]?.focus();
  };

  const handleVerify = () => {
    const fullCode = code.join("");
    if (fullCode.length < 6) {
      setError("Please enter the complete 6-digit code.");
      return;
    }
    router.push(`/set-new-password?email=${encodeURIComponent(email)}&code=${fullCode}`);
  };

  const handleResend = async () => {
    if (!email || isResending) return;
    setIsResending(true);
    setError(null);
    try {
      await requestPasswordReset(email);
      setTimer(53);
    } catch (err) {
      const message =
        err instanceof ApiError ? err.message : "Failed to resend the code. Please try again.";
      setError(message);
    } finally {
      setIsResending(false);
    }
  };

  return (
    <div className="h-screen flex overflow-hidden" style={{ backgroundColor: colors.background }}>

      
      <div className="hidden lg:flex lg:w-[48%] relative overflow-hidden min-h-screen">
        <Image
          src="/images/villa2.png"
          alt="Luxury Mediterranean villa at sunset"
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

        <div className="flex-1 flex items-center justify-center px-6 py-12 md:px-12 lg:px-20">
          <div className="w-full max-w-md">

            {/* Back */}
            <button
              onClick={() => router.push("/reset-access")}
              className="inline-flex items-center gap-1.5 text-sm mb-8 transition-colors hover:opacity-70 bg-transparent border-none p-0 cursor-pointer"
              style={{ color: colors.text.secondary }}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Reset
            </button>

           
            <div className="flex justify-center mb-6">
              <div
                className="w-16 h-16 flex items-center justify-center"
                style={{
                  backgroundColor: colors.accentTint.light,
                  border: `1.5px solid ${colors.accentTint.border}`,
                  borderRadius: radius.full,
                }}
              >
                <i
                  className="fa-solid fa-mobile-screen-button text-2xl"
                  style={{ color: colors.accent }}
                />
              </div>
            </div>

           
            <h1
              className="text-[24px] sm:text-[28px] md:text-[32px] font-semibold mb-2.5 leading-tight text-center"
              style={{ color: colors.text.primary, fontFamily: fonts.serif }}
            >
              Verification Code
            </h1>
            <p
              className="text-[14px] leading-relaxed mb-10 text-center"
              style={{ color: colors.text.secondary, fontFamily: fonts.sans }}
            >
              We've sent a 6-digit code to your registered device. Please enter it below to continue.
            </p>

            
            <div className="flex justify-between gap-1.5 sm:gap-2 mb-3" onPaste={handlePaste}>
              {code.map((digit, i) => (
                <input
                  key={i}
                  ref={(el) => { inputRefs.current[i] = el; }}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleChange(i, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(i, e)}
                  className="flex-1 h-11 sm:h-14 text-center text-lg sm:text-xl font-semibold max-w-[40px] sm:max-w-[56px] outline-none transition-all focus:shadow-sm"
                  style={{
                    borderRadius: radius.md,
                    border: digit || i === 0
                      ? `1.5px solid ${colors.accent}`
                      : `1px solid ${colors.border.default}`,
                    backgroundColor: digit ? colors.accentTint.soft : colors.background,
                    color: colors.text.primary,
                    fontFamily: fonts.sans,
                  }}
                />
              ))}
            </div>

            {error && (
              <p className="text-xs mb-5 text-center" style={{ color: "#D14343" }}>
                {error}
              </p>
            )}

            
            <button
              onClick={handleVerify}
              className="w-full font-bold py-3.5 flex items-center justify-center gap-2.5 text-[12px] uppercase transition-all hover:brightness-105 active:scale-[0.98] mb-6"
              style={{
                backgroundColor: colors.accent,
                color: colors.primary,
                letterSpacing: "0.15em",
                borderRadius: radius.md,
                boxShadow: shadows.button,
                fontFamily: fonts.sans,
              }}
            >
              Verify & Continue
              <i className="fa-solid fa-shield-halved text-sm" />
            </button>

           
            <p
              className="text-center text-[13px]"
              style={{ color: colors.text.secondary, fontFamily: fonts.sans }}
            >
              Didn't receive the code?{" "}
              {timer > 0 ? (
                <span style={{ color: colors.text.muted }}>
                  Resend in{" "}
                  <span className="font-semibold" style={{ color: colors.accent }}>
                    {formatTime(timer)}
                  </span>
                </span>
              ) : (
                <button
                  onClick={handleResend}
                  disabled={isResending}
                  className="font-semibold bg-transparent border-none cursor-pointer hover:underline disabled:opacity-50"
                  style={{ color: colors.accent }}
                >
                  {isResending ? "Sending..." : "Resend now"}
                </button>
              )}
            </p>

            
            <div className="mt-10 space-y-4">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1.5">
                    <i className="fa-solid fa-shield text-xs" style={{ color: colors.text.secondary }} />
                    <span
                      className="text-[10px] uppercase font-semibold"
                      style={{ color: colors.text.secondary, letterSpacing: "0.18em", fontFamily: fonts.sans }}
                    >
                      Bank-Grade Encryption
                    </span>
                  </div>
                  <span style={{ color: colors.border.medium }}>|</span>
                  <div className="flex items-center gap-1.5">
                    <i className="fa-solid fa-certificate text-xs" style={{ color: colors.text.secondary }} />
                    <span
                      className="text-[10px] uppercase font-semibold"
                      style={{ color: colors.text.secondary, letterSpacing: "0.18em", fontFamily: fonts.sans }}
                    >
                      PCI Compliant
                    </span>
                  </div>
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
                className="text-center text-[10px] uppercase tracking-widest"
                style={{ color: colors.text.muted, fontFamily: fonts.sans }}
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

export default function VerifyCodePage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-[#FAFAF8]">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#1B2A41]" />
      </div>
    }>
      <VerifyCodePageContent />
    </Suspense>
  );
}