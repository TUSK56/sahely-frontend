"use client";

import Image from "next/image";
import { ArrowLeft, Lock, Eye, EyeOff, Loader2 } from "lucide-react";
import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { colors, fonts, radius } from "@/src/lib/tokens";
import { resetPasswordWithOtp } from "@/src/lib/api/password-reset";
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

function SetNewPasswordPageContent() {
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get("email") ?? "";
  const code = searchParams.get("code") ?? "";

  useEffect(() => {
    if (!email || !code) {
      router.push("/reset-access");
    }
  }, [email, code, router]);

  const checks = {
    length: newPassword.length >= 8,
    number: /\d/.test(newPassword),
    special: /[^a-zA-Z0-9]/.test(newPassword),
  };

  const allValid = checks.length && checks.number && checks.special;

  const handleSubmit = async () => {
    if (!allValid) {
      setError("Please meet all password requirements.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (!email || !code) {
      setError("Your reset session expired. Please start over.");
      router.push("/reset-access");
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      await resetPasswordWithOtp({ email, code, new_password: newPassword });
      router.push("/access-restored");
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
         src="/images/villa3.png"
          alt="Sahely luxury villa at sunset"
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
              onClick={() => router.push(`/verify-code?email=${encodeURIComponent(email)}`)}
              className="inline-flex items-center gap-1.5 text-sm mb-8 transition-colors hover:opacity-70 bg-transparent border-none p-0 cursor-pointer"
              style={{ color: colors.text.secondary }}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Verification
            </button>

            
            <h1
              className="text-[24px] sm:text-[28px] md:text-[32px] font-semibold mb-2.5 leading-tight"
              style={{ color: colors.text.primary, fontFamily: fonts.serif }}
            >
              Set New Password
            </h1>
            <p className="text-[14px] leading-relaxed mb-8" style={{ color: colors.text.secondary }}>
              Please choose a strong password to protect your account and coastal bookings.
            </p>

            
            <div className="mb-5">
              <label
                className="block text-[10px] font-semibold uppercase mb-2.5"
                style={{ color: colors.text.secondary, letterSpacing: "0.18em" }}
              >
                New Password
              </label>
              <div
                className="relative flex items-center overflow-hidden transition-all focus-within:shadow-sm"
                style={{
                  border: `1px solid ${colors.border.default}`,
                  backgroundColor: colors.surface,
                  borderRadius: radius.lg,
                }}
              >
                <Lock
                  className="absolute left-4 w-4 h-4 pointer-events-none"
                  style={{ color: colors.text.muted }}
                />
                <input
                  type={showNew ? "text" : "password"}
                  value={newPassword}
                  onChange={(e) => {
                    setNewPassword(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="••••••••"
                  className="w-full py-3.5 pl-11 pr-11 text-sm bg-transparent outline-none"
                  style={{ color: colors.text.primary }}
                />
                <button
                  type="button"
                  onClick={() => setShowNew(!showNew)}
                  className="absolute right-4 bg-transparent border-none cursor-pointer hover:opacity-70 transition-opacity"
                  style={{ color: colors.text.muted }}
                >
                  {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

           
            <div className="mb-6">
              <label
                className="block text-[10px] font-semibold uppercase mb-2.5"
                style={{ color: colors.text.secondary, letterSpacing: "0.18em" }}
              >
                Confirm New Password
              </label>
              <div
                className="relative flex items-center overflow-hidden transition-all focus-within:shadow-sm"
                style={{
                  border: `1px solid ${colors.border.default}`,
                  backgroundColor: colors.surface,
                  borderRadius: radius.lg,
                }}
              >
                <Lock
                  className="absolute left-4 w-4 h-4 pointer-events-none"
                  style={{ color: colors.text.muted }}
                />
                <input
                  type={showConfirm ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="••••••••"
                  className="w-full py-3.5 pl-11 pr-11 text-sm bg-transparent outline-none"
                  style={{ color: colors.text.primary }}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm(!showConfirm)}
                  className="absolute right-4 bg-transparent border-none cursor-pointer hover:opacity-70 transition-opacity"
                  style={{ color: colors.text.muted }}
                >
                  {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

           
            <div
              className="p-4 mb-7"
              style={{
                backgroundColor: colors.background,
                border: `1px solid ${colors.border.light}`,
                borderRadius: radius.lg,
              }}
            >
              <p
                className="text-[10px] font-semibold uppercase mb-3"
                style={{ color: colors.text.secondary, letterSpacing: "0.18em" }}
              >
                Password Security Requirements
              </p>
              <div className="space-y-2">
                {[
                  { key: "length", label: "At least 8 characters", met: checks.length },
                  { key: "number", label: "One number", met: checks.number },
                  { key: "special", label: "One special character", met: checks.special },
                ].map(({ key, label, met }) => (
                  <div key={key} className="flex items-center gap-2.5">
                    <div
                      className="w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0 transition-all"
                      style={{
                        border: met ? "none" : `1.5px solid ${colors.border.medium}`,
                        backgroundColor: met ? colors.accent : "transparent",
                      }}
                    >
                      {met && (
                        <svg width="8" height="6" viewBox="0 0 8 6" fill="none">
                          <path
                            d="M1 3L3 5L7 1"
                            stroke={colors.primary}
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      )}
                    </div>
                    <span
                      className="text-[12px] transition-colors"
                      style={{ color: met ? colors.text.primary : colors.text.muted }}
                    >
                      {label}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {error && (
              <p className="text-xs mb-5" style={{ color: "#D14343" }}>
                {error}
              </p>
            )}

           
            <button
              onClick={handleSubmit}
              disabled={!allValid || isLoading}
              className="w-full font-bold py-3.5 flex items-center justify-center gap-2.5 text-[12px] uppercase transition-all hover:brightness-105 active:scale-[0.98]"
              style={{
                backgroundColor: colors.accent,
                color: colors.primary,
                letterSpacing: "0.15em",
                borderRadius: radius.lg,
                opacity: allValid && !isLoading ? 1 : 0.6,
                cursor: allValid && !isLoading ? "pointer" : "not-allowed",
              }}
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Updating...
                </>
              ) : (
                <>
                  Update Password & Sign In
                  <i className="fa-solid fa-arrow-right text-sm" />
                </>
              )}
            </button>

           
            <div className="mt-10 space-y-4">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1.5">
                    <i className="fa-solid fa-shield text-xs" style={{ color: colors.text.secondary }} />
                    <span
                      className="text-[10px] uppercase font-semibold"
                      style={{ color: colors.text.secondary, letterSpacing: "0.18em" }}
                    >
                      Bank-Grade Encryption
                    </span>
                  </div>
                  <span style={{ color: colors.border.medium }}>|</span>
                  <div className="flex items-center gap-1.5">
                    <i className="fa-solid fa-shield-halved text-xs" style={{ color: colors.text.secondary }} />
                    <span
                      className="text-[10px] uppercase font-semibold"
                      style={{ color: colors.text.secondary, letterSpacing: "0.18em" }}
                    >
                      Security Standard 2.0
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

export default function SetNewPasswordPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-[#FAFAF8]">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#1B2A41]" />
      </div>
    }>
      <SetNewPasswordPageContent />
    </Suspense>
  );
}